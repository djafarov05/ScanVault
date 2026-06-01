import ExpoModulesCore
import ImageIO
import UIKit
import Vision

public final class AndroidGalleryBarcodeDecoderModule: Module {
  public func definition() -> ModuleDefinition {
    Name("AndroidGalleryBarcodeDecoder")

    AsyncFunction("decodeGalleryImageAsync") { (uri: String, requestedFormats: [String]?) -> [[String: Any]] in
      let startedAt = Date()
      print("[gallery-import-ios-start]")
      defer {
        let durationMs = Int(Date().timeIntervalSince(startedAt) * 1000)
        print("[gallery-import-ios-duration] durationMs=\(durationMs)")
      }
      do {
        let results = try decodeGalleryImage(uri: uri, requestedFormats: requestedFormats ?? [])
        print("[gallery-import-ios-result] count=\(results.count)")
        return results
      } catch {
        print("[gallery-import-ios-failed] \(error.localizedDescription)")
        return []
      }
    }
  }

  private func decodeGalleryImage(uri: String, requestedFormats: [String]) throws -> [[String: Any]] {
    guard let url = URL(string: uri) else {
      return []
    }
    let data = try Data(contentsOf: url)
    guard let image = UIImage(data: data), let cgImage = image.cgImage else {
      return []
    }

    let requested = normalizeRequestedFormats(requestedFormats)
    let allowedSymbologies = Set(requested.compactMap { visionSymbology(for: $0) })
    let request = VNDetectBarcodesRequest()
    if !allowedSymbologies.isEmpty {
      request.symbologies = Array(allowedSymbologies)
    }

    let handler = VNImageRequestHandler(
      cgImage: cgImage,
      orientation: cgImageOrientation(from: image.imageOrientation),
      options: [:]
    )
    try handler.perform([request])

    let observations = request.results ?? []
    return observations.compactMap { observation in
      guard let payload = observation.payloadStringValue else {
        return nil
      }
      if !allowedSymbologies.isEmpty && !allowedSymbologies.contains(observation.symbology) {
        return nil
      }
      guard let format = codeFormat(from: observation.symbology) else {
        return nil
      }

      let topLeft = observation.topLeft
      let topRight = observation.topRight
      let bottomRight = observation.bottomRight
      let bottomLeft = observation.bottomLeft

      return [
        "data": payload,
        "raw": payload,
        "rawFormat": observation.symbology.rawValue,
        "format": format,
        "source": "ios_vision",
        "cornerPoints": [
          ["x": topLeft.x, "y": topLeft.y],
          ["x": topRight.x, "y": topRight.y],
          ["x": bottomRight.x, "y": bottomRight.y],
          ["x": bottomLeft.x, "y": bottomLeft.y]
        ],
        "bounds": [
          "origin": ["x": observation.boundingBox.origin.x, "y": observation.boundingBox.origin.y],
          "size": [
            "width": observation.boundingBox.size.width,
            "height": observation.boundingBox.size.height
          ]
        ]
      ]
    }
  }

  private func normalizeRequestedFormats(_ formats: [String]) -> [String] {
    let normalized = formats
      .map { $0.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() }
      .filter { !$0.isEmpty }
    if !normalized.isEmpty {
      return Array(Set(normalized))
    }
    return [
      "qr", "aztec", "datamatrix", "pdf417", "ean13", "ean8", "code128",
      "code39", "code93", "codabar", "upc_a", "upc_e", "itf14"
    ]
  }

  private let formatToSymbology: [String: VNBarcodeSymbology] = [
    "qr": .qr, "aztec": .aztec, "datamatrix": .dataMatrix,
    "pdf417": .pdf417, "ean13": .ean13, "ean8": .ean8,
    "code128": .code128, "code39": .code39, "code93": .code93,
    "upc_e": .upce, "itf14": .itf14,
  ]

  private let symbologyToFormat: [VNBarcodeSymbology: String] = [
    .qr: "qr", .aztec: "aztec", .dataMatrix: "datamatrix",
    .pdf417: "pdf417", .ean13: "ean13", .ean8: "ean8",
    .code128: "code128", .code39: "code39", .code93: "code93",
    .upce: "upc_e", .itf14: "itf14",
  ]

  private let orientationMap: [UIImage.Orientation: CGImagePropertyOrientation] = [
    .up: .up, .upMirrored: .upMirrored,
    .down: .down, .downMirrored: .downMirrored,
    .left: .left, .leftMirrored: .leftMirrored,
    .right: .right, .rightMirrored: .rightMirrored,
  ]

  private func visionSymbology(for format: String) -> VNBarcodeSymbology? {
    if let symbology = formatToSymbology[format] { return symbology }
    if format == "codabar", #available(iOS 15.4, *) { return .codabar }
    return nil
  }

  private func codeFormat(from symbology: VNBarcodeSymbology) -> String? {
    if let format = symbologyToFormat[symbology] { return format }
    if #available(iOS 15.4, *), symbology == .codabar { return "codabar" }
    return nil
  }

  private func cgImageOrientation(from imageOrientation: UIImage.Orientation) -> CGImagePropertyOrientation {
    return orientationMap[imageOrientation] ?? .up
  }
}
