#!/bin/zsh
# Build the Sites bundle, signed Justinian's Chips.app, macOS drag-install DMG, and ZIP archive.
set -eu
cd "${0:A:h}/.."

version="2.0.0"
arch="$(uname -m)"
releases="$PWD/desktop/releases"
app_bundle="$PWD/desktop/Justinian's Chips.app"
dmg_path="$releases/River-Lab-v${version}-macOS-${arch}.dmg"
zip_path="$releases/River-Lab-v${version}-macOS-${arch}.zip"

node build.mjs
./desktop/build-app.sh

mkdir -p "$releases"
stage_dir="$(mktemp -d /tmp/river-lab-dmg.XXXXXX)"
trap 'rm -rf "$stage_dir"' EXIT

/usr/bin/ditto "$app_bundle" "$stage_dir/Justinian's Chips.app"
ln -s /Applications "$stage_dir/Applications"
cp "$PWD/desktop/使用说明.md" "$stage_dir/使用说明.md"

rm -f "$dmg_path" "$zip_path"
/usr/bin/ditto -c -k --sequesterRsrc --keepParent "$app_bundle" "$zip_path"
/usr/bin/hdiutil create -volname "查士丁尼的筹码" -srcfolder "$stage_dir" -ov -format UDZO "$dmg_path" >/dev/null

(
  cd "$releases"
  files=()
  [[ -f "River-Lab-v1.0.0-macOS-${arch}.zip" ]] && files+=("River-Lab-v1.0.0-macOS-${arch}.zip")
  [[ -f "River-Lab-v${version}-macOS-${arch}.dmg" ]] && files+=("River-Lab-v${version}-macOS-${arch}.dmg")
  files+=("River-Lab-v${version}-macOS-${arch}.zip")
  /usr/bin/shasum -a 256 "${files[@]}" > SHA256SUMS.txt
)

echo "Packaged:"
ls -lh "$dmg_path" "$zip_path"
cat "$releases/SHA256SUMS.txt"
