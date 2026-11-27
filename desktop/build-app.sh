#!/bin/zsh
# Build "River Lab.app": native window (WebKit) + bundled Node runtime + the game.
set -eu
cd "${0:A:h}/.."
app_bundle="$PWD/desktop/River Lab.app"
game="$app_bundle/Contents/Resources/game"
rm -rf "$game"
mkdir -p "$app_bundle/Contents/MacOS" "$game/server"
/usr/bin/swiftc -O -target "$(uname -m)-apple-macos13.5" desktop/Launcher.swift -o "$app_bundle/Contents/MacOS/RiverLab" -framework Cocoa -framework WebKit -module-cache-path /tmp/river-lab-swift-cache
node_executable=$(node -p "process.execPath")
cp "${node_executable:h:h}/LICENSE" "$app_bundle/Contents/Resources/NODE-LICENSE.txt" 2>/dev/null || true
cp "$node_executable" "$app_bundle/Contents/Resources/node.new"
mv -f "$app_bundle/Contents/Resources/node.new" "$app_bundle/Contents/Resources/node"
if [[ ! -x desktop/bin/cloudflared ]]; then
  if command -v cloudflared >/dev/null 2>&1; then
    mkdir -p desktop/bin && cp "$(command -v cloudflared)" desktop/bin/cloudflared && chmod 755 desktop/bin/cloudflared
  else
    mkdir -p desktop/bin
    /usr/bin/curl -fsSL "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-$(uname -m).tgz" -o desktop/bin/cloudflared.tgz
    /usr/bin/tar -xzf desktop/bin/cloudflared.tgz -C desktop/bin
    rm -f desktop/bin/cloudflared.tgz && chmod 755 desktop/bin/cloudflared
  fi
fi
cp desktop/bin/cloudflared "$app_bundle/Contents/Resources/cloudflared.new"
chmod 755 "$app_bundle/Contents/Resources/cloudflared.new"
mv -f "$app_bundle/Contents/Resources/cloudflared.new" "$app_bundle/Contents/Resources/cloudflared"
cat > "$app_bundle/Contents/Resources/CLOUDFLARED-LICENSE.txt" <<'CFLIC'
This bundle includes cloudflared (https://github.com/cloudflare/cloudflared),
Copyright Cloudflare, Inc., licensed under the Apache License, Version 2.0:
https://www.apache.org/licenses/LICENSE-2.0
CFLIC
if [[ ! -f desktop/icon.png ]]; then /usr/bin/swift -module-cache-path /tmp/river-lab-swift-cache desktop/Icon.swift desktop/icon.png; fi
mkdir -p desktop/RiverLab.iconset
for n in 16 32 128 256 512; do
  /usr/bin/sips -z "$n" "$n" desktop/icon.png --out "desktop/RiverLab.iconset/icon_${n}x${n}.png" >/dev/null
  /usr/bin/sips -z "$((n*2))" "$((n*2))" desktop/icon.png --out "desktop/RiverLab.iconset/icon_${n}x${n}@2x.png" >/dev/null
done
/usr/bin/iconutil -c icns desktop/RiverLab.iconset -o "$app_bundle/Contents/Resources/RiverLab.icns"
cp -R web "$game/web"
cp server/*.mjs "$game/server/"
cp worker.mjs local-server.mjs lan-server.mjs "$game/"
find "$app_bundle" \( -name '.DS_Store' -o -name '._*' \) -delete 2>/dev/null || true
cat > "$app_bundle/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>RiverLab</string>
<key>CFBundleIdentifier</key><string>local.riverlab.launcher</string>
<key>CFBundleName</key><string>River Lab</string>
<key>CFBundleDisplayName</key><string>River Lab</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleVersion</key><string>40</string>
<key>CFBundleShortVersionString</key><string>2.0.0</string>
<key>LSMinimumSystemVersion</key><string>13.5</string>
<key>CFBundleIconFile</key><string>RiverLab</string>
<key>NSLocalNetworkUsageDescription</key><string>在局域网里开牌桌，并找到同一局域网里别人开的牌桌。</string>
<key>NSHighResolutionCapable</key><true/>
<key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/></dict>
</dict></plist>
PLIST
/usr/bin/plutil -lint "$app_bundle/Contents/Info.plist"
/usr/bin/codesign --force --deep --sign - "$app_bundle"
/usr/bin/codesign --verify --deep --strict "$app_bundle"
echo "Built and signed: $app_bundle"
