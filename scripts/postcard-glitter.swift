import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

// Animate the existing postcards without changing their artwork.
let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
for (year, filename) in [(2023,"2023v.jpg"),(2024,"2024v.jpg"),(2025,"2025v.png")] {
    let sourceURL = root.appendingPathComponent("public/\(filename)")
    let source = CGImageSourceCreateWithURL(sourceURL as CFURL, nil)!
    let image = CGImageSourceCreateImageAtIndex(source, 0, nil)!
    let w = 420, h = 360
    let cardW = year == 2025 ? 90.0 : 135.0
    let cardH = Double(image.height) / Double(image.width) * cardW
    let cardX = 25.0, cardY = 35.0
    let output = root.appendingPathComponent("public/postcard-glitter/\(year).gif")
    let dest = CGImageDestinationCreateWithURL(output as CFURL, UTType.gif.identifier as CFString, 16, nil)!
    CGImageDestinationSetProperties(dest, [kCGImagePropertyGIFDictionary: [kCGImagePropertyGIFLoopCount: 0]] as CFDictionary)
    for frame in 0..<16 {
        let ctx = CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:w*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
        ctx.draw(image,in:CGRect(x:cardX,y:cardY,width:cardW,height:cardH))
        for i in 0..<42 {
            let x = cardX + Double((i*47+year)%Int(cardW)), y = cardY + Double((i*73+year*3)%Int(cardH))
            let phase = Double((frame+i*3)%16)/16.0
            let strength = pow(max(0,sin(phase*Double.pi)), 6)
            let size = (i%4 == 0 ? 5.5 : 2.8)*strength
            ctx.setShadow(offset:.zero,blur:4,color:CGColor(red:1,green:0.8,blue:1,alpha:strength))
            ctx.setFillColor(CGColor(red:1,green:1,blue:0.95,alpha:strength))
            ctx.fillEllipse(in:CGRect(x:x-size/3,y:y-size/3,width:size*2/3,height:size*2/3))
            ctx.fill(CGRect(x:x-0.4,y:y-size,width:0.8,height:2*size))
            ctx.fill(CGRect(x:x-size,y:y-0.4,width:2*size,height:0.8))
        }
        let result=ctx.makeImage()!
        CGImageDestinationAddImage(dest,result,[kCGImagePropertyGIFDictionary:[kCGImagePropertyGIFDelayTime:0.1]] as CFDictionary)
        if frame == 0 {
            let still=CGImageDestinationCreateWithURL(root.appendingPathComponent("public/postcard-glitter/\(year).png") as CFURL,UTType.png.identifier as CFString,1,nil)!
            CGImageDestinationAddImage(still,result,nil); CGImageDestinationFinalize(still)
        }
    }
    CGImageDestinationFinalize(dest)
    print("Created \(year): 16 frames, \(w)×\(h)")
}
