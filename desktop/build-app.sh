#!/bin/zsh
# Build "Justinian's Chips.app" (查士丁尼的筹码): native window (WebKit) + bundled Node runtime + the game.
set -eu
cd "${0:A:h}/.."
app_bundle="$PWD/desktop/Justinian's Chips.app"
game="$app_bundle/Contents/Resources/game"
rm -rf "$game"
mkdir -p "$app_bundle/Contents/MacOS" "$game/server"
/usr/bin/swiftc -O -target "$(uname -m)-apple-macos13.5" desktop/Launcher.swift -o "$app_bundle/Contents/MacOS/RiverLab" -framework Cocoa -framework WebKit -module-cache-path /tmp/river-lab-swift-cache
node_executable=$(node -p "process.execPath")
cp "${node_executable:h:h}/LICENSE" "$app_bundle/Contents/Resources/NODE-LICENSE.txt" 2>/dev/null || true
if ! cmp -s "$node_executable" "$app_bundle/Contents/Resources/node"; then
  rm -f "$app_bundle/Contents/Resources/node" "$app_bundle/Contents/Resources/node.new"
  cp "$node_executable" "$app_bundle/Contents/Resources/node"
fi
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
if ! cmp -s desktop/bin/cloudflared "$app_bundle/Contents/Resources/cloudflared"; then
  rm -f "$app_bundle/Contents/Resources/cloudflared" "$app_bundle/Contents/Resources/cloudflared.new"
  cp desktop/bin/cloudflared "$app_bundle/Contents/Resources/cloudflared"
  chmod 755 "$app_bundle/Contents/Resources/cloudflared"
fi
cat > "$app_bundle/Contents/Resources/CLOUDFLARED-LICENSE.txt" <<'CFLIC'
This bundle includes cloudflared (https://github.com/cloudflare/cloudflared),
Copyright Cloudflare, Inc., licensed under the Apache License, Version 2.0:
https://www.apache.org/licenses/LICENSE-2.0
CFLIC
if [[ ! -f desktop/icon.png ]]; then /usr/bin/swift -module-cache-path /tmp/river-lab-swift-cache desktop/Icon.swift desktop/icon.png; fi
if [[ ! -s "$app_bundle/Contents/Resources/RiverLab.icns" || desktop/icon.png -nt "$app_bundle/Contents/Resources/RiverLab.icns" ]]; then
  mkdir -p desktop/RiverLab.iconset
  for n in 16 32 128 256 512; do
    /usr/bin/sips -z "$n" "$n" desktop/icon.png --out "desktop/RiverLab.iconset/icon_${n}x${n}.png" >/dev/null
    /usr/bin/sips -z "$((n*2))" "$((n*2))" desktop/icon.png --out "desktop/RiverLab.iconset/icon_${n}x${n}@2x.png" >/dev/null
  done
  /usr/bin/iconutil -c icns desktop/RiverLab.iconset -o "$app_bundle/Contents/Resources/RiverLab.icns"
fi
cp -R web "$game/web"
cp server/*.mjs "$game/server/"
cp worker.mjs local-server.mjs lan-server.mjs "$game/"
build_stamp=$(date +%s)
print -rn -- "$build_stamp" > "$game/build-id.txt"
print -rn -- "$build_stamp" > "$app_bundle/Contents/Resources/build-id.txt"
find "$app_bundle" \( -name '.DS_Store' -o -name '._*' \) -delete 2>/dev/null || true
cat > "$app_bundle/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>RiverLab</string>
<key>CFBundleIdentifier</key><string>local.riverlab.launcher</string>
<key>CFBundleName</key><string>Justinian's Chips</string>
<key>CFBundleDisplayName</key><string>Justinian's Chips</string>
<key>LSHasLocalizedDisplayName</key><true/>
<key>CFBundleDevelopmentRegion</key><string>en</string>
<key>CFBundleLocalizations</key><array><string>en</string><string>zh-Hans</string></array>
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
# Finder, Launchpad and Spotlight show the Chinese name on a Chinese system, the English one elsewhere.
mkdir -p "$app_bundle/Contents/Resources/en.lproj" "$app_bundle/Contents/Resources/zh-Hans.lproj"
print -r -- '"CFBundleName" = "Justinian'"'"'s Chips"; "CFBundleDisplayName" = "Justinian'"'"'s Chips";' > "$app_bundle/Contents/Resources/en.lproj/InfoPlist.strings"
print -r -- '"CFBundleName" = "查士丁尼的筹码"; "CFBundleDisplayName" = "查士丁尼的筹码";' > "$app_bundle/Contents/Resources/zh-Hans.lproj/InfoPlist.strings"
/usr/bin/codesign --force --deep --sign - "$app_bundle"
/usr/bin/codesign --verify --deep --strict "$app_bundle"
echo "Built and signed: $app_bundle"
