import Cocoa
import WebKit

let app = NSApplication.shared
app.setActivationPolicy(.regular)

final class Launcher: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate, WKDownloadDelegate {
    let homeOrigin = "http://localhost:8081"
    var server: Process?
    var window: NSWindow?
    var webView: WKWebView?
    var downloadURL: URL?
    var gameReady = false

    var bundledBuildId: String {
        guard let url = Bundle.main.resourceURL?.appendingPathComponent("build-id.txt"),
              let txt = try? String(contentsOf: url, encoding: .utf8) else { return "40" }
        let trimmed = txt.trimmingCharacters(in: .whitespacesAndNewlines)
        return trimmed.isEmpty ? "40" : trimmed
    }

    var expectedWebRoot: String {
        Bundle.main.resourceURL?.appendingPathComponent("game/web").standardizedFileURL.path ?? ""
    }

    // IMPORTANT: Do NOT return true before `gameWindow` is created! Otherwise closing the startup
    // `NSAlert` ("仅本地游戏" / "启用 AI") counts as "last window closed" and immediately terminates the app!
    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        return gameReady
    }
    func windowWillClose(_ notification: Notification) {
        if (notification.object as? NSWindow) === window {
            app.terminate(nil)
        }
    }
    func applicationDidFinishLaunching(_ notification: Notification) {
        ProcessInfo.processInfo.disableAutomaticTermination("RiverLabActive")
        launch()
    }
    func applicationWillTerminate(_ notification: Notification) {
        if gameReady { closeRoomSync() }
        server?.terminate()
    }

    func alert(_ text: String) {
        let dialog = NSAlert(); dialog.messageText = "查士丁尼的筹码"; dialog.informativeText = text
        dialog.runModal()
    }

    func killPort8081Node() {
        let kill = Process(); kill.executableURL = URL(fileURLWithPath: "/bin/sh")
        kill.arguments = ["-c", "for p in $(/usr/sbin/lsof -t -iTCP:8081 -sTCP:LISTEN); do /bin/ps -o comm= -p $p | /usr/bin/grep -q node && kill $p; done"]
        try? kill.run(); kill.waitUntilExit()
    }

    func launch() {
        let configURL = URL(string: "http://127.0.0.1:8081/api/config")!
        var request = URLRequest(url: configURL); request.timeoutInterval = 2
        URLSession.shared.dataTask(with: request) { data, response, _ in
            DispatchQueue.main.async {
                if let data = data, let config = try? JSONSerialization.jsonObject(with: data) as? [String: Any], config["aiAvailable"] is Bool {
                    let version = config["version"] as? Int ?? 0, backend = config["backend"] as? Int ?? 0
                    let liveBuild = config["buildId"] as? String ?? ""
                    let liveRoot = (config["root"] as? String).map { URL(fileURLWithPath: $0).standardizedFileURL.path } ?? ""
                    let exactMatch = version >= 40 && backend >= 2 && liveBuild == self.bundledBuildId && (self.expectedWebRoot.isEmpty || liveRoot == self.expectedWebRoot)
                    if exactMatch { self.openGame(); return }
                    // Automatically replace any stale River Lab node server from an older build so the user never plays stale code!
                    self.killPort8081Node()
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self.startServer() }
                    return
                }
                if response != nil { self.alert("8081 端口被其他服务占用，请先关闭该服务。"); app.terminate(nil); return }
                self.startServer()
            }
        }.resume()
    }

    func aiForm(initial: Bool) -> [String: String]? {
        let dialog = NSAlert(); dialog.messageText = initial ? "启动 查士丁尼的筹码" : "AI 复盘设置"
        dialog.informativeText = "支持 OpenAI 兼容接口。地址和模型保存在本机；密钥仅在后台内存中。修改时密钥留空可保留当前密钥。"
        let panel = NSView(frame: NSRect(x: 0, y: 0, width: 420, height: 166))
        let endpoint = NSTextField(string: UserDefaults.standard.string(forKey: "apiURL") ?? "https://llm-proxy.ftai.chat/v1")
        let model = NSTextField(string: UserDefaults.standard.string(forKey: "apiModel") ?? "deepseek-flash")
        let key = NSSecureTextField()
        for (index, item) in [("API 地址", endpoint as NSTextField), ("模型名称", model), ("API Key", key)].enumerated() {
            let label = NSTextField(labelWithString: item.0); label.frame = NSRect(x: 0, y: 138 - index * 55, width: 420, height: 20)
            item.1.frame = NSRect(x: 0, y: 112 - index * 55, width: 420, height: 24)
            panel.addSubview(label); panel.addSubview(item.1)
        }
        dialog.accessoryView = panel
        dialog.addButton(withTitle: initial ? "启用 AI" : "保存")
        dialog.addButton(withTitle: initial ? "仅本地游戏" : "取消")
        if initial { dialog.addButton(withTitle: "取消") }
        app.activate(ignoringOtherApps: true)
        let choice = dialog.runModal()
        if initial && choice == .alertSecondButtonReturn { return [:] }
        if choice != .alertFirstButtonReturn { return nil }
        let values = [
            "REVIEW_API_KEY": key.stringValue.trimmingCharacters(in: .whitespacesAndNewlines),
            "REVIEW_API_URL": endpoint.stringValue.trimmingCharacters(in: .whitespacesAndNewlines),
            "REVIEW_MODEL": model.stringValue.trimmingCharacters(in: .whitespacesAndNewlines),
        ]
        if initial && values["REVIEW_API_KEY"]!.isEmpty { alert("请输入密钥，或选择仅本地游戏。"); return aiForm(initial: true) }
        return values
    }

    @objc func configureAI() {
        guard let values = aiForm(initial: false) else { return }
        var request = URLRequest(url: URL(string: "http://127.0.0.1:8081/api/settings")!)
        request.httpMethod = "POST"; request.setValue("http://127.0.0.1:8081", forHTTPHeaderField: "Origin")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try? JSONSerialization.data(withJSONObject: values)
        URLSession.shared.dataTask(with: request) { _, response, _ in DispatchQueue.main.async {
            guard (response as? HTTPURLResponse)?.statusCode == 200 else { self.alert("保存失败。请检查密钥、HTTPS 地址与模型名，并确认后台已更新。"); return }
            UserDefaults.standard.set(values["REVIEW_API_URL"], forKey: "apiURL"); UserDefaults.standard.set(values["REVIEW_MODEL"], forKey: "apiModel")
            self.alert("AI 配置已保存。下一次复盘使用新模型；未向服务商发送测试请求。")
        }}.resume()
    }

    func startServer() {
        guard let values = aiForm(initial: true) else { app.terminate(nil); return }
        let useAI = !values.isEmpty
        let resources = Bundle.main.resourceURL!
        let child = Process(); child.executableURL = resources.appendingPathComponent("node")
        child.currentDirectoryURL = resources.appendingPathComponent("game")
        child.arguments = ["local-server.mjs"] + (useAI ? [] : ["--no-ai"])
        var environment = ProcessInfo.processInfo.environment
        environment["NODE_USE_ENV_PROXY"] = "1"
        environment["NO_PROXY"] = "localhost,127.0.0.1"
        child.environment = environment
        let input = Pipe(); child.standardInput = input
        child.standardOutput = FileHandle.nullDevice; child.standardError = FileHandle.nullDevice
        do {
            try child.run(); server = child
            if useAI {
                let data = try JSONSerialization.data(withJSONObject: values)
                UserDefaults.standard.set(values["REVIEW_API_URL"], forKey: "apiURL"); UserDefaults.standard.set(values["REVIEW_MODEL"], forKey: "apiModel")
                input.fileHandleForWriting.write(data + Data([10]))
            }
            try input.fileHandleForWriting.close()
            poll(50)
        } catch { alert("无法启动本地后台：\(error.localizedDescription)"); app.terminate(nil) }
    }

    func poll(_ remaining: Int) {
        var request = URLRequest(url: URL(string: "http://127.0.0.1:8081/api/config")!); request.timeoutInterval = 1
        URLSession.shared.dataTask(with: request) { _, response, _ in
            DispatchQueue.main.async {
                if let response = response as? HTTPURLResponse, response.statusCode == 200 { self.openGame(); return }
                if remaining <= 0 || self.server?.isRunning == false {
                    self.server?.terminate(); self.alert("后台启动失败，请检查 8081 端口是否被占用。"); app.terminate(nil); return
                }
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { self.poll(remaining - 1) }
            }
        }.resume()
    }

    var isOnHomeApp: Bool {
        guard let u = webView?.url else { return false }
        return (u.host == "localhost" || u.host == "127.0.0.1") && u.port == 8081 && u.path == "/"
    }

    @objc func openSoloTable() {
        window?.makeKeyAndOrderFront(nil)
        if isOnHomeApp {
            webView?.evaluateJavaScript("document.querySelector('.tab[data-view=table]')?.click()", completionHandler: nil)
        } else {
            webView?.load(URLRequest(url: URL(string: "\(homeOrigin)/?v=\(bundledBuildId)&app=mac")!))
        }
    }

    @objc func openLan() {
        window?.makeKeyAndOrderFront(nil)
        if isOnHomeApp {
            webView?.evaluateJavaScript("document.querySelector('.tab[data-view=lan]')?.click()", completionHandler: nil)
        } else {
            webView?.load(URLRequest(url: URL(string: "\(homeOrigin)/?v=\(bundledBuildId)&app=mac&view=lan")!))
        }
    }

    func lanCloseRequest(timeout: TimeInterval) -> URLRequest {
        var request = URLRequest(url: URL(string: "http://127.0.0.1:8081/api/lan/close")!)
        request.timeoutInterval = timeout
        request.httpMethod = "POST"
        request.setValue("http://127.0.0.1:8081", forHTTPHeaderField: "Origin")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = Data("{}".utf8)
        return request
    }

    @objc func closeRoom() {
        URLSession.shared.dataTask(with: lanCloseRequest(timeout: 2)) { _, _, _ in
            DispatchQueue.main.async {
                if self.isOnHomeApp {
                    self.webView?.evaluateJavaScript("const d=document.getElementById('lanDot');if(d)d.hidden=true;if(!document.getElementById('view-lan')?.hidden)document.querySelector('.tab[data-view=lan]')?.click();", completionHandler: nil)
                } else {
                    self.webView?.load(URLRequest(url: URL(string: "\(self.homeOrigin)/?v=\(self.bundledBuildId)&app=mac&view=lan")!))
                }
            }
        }.resume()
    }

    func closeRoomSync() {
        let done = DispatchSemaphore(value: 0)
        URLSession.shared.dataTask(with: lanCloseRequest(timeout: 0.9)) { _, _, _ in done.signal() }.resume()
        _ = done.wait(timeout: .now() + 1.0)
    }

    // MARK: - WKNavigationDelegate & WKDownloadDelegate
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, preferences: WKWebpagePreferences, decisionHandler: @escaping (WKNavigationActionPolicy, WKWebpagePreferences) -> Void) {
        if navigationAction.shouldPerformDownload { decisionHandler(.download, preferences); return }
        if let url = navigationAction.request.url, let scheme = url.scheme?.lowercased() {
            // Popup links (target="_blank") or non-room external HTTPS websites open in the system browser;
            // HTTPS room invitations (/join, /room, or assets on the same room host) load directly inside River Lab.
            if scheme == "https" {
                let path = url.path
                let isRoomNav = path == "/join" || path.hasPrefix("/room") || url.host == webView.url?.host
                if navigationAction.targetFrame == nil || !isRoomNav {
                    NSWorkspace.shared.open(url)
                    decisionHandler(.cancel, preferences)
                    return
                }
            }
        }
        decisionHandler(.allow, preferences)
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationResponse: WKWebResponsePolicyDecider_Compat_Type, decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        if !navigationResponse.canShowMIMEType { decisionHandler(.download); return }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) { download.delegate = self }
    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) { download.delegate = self }

    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let panel = NSSavePanel()
        panel.nameFieldStringValue = suggestedFilename.isEmpty ? "river-lab-hands.txt" : suggestedFilename
        panel.canCreateDirectories = true
        if panel.runModal() == .OK, let dest = panel.url {
            try? FileManager.default.removeItem(at: dest)
            downloadURL = dest
            completionHandler(dest)
        } else {
            completionHandler(nil)
        }
    }

    func downloadDidFinish(_ download: WKDownload) { downloadURL = nil }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        let nsErr = error as NSError
        if nsErr.domain == NSURLErrorDomain && nsErr.code == NSURLErrorCancelled { return }
        alert("无法打开该牌桌地址，请确认对方的牌桌仍开启且两台设备在同一局域网。")
        if webView.url == nil {
            webView.load(URLRequest(url: URL(string: "\(homeOrigin)/?v=\(bundledBuildId)&app=mac&view=lan")!))
        }
    }

    func openGame() {
        let menu = NSMenu()
        let applicationItem = NSMenuItem(); menu.addItem(applicationItem)
        let applicationMenu = NSMenu(); applicationItem.submenu = applicationMenu
        let solo = applicationMenu.addItem(withTitle: "返回单机牌桌", action: #selector(openSoloTable), keyEquivalent: "1"); solo.target = self
        let room = applicationMenu.addItem(withTitle: "局域网联机…", action: #selector(openLan), keyEquivalent: "l"); room.target = self
        let stop = applicationMenu.addItem(withTitle: "关闭局域网房间", action: #selector(closeRoom), keyEquivalent: ""); stop.target = self
        applicationMenu.addItem(.separator())
        let settings = applicationMenu.addItem(withTitle: "AI 复盘设置…", action: #selector(configureAI), keyEquivalent: ","); settings.target = self
        applicationMenu.addItem(.separator())
        applicationMenu.addItem(withTitle: "退出 查士丁尼的筹码", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        let editItem = NSMenuItem(); menu.addItem(editItem)
        let editMenu = NSMenu(title: "编辑"); editItem.submenu = editMenu
        for (title, selector, key) in [("复制", "copy:", "c"), ("粘贴", "paste:", "v"), ("全选", "selectAll:", "a")] {
            editMenu.addItem(withTitle: title, action: Selector(selector), keyEquivalent: key)
        }
        app.mainMenu = menu
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        configuration.mediaTypesRequiringUserActionForPlayback = []
        let browser = WKWebView(frame: .zero, configuration: configuration)
        browser.navigationDelegate = self
        let gameWindow = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1440, height: 900), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        gameWindow.title = "查士丁尼的筹码 · Justinian's Chips"
        gameWindow.titlebarAppearsTransparent = true
        gameWindow.backgroundColor = NSColor(red: 0.035, green: 0.020, blue: 0.024, alpha: 1)
        gameWindow.minSize = NSSize(width: 960, height: 680)
        browser.setValue(false, forKey: "drawsBackground")
        gameWindow.contentView = browser
        gameWindow.delegate = self
        gameWindow.isReleasedWhenClosed = false
        gameWindow.center(); gameWindow.makeKeyAndOrderFront(nil)
        gameWindow.makeFirstResponder(browser)
        window = gameWindow; webView = browser
        gameReady = true
        app.activate(ignoringOtherApps: true)
        browser.load(URLRequest(url: URL(string: "\(homeOrigin)/?v=\(bundledBuildId)&app=mac")!))
    }
}
typealias WKWebResponsePolicyDecider_Compat_Type = WKNavigationResponse
let delegate = Launcher()
app.delegate = delegate
app.run()
