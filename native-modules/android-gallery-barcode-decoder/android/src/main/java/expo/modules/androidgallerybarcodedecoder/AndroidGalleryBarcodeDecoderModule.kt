package expo.modules.androidgallerybarcodedecoder

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.net.Uri
import android.os.Bundle
import android.os.SystemClock
import android.util.Log
import androidx.exifinterface.media.ExifInterface
import com.google.android.gms.tasks.Task
import com.google.mlkit.vision.barcode.BarcodeScannerOptions
import com.google.mlkit.vision.barcode.BarcodeScanning
import com.google.mlkit.vision.barcode.common.Barcode
import com.google.mlkit.vision.common.InputImage
import com.google.zxing.BarcodeFormat
import com.google.zxing.BinaryBitmap
import com.google.zxing.DecodeHintType
import com.google.zxing.MultiFormatReader
import com.google.zxing.RGBLuminanceSource
import com.google.zxing.common.HybridBinarizer
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException
import kotlin.math.max
import kotlin.math.min

private const val MODULE_NAME = "AndroidGalleryBarcodeDecoder"
private const val TOTAL_BUDGET_MS = 20_000L
private const val TARGETED_1D_BUDGET_MS = 8_000L
private const val ZXING_FALLBACK_BUDGET_MS = 15_000L
private const val MAX_DECODE_EDGE = 2000
private const val DEBUG_SAVE_CANDIDATES = false

class AndroidGalleryBarcodeDecoderModule : Module() {
  override fun definition() = ModuleDefinition {
    Name(MODULE_NAME)

    AsyncFunction("decodeGalleryImageAsync") Coroutine { uri: String, requestedFormats: List<String>? ->
      decodeGalleryImage(uri, requestedFormats ?: emptyList())
    }
  }

  private suspend fun decodeGalleryImage(
    uri: String,
    requestedFormats: List<String>
  ): List<Bundle> = withContext(Dispatchers.IO) {
    val startedAt = SystemClock.elapsedRealtime()
    Log.i(MODULE_NAME, "[gallery-import-android-start]")
    try {
      val context = requireNotNull(appContext.reactContext) { "React context is not available" }
      val bitmap = loadBitmap(context.contentResolver, uri) ?: return@withContext emptyList<Bundle>().also {
        Log.i(MODULE_NAME, "[gallery-import-android-result] count=0")
      }
      val formats = normalizeRequestedFormats(requestedFormats)
      val variants = buildImageVariants(bitmap)
      val mlKitResults = scanWithMlKit(variants, formats, startedAt)
      if (mlKitResults.isNotEmpty()) {
        Log.i(MODULE_NAME, "[gallery-import-android-result] count=${mlKitResults.size}")
        return@withContext mlKitResults
      }

      val zxingResults = scanWithZxing(variants, formats, startedAt)
      Log.i(MODULE_NAME, "[gallery-import-android-result] count=${zxingResults.size}")
      zxingResults
    } catch (error: Throwable) {
      Log.e(MODULE_NAME, "[gallery-import-android-failed] ${error.message}")
      emptyList()
    } finally {
      Log.i(
        MODULE_NAME,
        "[gallery-import-android-duration] durationMs=${SystemClock.elapsedRealtime() - startedAt}"
      )
    }
  }

  private fun loadBitmap(contentResolver: android.content.ContentResolver, uriString: String): Bitmap? {
    val uri = Uri.parse(uriString)
    val bitmap = contentResolver.openInputStream(uri)?.use { input ->
      BitmapFactory.decodeStream(input)
    } ?: return null
    val orientation = contentResolver.openInputStream(uri)?.use { input ->
      ExifInterface(input).getAttributeInt(
        ExifInterface.TAG_ORIENTATION,
        ExifInterface.ORIENTATION_NORMAL
      )
    } ?: ExifInterface.ORIENTATION_NORMAL
    return applyExifOrientation(bitmap, orientation)
  }

