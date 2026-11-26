import Cocoa
import WebKit

let app = NSApplication.shared
app.setActivationPolicy(.regular)

final class Launcher: NSObject, NSApplicationDelegate {
    var server: Process?
    func applicationWillTerminate(_ notification: Notification) { closeRoom() }
    var window: NSWindow?
    var webView: WKWebView?
    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
    func applicationDidFinishLaunching(_ notification: Notification) { launch() }
    func alert(_ text: String) {
        let dialog = NSAlert(); dialog.messageText = "River Lab"; dialog.informativeText = text
        dialog.runModal()
    }
    func launch() {
        let configURL = URL(string: "http://127.0.0.1:8081/api/config")!
        var request = URLRequest(url: configURL); request.timeoutInterval = 2
        URLSession.shared.dataTask(with: request) { data, response, error in
            DispatchQueue.main.async {
                if let data = data, let config = try? JSONSerialization.jsonObject(with: data) as? [String: Any], config["aiAvailable"] is Bool {
                    if (config["version"] as? Int ?? 0) >= 40 { self.openGame(); return }
                    // An older River Lab backend still owns the port: offer to stop it.
                    let dialog = NSAlert(); dialog.messageText = "检测到旧版 River Lab 后台"
                    dialog.informativeText = "8081 端口上运行的是旧版本的本地后台，会打开旧界面。要结束它并启动新版吗？"
                    dialog.addButton(withTitle: "结束旧后台并继续"); dialog.addButton(withTitle: "退出")
                    if dialog.runModal() == .alertFirstButtonReturn {
                        let kill = Process(); kill.executableURL = URL(fileURLWithPath: "/bin/sh")
                        kill.arguments = ["-c", "for p in $(/usr/sbin/lsof -t -iTCP:8081 -sTCP:LISTEN); do /bin/ps -o comm= -p $p | /usr/bin/grep -q node && kill $p; done"]
                        try? kill.run(); kill.waitUntilExit()
                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { self.launch() }
                    } else { app.terminate(nil) }
                    return
                }
                if response != nil { self.alert("8081 端口被其他服务占用，请先关闭该服务。"); app.terminate(nil); return }
                self.startServer()
            }
        }.resume()
    }
    func aiForm(initial: Bool) -> [String:String]? {
        let dialog = NSAlert(); dialog.messageText = initial ? "启动 River Lab" : "AI 复盘设置"
        dialog.informativeText = "支持 OpenAI 兼容接口。地址和模型保存在本机；密钥仅在后台内存中。修改时密钥留空可保留当前密钥。"
        let panel = NSView(frame: NSRect(x:0,y:0,width:420,height:166))
        let endpoint = NSTextField(string: UserDefaults.standard.string(forKey:"apiURL") ?? "https://llm-proxy.ftai.chat/v1")
        let model = NSTextField(string: UserDefaults.standard.string(forKey:"apiModel") ?? "deepseek-flash")
        let key = NSSecureTextField()
        for (index, item) in [("API 地址", endpoint as NSTextField),("模型名称",model),("API Key",key)].enumerated() {
            let label = NSTextField(labelWithString:item.0); label.frame=NSRect(x:0,y:138-index*55,width:420,height:20)
            item.1.frame=NSRect(x:0,y:112-index*55,width:420,height:24)
            panel.addSubview(label);panel.addSubview(item.1)
        }
        dialog.accessoryView=panel
        dialog.addButton(withTitle:initial ? "启用 AI" : "保存")
        dialog.addButton(withTitle:initial ? "仅本地游戏" : "取消")
        if initial {dialog.addButton(withTitle:"取消")}
        app.activate(ignoringOtherApps:true)
        let choice=dialog.runModal()
        if initial && choice == .alertSecondButtonReturn { return [:] }
        if choice != .alertFirstButtonReturn { return nil }
        let values=["REVIEW_API_KEY":key.stringValue.trimmingCharacters(in:.whitespacesAndNewlines),"REVIEW_API_URL":endpoint.stringValue.trimmingCharacters(in:.whitespacesAndNewlines),"REVIEW_MODEL":model.stringValue.trimmingCharacters(in:.whitespacesAndNewlines)]
        if initial && values["REVIEW_API_KEY"]!.isEmpty {alert("请输入密钥，或选择仅本地游戏。");return aiForm(initial:true)}
        return values
    }
    @objc func configureAI() {
        guard let values=aiForm(initial:false) else {return}
        var request=URLRequest(url:URL(string:"http://localhost:8081/api/settings")!)
        request.httpMethod="POST";request.setValue("http://localhost:8081",forHTTPHeaderField:"Origin")
        request.setValue("application/json",forHTTPHeaderField:"Content-Type")
        request.httpBody=try? JSONSerialization.data(withJSONObject:values)
        URLSession.shared.dataTask(with:request){data,response,error in DispatchQueue.main.async {
            guard (response as? HTTPURLResponse)?.statusCode == 200 else {self.alert("保存失败。请检查密钥、HTTPS 地址与模型名，并确认后台已更新。");return}
            UserDefaults.standard.set(values["REVIEW_API_URL"],forKey:"apiURL");UserDefaults.standard.set(values["REVIEW_MODEL"],forKey:"apiModel")
            self.alert("AI 配置已保存。下一次复盘使用新模型；未向服务商发送测试请求。")
        }}.resume()
    }
    func startServer() {
        guard let values=aiForm(initial:true) else {app.terminate(nil);return}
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
                UserDefaults.standard.set(values["REVIEW_API_URL"],forKey:"apiURL");UserDefaults.standard.set(values["REVIEW_MODEL"],forKey:"apiModel")
                input.fileHandleForWriting.write(data + Data([10]))
            }
            try input.fileHandleForWriting.close()
            poll(30)
        } catch { alert("无法启动本地后台：\(error.localizedDescription)"); app.terminate(nil) }
    }
    func poll(_ remaining: Int) {
        var request = URLRequest(url: URL(string: "http://127.0.0.1:8081/api/config")!); request.timeoutInterval = 1
        URLSession.shared.dataTask(with: request) { data, response, _ in
            DispatchQueue.main.async {
                if let response = response as? HTTPURLResponse, response.statusCode == 200 { self.openGame(); return }
                if remaining <= 0 || self.server?.isRunning == false {
                    self.server?.terminate(); self.alert("后台启动失败，请检查 8081 端口是否被占用。"); app.terminate(nil); return
                }
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { self.poll(remaining - 1) }
            }
        }.resume()
    }
    @objc func openLan() {
        window?.makeKeyAndOrderFront(nil)
        webView?.evaluateJavaScript("document.querySelector('.tab[data-view=lan]')?.click()", completionHandler: nil)
    }
    @objc func closeRoom() {
        var request=URLRequest(url:URL(string:"http://localhost:8081/api/lan/close")!)
        request.httpMethod="POST";request.setValue("http://localhost:8081",forHTTPHeaderField:"Origin")
        request.setValue("application/json",forHTTPHeaderField:"Content-Type");request.httpBody=Data("{}".utf8)
        URLSession.shared.dataTask(with:request){_,_,_ in}.resume()
    }
    func openGame() {
        let menu = NSMenu()
        let applicationItem = NSMenuItem(); menu.addItem(applicationItem)
        let applicationMenu = NSMenu(); applicationItem.submenu = applicationMenu
        let settings = applicationMenu.addItem(withTitle: "AI 复盘设置…", action: #selector(configureAI), keyEquivalent: ","); settings.target = self
        let room = applicationMenu.addItem(withTitle: "局域网联机…", action: #selector(openLan), keyEquivalent: "l"); room.target = self
        let stop = applicationMenu.addItem(withTitle: "关闭局域网房间", action: #selector(closeRoom), keyEquivalent: ""); stop.target = self
        applicationMenu.addItem(.separator())
        applicationMenu.addItem(withTitle: "退出 River Lab", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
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
        let gameWindow = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1440, height: 900), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        gameWindow.title = "River Lab · 德州算力训练"
        gameWindow.titlebarAppearsTransparent = true
        gameWindow.backgroundColor = NSColor(red: 0.031, green: 0.051, blue: 0.043, alpha: 1)
        gameWindow.minSize = NSSize(width: 960, height: 680)
        browser.setValue(false, forKey: "drawsBackground")
        gameWindow.contentView = browser
        gameWindow.isReleasedWhenClosed = false
        gameWindow.center(); gameWindow.makeKeyAndOrderFront(nil)
        window = gameWindow; webView = browser
        app.activate(ignoringOtherApps: true)
        browser.load(URLRequest(url: URL(string: "http://localhost:8081/?v=40&app=mac")!))
    }
}
let delegate = Launcher()
app.delegate = delegate
app.run()
