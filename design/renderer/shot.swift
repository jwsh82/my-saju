import AppKit
import WebKit
// usage: shot file.html width height out.png
let a = CommandLine.arguments
let w = Double(a[2])!, h = Double(a[3])!
final class D: NSObject, WKNavigationDelegate {
  func webView(_ v: WKWebView, didFinish n: WKNavigation!) {
    DispatchQueue.main.asyncAfter(deadline: .now() + 2.5) {
      let c = WKSnapshotConfiguration(); c.rect = CGRect(x: 0, y: 0, width: w, height: h); c.snapshotWidth = NSNumber(value: w); c.afterScreenUpdates = true
      v.takeSnapshot(with: c) { img, err in
        guard let img = img, let t = img.tiffRepresentation, let r = NSBitmapImageRep(data: t), let p = r.representation(using: .png, properties: [:]) else { print("fail", err as Any); exit(1) }
        try! p.write(to: URL(fileURLWithPath: a[4])); print("ok", r.pixelsWide, r.pixelsHigh); exit(0)
      }
    }
  }
}
let app = NSApplication.shared; app.setActivationPolicy(.prohibited)
let v = WKWebView(frame: CGRect(x: 0, y: 0, width: w, height: h)); let d = D(); v.navigationDelegate = d
let win = NSWindow(contentRect: v.frame, styleMask: .borderless, backing: .buffered, defer: false); win.contentView = v
let u = URL(fileURLWithPath: a[1]); v.loadFileURL(u, allowingReadAccessTo: u.deletingLastPathComponent())
app.run()