  private fun applyExifOrientation(bitmap: Bitmap, orientation: Int): Bitmap {
    val matrix = Matrix()
    when (orientation) {
      ExifInterface.ORIENTATION_ROTATE_90 -> matrix.postRotate(90f)
      ExifInterface.ORIENTATION_ROTATE_180 -> matrix.postRotate(180f)
      ExifInterface.ORIENTATION_ROTATE_270 -> matrix.postRotate(270f)
      ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> matrix.preScale(-1f, 1f)
      ExifInterface.ORIENTATION_FLIP_VERTICAL -> matrix.preScale(1f, -1f)
      else -> return bitmap
    }
    return Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
  }

  private fun buildImageVariants(bitmap: Bitmap): List<Bitmap> {
    if (DEBUG_SAVE_CANDIDATES) {
      Log.d(MODULE_NAME, "candidate saving is disabled by default")
    }
    val variants = mutableListOf(bitmap)
    val scaled = downscaleBitmap(bitmap, MAX_DECODE_EDGE)
    if (scaled !== bitmap) {
      variants.add(scaled)
    }
    centerCrop(scaled)?.let { variants.add(it) }
    horizontalBand(scaled, 0.25f, 0.5f)?.let { variants.add(it) }
    horizontalBand(scaled, 0.0f, 0.33f)?.let { variants.add(it) }
    horizontalBand(scaled, 0.67f, 0.33f)?.let { variants.add(it) }
    return variants.distinctBy { "${it.width}x${it.height}:${System.identityHashCode(it)}" }
  }

  private fun downscaleBitmap(bitmap: Bitmap, maxEdge: Int): Bitmap {
    val largestEdge = max(bitmap.width, bitmap.height)
    if (largestEdge <= maxEdge) {
      return bitmap
    }
    val scale = maxEdge.toFloat() / largestEdge.toFloat()
    return Bitmap.createScaledBitmap(
      bitmap,
      max(1, (bitmap.width * scale).toInt()),
      max(1, (bitmap.height * scale).toInt()),
      true
    )
  }

  private fun centerCrop(bitmap: Bitmap): Bitmap? {
    val cropWidth = (bitmap.width * 0.72f).toInt()
    val cropHeight = (bitmap.height * 0.72f).toInt()
    if (cropWidth <= 0 || cropHeight <= 0 || cropWidth == bitmap.width || cropHeight == bitmap.height) {
      return null
    }
    return Bitmap.createBitmap(
      bitmap,
      (bitmap.width - cropWidth) / 2,
      (bitmap.height - cropHeight) / 2,
      cropWidth,
      cropHeight
    )
  }

  private fun horizontalBand(bitmap: Bitmap, startRatio: Float, heightRatio: Float): Bitmap? {
    val y = min(bitmap.height - 1, max(0, (bitmap.height * startRatio).toInt()))
    val height = min(bitmap.height - y, max(1, (bitmap.height * heightRatio).toInt()))
    if (height <= 0 || height == bitmap.height) {
      return null
    }
    return Bitmap.createBitmap(bitmap, 0, y, bitmap.width, height)
  }

  private suspend fun scanWithMlKit(
    variants: List<Bitmap>,
    formats: List<String>,
    startedAt: Long
  ): List<Bundle> {
    val mlKitFormats = formats.mapNotNull { mapToMlKitFormat(it) }.distinct()
    val optionsBuilder = BarcodeScannerOptions.Builder()
    if (mlKitFormats.isNotEmpty()) {
      optionsBuilder.setBarcodeFormats(mlKitFormats.first(), *mlKitFormats.drop(1).toIntArray())
    }
    val scanner = BarcodeScanning.getClient(optionsBuilder.build())
    try {
      for (variant in variants) {
        if (isExpired(startedAt, TOTAL_BUDGET_MS)) break
        val image = InputImage.fromBitmap(variant, 0)
        val barcodes = withTimeoutOrNull(remainingBudget(startedAt, TOTAL_BUDGET_MS)) {
          scanner.process(image).await()
        } ?: break
        val mapped = barcodes.mapNotNull { barcodeToBundle(it, "android_mlkit") }
        if (mapped.isNotEmpty()) return mapped
      }
    } finally {
      scanner.close()
    }
    return emptyList()
  }

