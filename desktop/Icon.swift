import AppKit
let size=1024
let image=NSImage(size:NSSize(width:size,height:size))
image.lockFocus()
NSColor.clear.setFill();NSRect(x:0,y:0,width:size,height:size).fill()
let base=NSBezierPath(roundedRect:NSRect(x:64,y:64,width:896,height:896),xRadius:204,yRadius:204)
NSGradient(starting:NSColor(red:0.13,green:0.28,blue:0.22,alpha:1),ending:NSColor(red:0.035,green:0.09,blue:0.075,alpha:1))!.draw(in:base,angle:-70)
NSColor(red:0.50,green:0.64,blue:0.48,alpha:0.3).setStroke();base.lineWidth=3;base.stroke()
let ring=NSBezierPath(ovalIn:NSRect(x:180,y:180,width:664,height:664))
NSColor(red:0.78,green:0.68,blue:0.42,alpha:0.30).setStroke();ring.lineWidth=3;ring.stroke()
for i in 0..<12 {
 let a=Double(i)*Double.pi/6
 let line=NSBezierPath();line.move(to:NSPoint(x:512+350*cos(a),y:512+350*sin(a)));line.line(to:NSPoint(x:512+374*cos(a),y:512+374*sin(a)))
 NSColor(red:0.82,green:0.73,blue:0.48,alpha:0.75).setStroke();line.lineWidth=9;line.lineCapStyle = .round;line.stroke()
}
let spade=NSBezierPath()
spade.move(to:NSPoint(x:512,y:774))
spade.curve(to:NSPoint(x:306,y:510),controlPoint1:NSPoint(x:463,y:700),controlPoint2:NSPoint(x:306,y:628))
spade.curve(to:NSPoint(x:483,y:430),controlPoint1:NSPoint(x:306,y:407),controlPoint2:NSPoint(x:411,y:376))
spade.curve(to:NSPoint(x:434,y:300),controlPoint1:NSPoint(x:481,y:369),controlPoint2:NSPoint(x:461,y:331))
spade.line(to:NSPoint(x:590,y:300))
spade.curve(to:NSPoint(x:541,y:430),controlPoint1:NSPoint(x:563,y:331),controlPoint2:NSPoint(x:543,y:369))
spade.curve(to:NSPoint(x:718,y:510),controlPoint1:NSPoint(x:613,y:376),controlPoint2:NSPoint(x:718,y:407))
spade.curve(to:NSPoint(x:512,y:774),controlPoint1:NSPoint(x:718,y:628),controlPoint2:NSPoint(x:561,y:700));spade.close()
NSGradient(starting:NSColor(red:0.97,green:0.88,blue:0.62,alpha:1),ending:NSColor(red:0.66,green:0.49,blue:0.24,alpha:1))!.draw(in:spade,angle:-90)
NSGraphicsContext.saveGraphicsState();spade.addClip()
for y in [480.0,525.0] {
 let wave=NSBezierPath();wave.move(to:NSPoint(x:270,y:y));wave.curve(to:NSPoint(x:750,y:y+30),controlPoint1:NSPoint(x:440,y:y+110),controlPoint2:NSPoint(x:560,y:y-85));wave.lineWidth=14;NSColor(red:0.07,green:0.17,blue:0.13,alpha:1).setStroke();wave.stroke()
}
NSGraphicsContext.restoreGraphicsState()
image.unlockFocus()
let bitmap=NSBitmapImageRep(data:image.tiffRepresentation!)!
try bitmap.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:CommandLine.arguments[1]))
