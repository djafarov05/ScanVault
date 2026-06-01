Pod::Spec.new do |s|
  s.name           = 'AndroidGalleryBarcodeDecoder'
  s.version        = '1.0.0'
  s.summary        = 'Gallery QR and barcode decoder'
  s.description    = 'Expo local module for decoding QR and barcode images selected from the gallery.'
  s.author         = 'Bob Rate'
  s.homepage       = 'https://example.com'
  s.platforms      = { :ios => '15.1' }
  s.source         = { :git => '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.{h,m,mm,swift}'
  s.frameworks = 'Vision', 'UIKit', 'ImageIO'
end