  private fun scanWithZxing(
    variants: List<Bitmap>,
    formats: List<String>,
    startedAt: Long
  ): List<Bundle> {
    val startedFallbackAt = SystemClock.elapsedRealtime()
    val zxingFormats = formats.mapNotNull { mapToZxingFormat(it) }.distinct()
    if (zxingFormats.isEmpty()) return emptyList()
    val hints = mapOf(
      DecodeHintType.POSSIBLE_FORMATS to zxingFormats,
      DecodeHintType.TRY_HARDER to true
    )

    val results = mutableListOf<Bundle>()
    for ((index, variant) in variants.withIndex()) {
      if (isExpired(startedAt, TOTAL_BUDGET_MS)) break
      if (SystemClock.elapsedRealtime() - startedFallbackAt > ZXING_FALLBACK_BUDGET_MS) break
      if (index >= 3 && SystemClock.elapsedRealtime() - startedFallbackAt > TARGETED_1D_BUDGET_MS) break
      try {
        val pixels = IntArray(variant.width * variant.height)
        variant.getPixels(pixels, 0, variant.width, 0, 0, variant.width, variant.height)
        val source = RGBLuminanceSource(variant.width, variant.height, pixels)
        val binaryBitmap = BinaryBitmap(HybridBinarizer(source))
        val result = MultiFormatReader().decode(binaryBitmap, hints)
        val mapped = zxingResultToBundle(result)
        if (mapped != null) {
          results.add(mapped)
          break
        }
      } catch (_: Throwable) {
        // Continue to the next bounded variant.
      }
    }
    return results
  }

  private fun barcodeToBundle(barcode: Barcode, source: String): Bundle? {
    val data = barcode.rawValue ?: barcode.displayValue ?: return null
    val format = mapMlKitFormatToString(barcode.format)
    return Bundle().apply {
      putString("data", data)
      putString("raw", barcode.rawValue)
      putString("rawFormat", format)
      putString("format", format)
      putString("source", source)
      barcode.boundingBox?.let { rect ->
        putBundle("bounds", Bundle().apply {
          putDouble("x", rect.left.toDouble())
          putDouble("y", rect.top.toDouble())
          putDouble("width", rect.width().toDouble())
          putDouble("height", rect.height().toDouble())
        })
      }
    }
  }

  private fun zxingResultToBundle(result: com.google.zxing.Result): Bundle? {
    val format = mapZxingFormatToString(result.barcodeFormat) ?: return null
    return Bundle().apply {
      putString("data", result.text)
      putString("raw", result.text)
      putString("rawFormat", format)
      putString("format", format)
      putString("source", "android_zxing")
      val points = result.resultPoints ?: emptyArray()
      if (points.isNotEmpty()) {
        val minX = points.minOf { it.x }
        val maxX = points.maxOf { it.x }
        val minY = points.minOf { it.y }
        val maxY = points.maxOf { it.y }
        putBundle("bounds", Bundle().apply {
          putDouble("x", minX.toDouble())
          putDouble("y", minY.toDouble())
          putDouble("width", (maxX - minX).toDouble())
          putDouble("height", (maxY - minY).toDouble())
        })
      }
    }
  }

  private fun isExpired(startedAt: Long, budgetMs: Long): Boolean =
    SystemClock.elapsedRealtime() - startedAt > budgetMs

  private fun remainingBudget(startedAt: Long, budgetMs: Long): Long =
    max(1L, budgetMs - (SystemClock.elapsedRealtime() - startedAt))

  private fun normalizeRequestedFormats(formats: List<String>): List<String> =
    formats
      .map { it.trim().lowercase() }
      .filter { it.isNotEmpty() }
      .ifEmpty {
        listOf(
          "qr", "aztec", "datamatrix", "pdf417", "ean13", "ean8", "code128",
          "code39", "code93", "codabar", "upc_a", "upc_e", "itf14"
        )
      }

