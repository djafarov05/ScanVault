const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('@expo/config-plugins');

const MARKER = 'returnCodaBarStartEnd = true';

// This Expo prebuild patch was created with GPT Codex-5.3 assistance (2026-03-25).
// Prompt: "Patch Expo Camera iOS ZXing decoding so Codabar start/end characters are preserved during scanning."
// The result was reviewed, tested on device, and manually adjusted.
const patchExpoCameraMetadataDelegate = (projectRoot) => {
  const filePath = path.join(
    projectRoot,
    'node_modules',
    'expo-camera',
    'ios',
    'Current',
    'MetaDataDelegate.swift',
  );

  if (!fs.existsSync(filePath)) {
    throw new Error(`Expo Camera metadata delegate not found at ${filePath}`);
  }

  const source = fs.readFileSync(filePath, 'utf8');
  if (source.includes(MARKER)) {
    return;
  }

  let patched = source.replace(
    '    var result: ZXResult?\n',
    '    var result: ZXResult?\n\n' +
      '    let hints = ZXDecodeHints.hints() as? ZXDecodeHints\n' +
      '    hints?.returnCodaBarStartEnd = true\n',
  );

  patched = patched
    .replace('reader.decode(bitmap, hints: nil)', 'reader.decode(bitmap, hints: hints)')
    .replace(
      'reader.decode(rotatedBitmap, hints: nil)',
      'reader.decode(rotatedBitmap, hints: hints)',
    );

  if (patched === source || !patched.includes(MARKER)) {
    throw new Error('Failed to patch Expo Camera Codabar start/end decode hints.');
  }

  fs.writeFileSync(filePath, patched);
};

const withExpoCameraCodabarStartEnd = (config) =>
  withDangerousMod(config, [
    'ios',
    (modConfig) => {
      patchExpoCameraMetadataDelegate(modConfig.modRequest.projectRoot);
      return modConfig;
    },
  ]);

module.exports = withExpoCameraCodabarStartEnd;
module.exports.patchExpoCameraMetadataDelegate = patchExpoCameraMetadataDelegate;
