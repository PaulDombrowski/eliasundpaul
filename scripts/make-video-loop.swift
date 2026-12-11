import AVFoundation
import AppKit

// Bake the reverse half into the file: browsers cannot play video backwards smoothly.
let input = URL(fileURLWithPath: CommandLine.arguments[1])
let output = URL(fileURLWithPath: CommandLine.arguments[2])
let asset = AVURLAsset(url: input)
let generator = AVAssetImageGenerator(asset: asset)
generator.appliesPreferredTrackTransform = true
generator.maximumSize = CGSize(width: 1440, height: 1440)
generator.requestedTimeToleranceBefore = .zero
generator.requestedTimeToleranceAfter = .zero
let initial = try generator.copyCGImage(at: .zero, actualTime: nil)
let width = initial.width / 2 * 2
let height = initial.height / 2 * 2
try? FileManager.default.removeItem(at: output)
let writer = try AVAssetWriter(outputURL: output, fileType: .mp4)
let settings: [String: Any] = [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: width, AVVideoHeightKey: height, AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 6000000, AVVideoMaxKeyFrameIntervalKey: 30]]
let channel = AVAssetWriterInput(mediaType: .video, outputSettings: settings)
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: channel, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32ARGB, kCVPixelBufferWidthKey as String: width, kCVPixelBufferHeightKey as String: height, kCVPixelBufferCGImageCompatibilityKey as String: true, kCVPixelBufferCGBitmapContextCompatibilityKey as String: true])
writer.add(channel)
writer.startWriting()
writer.startSession(atSourceTime: .zero)
// 0 -> 4.5 -> 0, without holding duplicate frames at either turn.
for frame in 0..<270 {
    while !channel.isReadyForMoreMediaData { Thread.sleep(forTimeInterval: 0.005) }
    let sourceFrame = frame <= 135 ? frame : 270 - frame
    let picture = try generator.copyCGImage(at: CMTime(value: Int64(sourceFrame), timescale: 30), actualTime: nil)
    var buffer: CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
    let pixel = buffer!
    CVPixelBufferLockBaseAddress(pixel, [])
    let context = CGContext(data: CVPixelBufferGetBaseAddress(pixel), width: width, height: height, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(pixel), space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue)!
    context.draw(picture, in: CGRect(x: 0, y: 0, width: width, height: height))
    CVPixelBufferUnlockBaseAddress(pixel, [])
    guard adaptor.append(pixel, withPresentationTime: CMTime(value: Int64(frame), timescale: 30)) else { fatalError("Encoding failed: \(String(describing: writer.error))") }
}
channel.markAsFinished()
let finished = DispatchSemaphore(value: 0)
writer.finishWriting { finished.signal() }
finished.wait()
guard writer.status == .completed else { fatalError("Export failed: \(String(describing: writer.error))") }
print("Created 9-second ping-pong loop, \(width)×\(height), 30 fps")
