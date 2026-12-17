import AppKit
import WebKit
// live url w h outprefix  y1,y2,...  [js run once after load]   y may be a css selector:offset
let a = CommandLine.arguments
let w = Double(a[2])!, h = Double(a[3])!, stops = a[5].split(separator: ",").map(String.init)
final class D: NSObject, WKNavigationDelegate {
  func webView(_ v: WKWebView, didFinish n: WKNavigation!) {
    DispatchQueue.main.asyncAfter(deadline: .now() + 4.2) { v.evaluateJavaScript("document.documentElement.style.scrollBehavior='auto';" + (a.count > 6 ? a[6] : "0")) { r, e in if let r = r { print("js:", r) }; if let e = e { print("err:", e) }; self.next(v, 0) } }
  }
  func next(_ v: WKWebView, _ i: Int) {
    if i >= stops.count { exit(0) }
    let s = stops[i]; let target = Double(s) != nil ? s : "(()=>{const [q,o]='\(s)'.split('@');const r=document.querySelector(q).getBoundingClientRect();return r.top+scrollY+(+o||0)*innerHeight})()"
    v.evaluateJavaScript("scrollTo(0,\(target));dispatchEvent(new Event('scroll'));scrollY") { _, _ in
      DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) {
        let c = WKSnapshotConfiguration(); c.snapshotWidth = NSNumber(value: min(w, 1500) / 2); c.afterScreenUpdates = true
        v.takeSnapshot(with: c) { img, err in
          if let t = img?.tiffRepresentation, let r = NSBitmapImageRep(data: t), let p = r.representation(using: .png, properties: [:]) { try! p.write(to: URL(fileURLWithPath: "\(a[4])_\(i).png")); print(i, s, r.pixelsWide, r.pixelsHigh) } else { print("fail", err as Any) }
          self.next(v, i + 1)
        }
      }
    }
  }
}
let app = NSApplication.shared; app.setActivationPolicy(.accessory)
let cfg = WKWebViewConfiguration()
cfg.userContentController.addUserScript(WKUserScript(source: "window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),16);addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{transition:none!important;animation-play-state:paused!important}';document.head.append(s)});", injectionTime: .atDocumentStart, forMainFrameOnly: true)); let v = WKWebView(frame: CGRect(x: 0, y: 0, width: w, height: h), configuration: cfg); let d = D(); v.navigationDelegate = d
let win = NSWindow(contentRect: CGRect(x: -4000, y: 0, width: w, height: h), styleMask: .borderless, backing: .buffered, defer: false); win.contentView = v; win.orderBack(nil)
let uu = URL(string: a[1])!; if uu.isFileURL { v.loadFileURL(uu, allowingReadAccessTo: uu.deletingLastPathComponent()) } else { v.load(URLRequest(url: uu)) }; app.run()