  private fun mapToMlKitFormat(format: String): Int? = when (format) {
    "qr" -> Barcode.FORMAT_QR_CODE
    "aztec" -> Barcode.FORMAT_AZTEC
    "datamatrix" -> Barcode.FORMAT_DATA_MATRIX
    "pdf417" -> Barcode.FORMAT_PDF417
    "ean13" -> Barcode.FORMAT_EAN_13
    "ean8" -> Barcode.FORMAT_EAN_8
    "code128" -> Barcode.FORMAT_CODE_128
    "code39" -> Barcode.FORMAT_CODE_39
    "code93" -> Barcode.FORMAT_CODE_93
    "codabar" -> Barcode.FORMAT_CODABAR
    "upc_a" -> Barcode.FORMAT_UPC_A
    "upc_e" -> Barcode.FORMAT_UPC_E
    "itf14" -> Barcode.FORMAT_ITF
    else -> null
  }

  private fun mapMlKitFormatToString(format: Int): String = when (format) {
    Barcode.FORMAT_QR_CODE -> "qr"
    Barcode.FORMAT_AZTEC -> "aztec"
    Barcode.FORMAT_DATA_MATRIX -> "datamatrix"
    Barcode.FORMAT_PDF417 -> "pdf417"
    Barcode.FORMAT_EAN_13 -> "ean13"
    Barcode.FORMAT_EAN_8 -> "ean8"
    Barcode.FORMAT_CODE_128 -> "code128"
    Barcode.FORMAT_CODE_39 -> "code39"
    Barcode.FORMAT_CODE_93 -> "code93"
    Barcode.FORMAT_CODABAR -> "codabar"
    Barcode.FORMAT_UPC_A -> "upc_a"
    Barcode.FORMAT_UPC_E -> "upc_e"
    Barcode.FORMAT_ITF -> "itf14"
    else -> "unknown"
  }

  private fun mapToZxingFormat(format: String): BarcodeFormat? = when (format) {
    "qr" -> BarcodeFormat.QR_CODE
    "aztec" -> BarcodeFormat.AZTEC
    "datamatrix" -> BarcodeFormat.DATA_MATRIX
    "pdf417" -> BarcodeFormat.PDF_417
    "ean13" -> BarcodeFormat.EAN_13
    "ean8" -> BarcodeFormat.EAN_8
    "code128" -> BarcodeFormat.CODE_128
    "code39" -> BarcodeFormat.CODE_39
    "code93" -> BarcodeFormat.CODE_93
    "codabar" -> BarcodeFormat.CODABAR
    "upc_a" -> BarcodeFormat.UPC_A
    "upc_e" -> BarcodeFormat.UPC_E
    "itf14" -> BarcodeFormat.ITF
    else -> null
  }

  private fun mapZxingFormatToString(format: BarcodeFormat): String? = when (format) {
    BarcodeFormat.QR_CODE -> "qr"
    BarcodeFormat.AZTEC -> "aztec"
    BarcodeFormat.DATA_MATRIX -> "datamatrix"
    BarcodeFormat.PDF_417 -> "pdf417"
    BarcodeFormat.EAN_13 -> "ean13"
    BarcodeFormat.EAN_8 -> "ean8"
    BarcodeFormat.CODE_128 -> "code128"
    BarcodeFormat.CODE_39 -> "code39"
    BarcodeFormat.CODE_93 -> "code93"
    BarcodeFormat.CODABAR -> "codabar"
    BarcodeFormat.UPC_A -> "upc_a"
    BarcodeFormat.UPC_E -> "upc_e"
    BarcodeFormat.ITF -> "itf14"
    else -> null
  }
}

private suspend fun <T> Task<T>.await(): T = suspendCancellableCoroutine { continuation ->
  addOnSuccessListener { result -> continuation.resume(result) }
  addOnFailureListener { exception -> continuation.resumeWithException(exception) }
  addOnCanceledListener { continuation.cancel() }
}
