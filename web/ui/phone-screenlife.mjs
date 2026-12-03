import { normalizeContactName } from '../core/career.mjs';
import { esc, initials, money } from './format.mjs';
import { qrSvg } from './qr.mjs';
import { ensurePhoneAppStyles, instagramProfileMarkup, flightTrackerMarkup, flightPoint, forumThreadMarkup, authoredPhoneState } from './phone-apps.mjs';
import { isJumboEmojiText } from './phone-social-apps.mjs';
import { appIcon, contactAvatar, ensureContactAvatarStyles, hasPortrait, uiIcon } from './screenlife-icons.mjs';

// The stage is a sibling of the viewport. The phone can refresh its private app tree at any time.
const styles = `
#phoneOverlay.screenlife-stage-active {
  display:block !important; pointer-events:auto; z-index:125;
  font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;
}
#phoneOverlay.screenlife-stage-active #iosHardware {
  transform:translate(calc(-50vw + 50%),-50%) rotate(0); animation:none; cursor:default; pointer-events:none;
}
#phoneOverlay.screenlife-stage-active .ios-bezel {pointer-events:auto}
#phoneOverlay.screenlife-stage-active :is(#iosTopBanner,#iosPhotoViewer,#phonePeekTag,#phoneEdgeGlow,#iosFloatingCall,[data-call="pip"]) {display:none}
#phoneOverlay.screenlife-stage-active :is(.phone-backdrop,.hw-btn,#iosHomeBar,#iosStatusbar) {pointer-events:none}
#phoneOverlay.screenlife-stage-active:not(.sl-native-call) #iosViewport {visibility:hidden}
#phoneOverlay .sl-frame {
  position:absolute; inset:0; z-index:1; color:#f8f6f3;
  background:linear-gradient(90deg,#05070ccf 0%,#070a1142 33%,#070a111f 68%,#05070c99 100%);
  text-shadow:0 2px 14px #000e; animation:sl-fade .3s ease both;
}
#phoneOverlay .sl-caption {position:absolute; left:7vw; top:49%; width:min(21vw,260px); overflow-wrap:anywhere}
#phoneOverlay .sl-caption small {display:block; color:#c1b8a8; font-size:12px; letter-spacing:.085em}
#phoneOverlay .sl-caption strong {display:block; margin-top:8px; font-size:clamp(17px,2vw,29px); line-height:1.35; font-weight:550}
#phoneOverlay .sl-caption p {margin:10px 0 0; font-size:14px; color:#e2dcd2; line-height:1.6}
#phoneOverlay .sl-skip {position:absolute; right:max(22px,env(safe-area-inset-right)); top:max(54px,env(safe-area-inset-top)); z-index:4;
  border:1px solid #ffffff3a; background:#15171bd9; color:#f4f4f6; border-radius:24px; padding:8px 15px; font:500 13px/1.4 -apple-system,sans-serif; cursor:pointer}
#phoneOverlay .sl-skip:disabled {opacity:.45; cursor:default}
#phoneOverlay .sl-skip:focus-visible,#slStageLayer button:focus-visible {outline:3px solid #66b3ff; outline-offset:-3px}
#slStageLayer {position:absolute; inset:46px 0 25px; z-index:24; overflow:hidden; visibility:visible; background:#000;
  color:#f5f5f7; font:400 15px/1.45 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif; text-align:left; isolation:isolate}
#slStageLayer[hidden],#slStageLayer [hidden] {display:none!important}
#slStageLayer * {box-sizing:border-box}
#slStageLayer :is(h1,h2,h3,p,figure,ol,ul) {margin:0}
#slStageLayer button {font:inherit; color:inherit; cursor:pointer; letter-spacing:normal; text-transform:none}
#slStageLayer :is(.sl-page,.sl-thread,.sl-lock,.sl-call) {display:flex; flex-direction:column; height:100%; min-height:0}
#slStageLayer .sl-page {background:#f2f2f7; color:#171719; animation:sl-rise .33s ease}
#slStageLayer .sl-nav {margin:0; padding:12px 16px; font-weight:600; text-align:center; font-size:16px; border-bottom:1px solid #86868d42}
#slStageLayer .sl-content {padding:19px 16px; overflow:auto; min-height:0; flex:1; overflow-wrap:anywhere}
#slStageLayer .sl-actions {flex:none; max-height:44%; overflow:auto; padding:8px 12px}
#slStageLayer .sl-actions:empty {display:none}
#slStageLayer .sl-next,#slStageLayer .sl-choice {width:100%; border:none; border-radius:15px; padding:10px 13px; background:#0072dc; color:white; font-weight:600; font-size:14px; min-height:40px}
#slStageLayer .sl-choice {background:#18354f; color:#c4e6ff; text-align:left}
#slStageLayer .sl-choice + .sl-choice {margin-top:4px}
#slStageLayer .sl-prompt {margin:0 3px 6px; color:#b8b9c1; font-size:12px}
#slStageLayer .sl-lock {color:white; justify-content:space-between; padding:18px 8px 12px; background:radial-gradient(85% 65% at 28% 18%,rgba(72,96,130,.46),transparent 65%),radial-gradient(80% 70% at 82% 85%,rgba(145,96,56,.28),transparent 70%),linear-gradient(180deg,#0b1018,#07080c); background-size:cover; background-position:center}
#slStageLayer .sl-lock .lock-top {text-align:center; padding:4px 8px 0}
#slStageLayer .sl-lock .lock-date {font:600 16px/1.2 -apple-system,"SF Pro Text","PingFang SC",sans-serif; color:rgba(255,255,255,.88); margin-bottom:4px}
#slStageLayer .sl-lock-clock {text-align:center; padding:0; font:600 clamp(56px,10.5vh,76px)/.98 -apple-system,"SF Pro Display",sans-serif; letter-spacing:-1px; color:rgba(255,255,255,.94); text-shadow:0 4px 24px rgba(0,0,0,.35)}
#slStageLayer .sl-notifications {display:flex; flex-direction:column-reverse; gap:8px; padding:10px 4px; overflow:auto; margin-top:auto}
#slStageLayer .sl-notice {display:grid; grid-template-columns:36px 1fr auto; gap:2px 10px; padding:11px 12px; border-radius:20px; color:#fff; background:rgba(30,30,32,.76); border:1px solid rgba(255,255,255,.14); box-shadow:0 8px 24px rgba(0,0,0,.42); backdrop-filter:blur(16px) saturate(1.4); -webkit-backdrop-filter:blur(16px) saturate(1.4); text-align:left; animation:sl-drop .42s cubic-bezier(.2,1.28,.4,1)}
#slStageLayer .sl-notice b {font-size:13.5px; font-weight:600}
#slStageLayer .sl-notice p {grid-column:2/4; font-size:13px; line-height:1.38; color:rgba(255,255,255,.9)}
#slStageLayer .sl-notice small {font-size:11px; color:rgba(255,255,255,.6)}
#slStageLayer .sl-appicon {grid-row:1/3; width:36px; height:36px; border-radius:9px; flex:none; box-shadow:inset 0 1px 1px #ffffff40,0 2px 6px #0004}
#slStageLayer .sl-appicon svg {width:80%; height:80%; display:block}
#slStageLayer .sl-banner.sl-banner-exit {opacity:0; transform:translateY(-18px); transition:opacity .14s ease, transform .14s ease; pointer-events:none}
#slStageLayer .sl-lock-foot {display:flex; align-items:center; justify-content:space-between; gap:8px; padding:6px 12px 2px}
#slStageLayer .sl-lock-circle {width:44px; height:44px; border-radius:50%; display:grid; place-items:center; background:rgba(30,30,32,.68); backdrop-filter:blur(10px); color:#fff; pointer-events:none; flex:none}
#slStageLayer .sl-lock-circle .ch-symbol {width:18px; height:18px}
#slStageLayer .sl-unlock {border:0; background:rgba(255,255,255,.12); backdrop-filter:blur(10px); color:white; font-size:12.5px; font-weight:550; padding:10px 14px; border-radius:999px; animation:sl-glow 2s ease-in-out infinite alternate}
#slStageLayer .sl-thread {background:#000000; color:#f5f5f7}
#slStageLayer .sl-person {position:relative; min-height:45px; display:grid; place-items:center; align-content:center; text-align:center; border-bottom:1px solid #ffffff1a; background:#141416e0; backdrop-filter:saturate(180%) blur(20px); -webkit-backdrop-filter:saturate(180%) blur(20px); padding:6px 68px; line-height:1.2}
#slStageLayer .sl-nav-back,#slStageLayer .sl-nav-right {position:absolute; top:50%; transform:translateY(-50%); display:inline-flex; align-items:center; gap:2px; color:#0a84ff; font-size:13px; pointer-events:none}
#slStageLayer .sl-nav-back {left:7px}
#slStageLayer .sl-nav-back .ch-symbol {width:16px; height:21px; stroke-width:2.6}
#slStageLayer .sl-nav-right {right:12px}
#slStageLayer .sl-nav-right .ch-symbol {width:20px; height:20px}
#slStageLayer .sl-avatar {margin:0 auto 3px; display:grid; place-items:center; width:36px; height:36px; border-radius:50%; background:linear-gradient(#a3a8b4,#676d7b); font-size:18px; color:white}
#slStageLayer .sl-person b {display:block; max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:15px; font-weight:650; color:#f5f5f7; letter-spacing:-.02em}
#slStageLayer .sl-person small {display:block; margin-top:2px; color:#8e8e93; font-size:10px; font-weight:450}
#slStageLayer .sl-log {min-height:0; flex:1; display:flex; flex-direction:column; align-items:flex-start; gap:0; overflow:auto; padding:12px 10px 10px; background:#000000; overflow-wrap:anywhere; scrollbar-width:thin; scrollbar-color:#8e8e9355 transparent}
#slStageLayer .sl-service {display:none}
#slStageLayer .sl-recall {align-self:center; color:#8e8e93; font-size:11px; margin:7px 0 3px; text-align:center}
#slStageLayer .sl-time {align-self:center; color:#8e8e93; font-size:10px; margin:9px 0 3px; font-variant-numeric:tabular-nums}
#slStageLayer .sl-msg-row {flex:none; display:flex; align-items:flex-end; gap:8px; width:100%; margin-top:10px}
#slStageLayer .sl-msg-row.sl-same-sender {margin-top:2.5px}
#slStageLayer .sl-msg-row.sl-static .sl-bubble {animation:none}
#slStageLayer .sl-msg-row.sl-out {flex-direction:row-reverse; align-self:flex-end}
#slStageLayer .sl-bubble {--bubble:#262629; flex:none; position:relative; max-width:min(78%, 256px); color:#f5f5f7; padding:7px 12px; border-radius:17px; background:var(--bubble); font-size:14px; line-height:1.45; white-space:pre-wrap; transform-origin:0% 100%; animation:sl-bbl-in .28s cubic-bezier(.22,1.18,.36,1) both}
#slStageLayer .sl-bubble.sl-cluster-end::before {content:""; position:absolute; bottom:0; left:-4px; width:10px; height:12px; background:var(--bubble); clip-path:polygon(39% 0,100% 0,100% 100%,0 100%,28% 77%,40% 47%)}
#slStageLayer .sl-bubble.sl-static {animation:none}
#slStageLayer .sl-bubble.sl-out {--bubble:#0a84ff; color:#fff; background:linear-gradient(155deg,#2492ff,var(--bubble) 72%); box-shadow:inset 0 1px #ffffff20; transform-origin:100% 100%; animation:sl-bbl-out .30s cubic-bezier(.2,1.2,.36,1) both}
#slStageLayer .sl-bubble.sl-out.sl-cluster-end::before {left:auto; right:-4px; transform:scaleX(-1)}
#slStageLayer .sl-sms .sl-bubble.sl-out {--bubble:#30d158; background:linear-gradient(155deg,#3ce065,#28bd4c 72%)}
#slStageLayer .sl-delivered {align-self:flex-end; color:#8e8e93; font-size:10px; margin:2px 4px 2px}
#slStageLayer .sl-thread .sl-actions {background:#121214f2; border-top:1px solid #ffffff1a; padding:8px 10px 6px; display:grid; gap:6px}
#slStageLayer .sl-thread .sl-actions:empty {display:none}
#slStageLayer .sl-thread .sl-next {border:1px solid #ffffff14; border-radius:18px; padding:9px 13px; background:linear-gradient(#ffffff12,transparent 75%),#0a84ff; color:#fff; box-shadow:inset 0 1px #ffffff3d,0 2px 6px #0006; font-size:13px; font-weight:590; min-height:38px}
#slStageLayer .sl-thread .sl-choice {border-radius:13px; padding:9px 13px; text-align:left; background:#1c1e24f2; color:#f2f4f8; border:1px solid #0a84ff59; box-shadow:inset 0 1px #ffffff0f,0 2px 6px #0005; font-size:13px; font-weight:590; min-height:38px; transition:background .14s ease,border-color .14s ease}
#slStageLayer .sl-thread .sl-choice:hover {background:#0a84ff33; border-color:#409cff99}
#slStageLayer .sl-thread .sl-choice + .sl-choice {margin-top:0}
#slStageLayer .sl-thread .sl-prompt {color:#8e8e93}
#slStageLayer .sl-compose {margin:0; padding:6px 10px 8px; background:#121214f2; border-top:1px solid #ffffff1a; display:flex; align-items:center; gap:8px; color:#8e8e93}
#slStageLayer .sl-compose .ch-symbol {width:22px; height:22px}
#slStageLayer .sl-input {flex:1; min-width:0; padding:5px 12px; min-height:32px; background:#1c1c1e; color:#f5f5f7; border:1px solid #ffffff29; border-radius:18px; font-size:13.5px; max-height:92px; overflow:auto; overflow-wrap:anywhere}
#slStageLayer .sl-input:empty::before {content:attr(data-placeholder); color:#8e8e93}
#slStageLayer .sl-editing:empty::before {display:none}
#slStageLayer .sl-editing::after {content:""; display:inline-block; vertical-align:-2px; width:2px; height:1.1em; margin-left:1px; background:#0a84ff; animation:sl-caret .95s step-end infinite}
#slStageLayer .sl-compose .sl-send {display:none; place-items:center; width:27px; height:27px; border-radius:50%; background:#0a84ff; color:#fff; border:0; padding:0; flex:none; pointer-events:auto; cursor:pointer; transition:background .15s ease, opacity .15s ease}
#slStageLayer .sl-compose .sl-send.sl-hesitating {background:#3a3a3c; opacity:.78}
#slStageLayer .sl-compose .sl-send .ch-symbol {width:15px; height:15px}
#slStageLayer .sl-sms .sl-compose .sl-send:not(.sl-hesitating) {background:#30d158}
#slStageLayer .sl-compose:has(.sl-editing) .sl-mic {display:none}
#slStageLayer .sl-compose:has(.sl-editing) .sl-send {display:grid}
#slStageLayer .sl-typing {display:inline-flex; align-items:center; gap:4.5px; margin-inline-start:4px; margin-top:9px; padding:9px 13px; border-radius:17px; background:#262629; transform-origin:0% 100%; animation:sl-typing-in .24s cubic-bezier(.22,1.2,.36,1) both, sl-typing-breathe 2.2s ease-in-out .24s infinite}
#slStageLayer .sl-typing::before {content:""; position:absolute; bottom:0; left:-4px; width:10px; height:12px; background:#262629; clip-path:polygon(39% 0,100% 0,100% 100%,0 100%,28% 77%,40% 47%)}
#slStageLayer .sl-typing.sl-typing-out {animation:sl-typing-out .12s ease-in forwards}
#slStageLayer .sl-typing i {width:5.5px; height:5.5px; border-radius:50%; background:#98989f; animation:sl-dot 1.32s cubic-bezier(.45,.05,.55,.95) infinite}
#slStageLayer .sl-typing i:nth-child(2) {animation-delay:.18s}
#slStageLayer .sl-typing i:nth-child(3) {animation-delay:.36s}
#slStageLayer .sl-banner {position:absolute; z-index:5; top:3px; left:6px; right:6px; border:1px solid #ffffff36; box-shadow:0 5px 24px #0007}
#slStageLayer:has(.sl-thread) .sl-banner,#slStageLayer .sl-thread .sl-banner {background:#1c202bf5; color:#f5f6fa; border:1px solid #ffffff2b; box-shadow:0 10px 28px #0000004d}
#slStageLayer:has(.sl-thread) .sl-banner em,#slStageLayer .sl-thread .sl-banner em {color:#7cc4ff; font-weight:600}
#slStageLayer .sl-banner em {grid-column:2/4; font-style:normal; font-size:12px; color:#9bd5ff; margin-top:5px}
#slStageLayer .sl-enclosure {padding:0; overflow:hidden; width:min(80%,220px); color:#fff}
#slStageLayer .sl-enclosure::before {display:none}
#slStageLayer .sl-enclosure img {display:block; width:100%; max-height:170px; object-fit:cover}
#slStageLayer .sl-rich {padding:12px 14px; display:grid; gap:2px; background:#233344}
#slStageLayer .sl-rich small {font-size:10px; opacity:.78}
#slStageLayer .sl-rich b {font-size:16px}
#slStageLayer .sl-rich span {font-size:13px}
#slStageLayer .sl-rich.transfer {background:linear-gradient(155deg,#111e32,#0b1320); color:#f5f5f7; border:1px solid #4c9aff47}
#slStageLayer .sl-rich.transfer small {color:#66b3ff; opacity:1; font-weight:650}
#slStageLayer .sl-rich.transfer b {color:#32d74b}
#slStageLayer .sl-rich.transfer span {color:#94a3b8}
#slStageLayer .sl-rich.map_route {border-top:4px solid #67b98a; background:#254638}
#slStageLayer .sl-rich.wallet_pass {background:#134561}
#slStageLayer .sl-rich.video_clip {background:#392547}
#slStageLayer .sl-pay {background:#f5f6f8; color:#14181f}
#slStageLayer .sl-pay .sl-nav {color:#005eb8; background:#fff; border-bottom-color:#dde4ee}
#slStageLayer .sl-pay-card {margin:7px 0 18px; border-radius:16px; padding:16px; min-height:88px; background:linear-gradient(155deg,#005eb8,#117aca); box-shadow:0 6px 18px rgba(0,94,184,.2); display:flex; align-items:flex-end; font-weight:650; color:white}
#slStageLayer .sl-amount {display:block; margin:4px 0; font-size:36px; font-weight:700; letter-spacing:-.045em; color:#0f172a; font-variant-numeric:tabular-nums}
#slStageLayer .sl-check {margin:20px auto; width:54px; height:54px; display:grid; place-items:center; border:2px solid #005eb8; background:#eef5ff; border-radius:50%; color:#005eb8; font-size:30px; animation:sl-rise .32s ease-out}
#slStageLayer .sl-wallet {background:#131315; color:white}
#slStageLayer .sl-pass {background:#dfeef0; color:#153337; border-radius:14px; overflow:hidden}
#slStageLayer .sl-pass-head {padding:12px 15px; background:#17585e; color:#fff; display:flex; justify-content:space-between; align-items:center; gap:8px}
#slStageLayer .sl-pass-head small {font-size:10px; white-space:nowrap}
#slStageLayer .sl-airports,#slStageLayer .sl-pass-fields {padding:14px; display:flex; align-items:center; justify-content:space-between; gap:8px}
#slStageLayer .sl-airports b {display:block; font-size:28px; letter-spacing:-.04em}
#slStageLayer .sl-airports > div:last-child {text-align:right}
#slStageLayer .sl-airports small,#slStageLayer .sl-pass-fields small {display:block; font-size:11px; opacity:.8}
#slStageLayer .sl-pass-fields {border-top:1px dashed #709092; padding-block:10px}
#slStageLayer .sl-code {display:grid; place-items:center; padding:12px; background:white}
#slStageLayer .sl-code svg {max-width:100%}
#slStageLayer .sl-address {border-radius:13px; background:white; box-shadow:0 1px 4px #12172229; padding:10px 13px; margin:5px 0 12px; min-height:41px}
#slStageLayer .sl-suggestions,#slStageLayer .sl-results {list-style:none; padding:0}
#slStageLayer .sl-suggestions li,#slStageLayer .sl-results li {background:#fff; padding:12px; border-bottom:1px solid #d9d9df}
#slStageLayer .sl-results small {color:#52616b; display:block}
#slStageLayer .sl-results b {color:#1e50a6}
#slStageLayer .sl-results p {font-size:13px; margin-top:3px}
#slStageLayer .sl-results .sl-highlight {box-shadow:inset 3px 0 #0a84ff}
#slStageLayer .sl-notes {background:#fffdf5; color:#292824}
#slStageLayer .sl-notes .sl-nav {color:#7a5a00; border-color:#ffd60a; text-align:left}
#slStageLayer .sl-notes h2,#slStageLayer .sl-mail h2,#slStageLayer .sl-clock h2 {font-size:25px; line-height:1.2; margin-bottom:16px}
#slStageLayer .sl-note-row {padding:8px 0; border-bottom:1px solid #ebe6d8}
#slStageLayer .sl-note-row s {color:#79766d; text-decoration-color:#93742d; animation:sl-fade .35s ease}
#slStageLayer .sl-note-row:last-child {border:0}
#slStageLayer .sl-mail {background:#fff}
#slStageLayer .sl-mail .sl-nav {color:#006dcc; text-align:left}
#slStageLayer .sl-byline {color:#62636b; font-size:13px; padding-bottom:12px; margin-bottom:16px; border-bottom:1px solid #dedee1}
#slStageLayer .sl-mail p {margin:0 0 12px}
#slStageLayer .sl-mail img,#slStageLayer .sl-photo img {display:block; width:100%}
#slStageLayer .sl-discard {animation:sl-trash .35s ease-in both}
#slStageLayer .sl-clock,#slStageLayer .sl-photo,#slStageLayer .sl-clip {background:#050505; color:#f8f8fa}
#slStageLayer .sl-alarm {display:flex; align-items:center; justify-content:space-between; gap:8px; border-bottom:1px solid #38383b; padding:9px 0; color:#96969f}
#slStageLayer .sl-alarm.sl-on {color:white}
#slStageLayer .sl-alarm b {display:block; font-size:34px; line-height:1.1; font-weight:350; font-variant-numeric:tabular-nums}
#slStageLayer .sl-switch {flex:none; width:44px; height:26px; padding:3px; border-radius:24px; background:#444448; transition:background .25s}
#slStageLayer .sl-switch::after {content:""; display:block; width:20px; height:20px; border-radius:50%; background:#fff; transition:transform .25s}
#slStageLayer .sl-on .sl-switch {background:#319d52}
#slStageLayer .sl-on .sl-switch::after {transform:translateX(18px)}
#slStageLayer .sl-focus {margin-top:16px; padding:12px; background:#252334; border-radius:13px; color:#dbd9ff; animation:sl-rise .35s ease}
#slStageLayer .sl-focus {display:flex; align-items:center; justify-content:space-between; gap:8px}
#slStageLayer .sl-focus.sl-on .sl-switch {background:#7770e1}
#slStageLayer .sl-quiet-preview {margin:7px 1px; padding:8px 10px; background:#24242b; color:#d4d4dc; border-radius:10px; font-size:12px; transition:opacity .65s,transform .65s}
#slStageLayer .sl-focus.sl-on ~ .sl-quiet-preview {opacity:0; transform:translateY(-6px)}
#slStageLayer .sl-photo .sl-content {display:flex; flex-direction:column; justify-content:flex-start; gap:10px}
#slStageLayer .sl-photo-frame {position:relative; overflow:hidden; border-radius:6px; flex:none; max-height:220px}
#slStageLayer .sl-photo-frame img {transform-origin:var(--x) var(--y); transition:transform 1.05s ease; max-height:220px; object-fit:cover}
#slStageLayer .sl-zoom img {transform:scale(1.65)}
#slStageLayer .sl-zoom::after {content:""; position:absolute; left:var(--x); top:var(--y); width:38px; height:38px; border:1px solid #ffe5aa; box-shadow:0 0 0 2px #24201a66; border-radius:100%; transform:translate(-50%,-50%); animation:sl-fade .7s ease}
#slStageLayer .sl-callout {padding-left:10px; border-left:2px solid #ffd77c; color:#f3e7cc; font-size:13px}
#slStageLayer .sl-call {position:relative; justify-content:flex-end; background:#333c45; color:white}
#slStageLayer .sl-camera {position:relative; overflow:hidden; background:radial-gradient(ellipse at 40% 21%,#a09685,#45464e 58%,#1a232b); display:grid; place-items:center; color:white}
#slStageLayer .sl-camera canvas {position:absolute; inset:0; width:100%; height:100%; object-fit:cover}
#slStageLayer .sl-call > .sl-camera {position:absolute; inset:0}
#slStageLayer .sl-call-copy {z-index:1; position:relative; padding:48px 16px 10px; background:linear-gradient(transparent,#16171cee); text-shadow:0 1px 4px #000}
#slStageLayer .sl-call .sl-actions {z-index:1; background:#16171cee}
#slStageLayer .sl-call .sl-next {background:#228842}
#slStageLayer .sl-camera-initial {font-size:26px; font-weight:550}
#slStageLayer .sl-pip {position:absolute; z-index:3; top:6px; right:5px; width:32%; height:24%; min-height:64px; max-height:132px; border-radius:13px; background:#333; box-shadow:0 2px 12px #0009; overflow:hidden}
#slStageLayer .sl-pip .sl-camera {width:100%; height:100%}
#slStageLayer .sl-pip figcaption {position:absolute; bottom:0; left:0; right:0; padding:10px 5px 4px; background:linear-gradient(transparent,#000b); color:white; font-size:10px; line-height:1.25}
#slStageLayer .sl-pip figcaption b {display:block}
#slStageLayer .sl-thread:has(.sl-pip) .sl-person {padding-right:30%}
#slStageLayer .sl-thread:has(.sl-pip) .sl-log {padding-top:clamp(28px,8vh,58px)}
#slStageLayer {transition:filter .65s ease}
#slStageLayer.sl-focus-enabled {filter:brightness(.76) saturate(.65)}
#slStageLayer .sl-cursor {position:absolute;left:50%;top:82%;width:28px;height:28px;z-index:60;pointer-events:none;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.36) 0%,rgba(255,255,255,.14) 72%);border:1.5px solid rgba(255,255,255,.78);box-shadow:0 2px 12px rgba(0,0,0,.42);backdrop-filter:blur(2px);transform:translate(-50%,-50%);transition:left 360ms cubic-bezier(.22,1,.36,1),top 360ms cubic-bezier(.22,1,.36,1),transform 100ms ease,opacity 160ms ease}
#slStageLayer .sl-cursor.sl-cursor-hidden {opacity:0!important}
#slStageLayer .sl-cursor.sl-press {transform:translate(-50%,-50%) scale(.80)}
#slStageLayer .sl-cursor.sl-jitter {animation:sl-tremor .22s ease-in-out infinite alternate}
#slStageLayer .sl-cursor-ring {position:absolute;left:50%;top:50%;width:44px;height:44px;border:1px solid #fffc;border-radius:50%;opacity:0;transform:translate(-50%,-50%);pointer-events:none}
#slStageLayer .sl-send {border:0;border-radius:50%;background:#0a84ff;color:white;width:29px;height:29px;flex:none;padding:0;font-size:23px}
#slStageLayer .sl-error {color:#ff453a}
#slStageLayer .sl-failed {animation:sl-shake .4s ease}
#slStageLayer .sl-wave {grid-column:2/4;color:#85d9ff;font-size:16px;letter-spacing:1px;animation:sl-wave 1s ease-in-out infinite alternate}
#slStageLayer .sl-focus small {display:block;font-size:11px;color:#b4adca}
#slStageLayer .sl-instagram {background:#000;color:#fff}
#slStageLayer .sl-instagram .sl-content {padding:12px}
#slStageLayer .sl-instagram .sl-nav {font-size:13px}
#slStageLayer .sl-like-pop {position:absolute;inset:0;display:grid;place-items:center;font-size:50px;color:#ff3040;text-shadow:0 3px 12px #0007;animation:sl-heart .3s ease-out}
#slStageLayer .sl-like-count {display:flex;gap:8px;align-items:center;margin:10px 0;font-size:13px}
#slStageLayer .sl-like-count button {padding:0;border:0;background:none;color:#b4b4b8;font-size:25px}
#slStageLayer .sl-like-count .sl-liked {color:#ff3040}
#slStageLayer .sl-dead-dm {display:grid;justify-items:center;align-content:center;gap:10px;min-height:190px;color:#aaa;text-align:center}
#slStageLayer .sl-dead-dm>span {font-size:45px}
#slStageLayer .sl-dead-dm small {font-size:11px}
#slStageLayer .sl-hesitate-call {background:linear-gradient(#18201e,#0a0c0b);color:white;text-align:center}
#slStageLayer .sl-hesitate-call .sl-avatar {width:64px;height:64px;font-size:30px;margin:2px auto 10px}
#slStageLayer .sl-hesitate-call h2 {font-size:26px}
#slStageLayer .sl-hesitate-call p {color:#a9b6ac;font-size:12px}
#slStageLayer .sl-self-preview {width:94px;height:130px;margin:18px auto!important;border-radius:15px;overflow:hidden;border:1px solid #fff3}
#slStageLayer .sl-self-preview .sl-camera {width:100%;height:100%}
#slStageLayer .sl-call-green {width:100%;border:0;border-radius:28px;padding:14px 8px;background:#24ba59;color:white;font-weight:600}
#slStageLayer .sl-cancel {border-radius:24px;background:#343437;color:white}
#slStageLayer .sl-flight {background:#08111d;color:#ecfbff}
#slStageLayer .sl-flight .sl-content {padding:14px 10px}
#slStageLayer .sl-selfie {background:#060608;color:white}
#slStageLayer .sl-viewfinder {flex:1;min-height:0;position:relative;overflow:hidden;transition:transform .18s ease}
#slStageLayer .sl-viewfinder>.sl-camera {position:absolute;inset:0}
#slStageLayer .sl-flipping {transform:rotateY(90deg)}
#slStageLayer .sl-rear-photo {width:100%;height:100%;object-fit:cover;animation:sl-cloud-drift 8s ease-in-out infinite alternate}
#slStageLayer .sl-focus-square {position:absolute;left:43%;top:40%;width:48px;height:48px;border:1.5px solid #ffdc37}
#slStageLayer .sl-camera-controls {display:flex;align-items:center;justify-content:space-around;gap:8px;padding:13px 10px}
#slStageLayer .sl-flip {border:0;border-radius:20px;background:#242428;font-size:12px;padding:9px}
#slStageLayer .sl-shutter {width:54px;height:54px;flex:none;border-radius:50%;background:white;border:3px solid #080809;outline:2px solid white}
#slStageLayer .sl-camera-controls>span {font-size:12px;color:#ffda44}
#slStageLayer .sl-shutter-flash {position:absolute;inset:0;background:white;z-index:3}
#slStageLayer .sl-compose-nav {display:flex;justify-content:space-between;align-items:center;gap:4px;padding:12px 10px;font-size:13px}
#slStageLayer .sl-compose-nav button {padding:0;background:none;border:0;color:#53a5ff}
#slStageLayer .sl-post-photo {width:100%;max-height:230px;object-fit:cover}
#slStageLayer .sl-filters {display:flex;justify-content:space-around;padding:13px 0;font-size:12px;color:#ccc}
#slStageLayer .sl-filters span {padding:5px 12px;border-radius:7px;background:#27272b}
#slStageLayer .sl-filters span:first-child {color:#ffda7c;border:1px solid #ffda7c}
#slStageLayer .sl-discard-sheet {border-radius:19px 19px 0 0;background:#2a2a2edb;backdrop-filter:blur(20px);text-align:center;box-shadow:0 -10px 45px #0008;animation:sl-rise .3s ease}
#slStageLayer .sl-discard-sheet p {font-size:12px;color:#b8b8c2;margin:4px 0 12px}
#slStageLayer .sl-destructive {background:#3a3033;color:#ff625c;font-size:13px}
#slStageLayer .sl-reeftok {background:#000;color:white}
#slStageLayer .sl-reel-viewport {position:relative;flex:1;min-height:0;overflow:hidden}
#slStageLayer .sl-reel-track {height:100%;transition:transform .48s cubic-bezier(.22,1,.36,1)}
#slStageLayer .sl-reel {height:100%;position:relative;overflow:hidden;background:#17212d}
#slStageLayer .sl-reel>img {width:100%;height:100%;object-fit:cover;animation:sl-cloud-drift 7s ease-in-out infinite alternate}
#slStageLayer .sl-reel::after {content:"";position:absolute;inset:0;background:linear-gradient(transparent 25%,#000b);pointer-events:none}
#slStageLayer .sl-reel-rail {position:absolute;z-index:2;right:12px;bottom:34%;display:grid;gap:22px;text-align:center;font-size:28px;text-shadow:0 2px 7px #000}
#slStageLayer .sl-reel-rail small {display:block;font-size:10px}
#slStageLayer .sl-reel-copy {position:absolute;z-index:2;bottom:12px;left:12px;right:34px;font-size:13px;text-shadow:0 1px 5px #000}
#slStageLayer .sl-reel-copy p {margin:8px 0}
#slStageLayer .sl-pass-flight {background:linear-gradient(135deg,#174b3c,#09291f);color:#f5e4ae}
#slStageLayer .sl-pass-flight .sl-pass-head {background:#006747;border-bottom:2px solid #cba967}
#slStageLayer .sl-pass-event {background:linear-gradient(135deg,#29251c,#100f0e);color:#e2c782}
#slStageLayer .sl-pass-event .sl-pass-head {background:#171612;color:#e9cf8a;border-bottom:1px solid #b59653}
#slStageLayer .sl-pass-hcl {background:repeating-linear-gradient(90deg,transparent 0 22px,#fff1 23px 24px),linear-gradient(#a51e32,#3e0b1a);color:#fff3db}
#slStageLayer .sl-pass-hcl .sl-pass-head {background:#6e1022}
#slStageLayer .sl-pass-vip {background:linear-gradient(145deg,#242126,#080809);color:#f2dbc0;border:1px solid #92303e}
#slStageLayer .sl-pass-vip .sl-pass-head {background:#240e16;border-bottom:2px solid #9f253a;color:#f3bbba}
#slStageLayer .sl-pass-vip .sl-airports b,#slStageLayer .sl-pass-event .sl-airports b,#slStageLayer .sl-pass-hcl .sl-airports b {font-size:19px}
#slStageLayer .sl-code {gap:8px;color:#282420}
#slStageLayer .sl-pass-holder {font-size:11px;letter-spacing:2px}
/* 高光标注 + 按下去 for the player's own pages (Chapter-1 custom views carry their own rules). */
#slStageLayer:not(:has(> .ch1)) [data-screenlife-next].sl-hotspot-active:not(:disabled):not(.sl-is-pressed) {
  box-shadow:inset 0 1px 0 #ffffff66,inset 0 0 0 1px #fff0c4b3,0 0 0 2px #ffc65c,0 0 12px 1px #ffb24a8c,0 0 0 4px #7fe3ff2e;
  animation:sl-cue-breathe 1.9s ease-in-out infinite;
}
#slStageLayer:not(:has(> .ch1)) .sl-unlock[data-screenlife-next].sl-hotspot-active {border-radius:22px; padding:9px 16px; margin:0 auto 12px}
#slStageLayer:not(:has(> .ch1)) .sl-switch[data-screenlife-next].sl-hotspot-active,#slStageLayer:not(:has(> .ch1)) .sl-send[data-screenlife-next].sl-hotspot-active {border-radius:24px}
#slStageLayer:not(:has(> .ch1)) .sl-choice[data-screenlife-choice]:not(.sl-is-pressed) {box-shadow:inset 0 0 0 1px #9fe2ffd9,0 0 0 1px #6fd0ff40,0 0 10px #6fd0ff40; animation:none}
#slStageLayer:not(:has(> .ch1)) :is([data-screenlife-next],[data-screenlife-choice]).sl-hotspot-active:not(:focus-visible) {outline-color:transparent}
#slStageLayer button {transition:transform .14s cubic-bezier(.34,1.4,.64,1),box-shadow .14s ease,filter .14s ease}
#slStageLayer .sl-is-pressed {transform:translateY(2.5px) scale(.935)!important; filter:brightness(.9) saturate(1.06); animation:none!important;
  box-shadow:inset 0 2px 5px rgba(0,0,0,.38),inset 0 0 0 1px #0000002e,0 0 0 2px #fff4d6e6,0 0 0 5px #ffb24a8c!important;
  transition:transform 55ms cubic-bezier(.3,.7,.4,1),box-shadow 55ms ease-out,filter 55ms ease-out!important}
#slStageLayer .sl-is-released {transition:transform 25ms cubic-bezier(.34,1.56,.64,1),box-shadow .16s ease,filter .16s ease!important}
#phoneOverlay.screenlife-stage-active #iosViewport :is([data-screenlife-next],[data-screenlife-choice]).sl-hotspot-active {box-shadow:0 0 0 2px #ffc65c,0 0 14px 2px #ffb24a8c; animation:sl-cue-breathe 1.9s ease-in-out infinite}
@keyframes sl-cue-breathe {
  0%,100% {box-shadow:inset 0 1px 0 #ffffff66,inset 0 0 0 1px #fff0c4b3,0 0 0 2px #ffc65c,0 0 9px 0 #ffb24a8c,0 0 0 4px #7fe3ff2e}
  50% {box-shadow:inset 0 1px 0 #ffffff99,inset 0 0 0 1px #fff0c4b3,0 0 0 2.5px #ffc65c,0 0 18px 3px #ffb24a8c,0 0 0 7px transparent}
}
@keyframes sl-tremor {0%{transform:translate(calc(-50% - 1.5px),calc(-50% + .5px))}100%{transform:translate(calc(-50% + 1px),calc(-50% - 1.5px))}}
@keyframes sl-shake {20%,60%{transform:translateX(-4px)}40%,80%{transform:translateX(4px)}}
@keyframes sl-heart {from{opacity:0;transform:scale(.45)}75%{transform:scale(1.16)}to{opacity:1;transform:scale(1)}}
@keyframes sl-wave {to{opacity:.5;letter-spacing:1.7px}}
@keyframes sl-cloud-drift {from{transform:scale(1.04) translateX(-.5%)}to{transform:scale(1.04) translateX(.5%)}}
@keyframes sl-fade {from{opacity:0}to{opacity:1}}
@keyframes sl-rise {from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:none}}
@keyframes sl-bbl-in {0%{opacity:0;transform:translate3d(-4px,9px,0) scale(.86)}68%{opacity:1;transform:translate3d(0,-1px,0) scale(1.015)}100%{opacity:1;transform:translate3d(0,0,0) scale(1)}}
@keyframes sl-bbl-out {0%{opacity:0;transform:translate3d(4px,16px,0) scale(.84)}66%{opacity:1;transform:translate3d(0,-1.5px,0) scale(1.018)}100%{opacity:1;transform:translate3d(0,0,0) scale(1)}}
@keyframes sl-typing-in {0%{opacity:0;transform:translate3d(-3px,6px,0) scale(.76)}70%{opacity:1;transform:translate3d(0,-.5px,0) scale(1.03)}100%{opacity:1;transform:translate3d(0,0,0) scale(1)}}
@keyframes sl-typing-breathe {0%,100%{transform:scale(1)}50%{transform:scale(1.018)}}
@keyframes sl-typing-out {to{opacity:0;transform:scale(.88)}}
@keyframes sl-drop {0%{opacity:0;transform:translateY(-36px)}70%{transform:translateY(2px)}100%{opacity:1;transform:none}}
@keyframes sl-glow {to{opacity:.65}}
@keyframes sl-dot {0%,66%,100%{opacity:.38;transform:translateY(0) scale(.84)}30%{opacity:.96;transform:translateY(-1.8px) scale(1.12)}}
@keyframes sl-caret {50%{opacity:0}}
@keyframes sl-trash {to{opacity:0;transform:translateX(-90%) rotate(-5deg)}}
@media(max-width:760px) {
  #phoneOverlay .sl-caption {left:14px; right:155px; top:max(12px,env(safe-area-inset-top)); width:auto}
  #phoneOverlay .sl-caption strong {margin:0; font-size:14px}
  #phoneOverlay .sl-caption small {font-size:10px}
  #phoneOverlay .sl-caption p {display:none}
  #phoneOverlay .sl-skip {right:10px; top:max(10px,env(safe-area-inset-top))}
  #phoneOverlay.screenlife-stage-active #iosHardware {top:calc(50% + 24px); height:min(718px,calc(100% - 60px))}
}
@media(prefers-reduced-motion:reduce) {
  #phoneOverlay.screenlife-stage-active *,#phoneOverlay.screenlife-stage-active *::after {animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important}
}
`;

const STOPPED = Symbol('Screenlife stopped');
const aliases = {
  unlock_to_thread: 'open_thread', incoming_msg: 'incoming', player_choice: 'choice',
  top_banner_interrupt: 'banner_interrupt', incoming_facetime: 'facetime_call', wallet_pass_pop: 'wallet_pass',
};

function element(tag, className, parent, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  parent?.appendChild(node);
  return node;
}

function ensureStyles() {
  ensurePhoneAppStyles();
  ensureContactAvatarStyles();
  if (!document.getElementById('screenlifeStyles')) {
    element('style', '', document.head, styles).id = 'screenlifeStyles';
  }
}

function renderSlAvatar(who, extra = '') {
  if (hasPortrait(who)) return contactAvatar(who, extra);
  const cls = ('ch-msg-avatar' + (extra ? ' ' + extra : '')).trim();
  return `<span class="${cls}" data-who="${esc(who)}" aria-hidden="true">${esc(initials(who).text)}</span>`;
}

const CARRIER_SMS_CONTACTS = new Set([
  '老妈', '妈', '老陈头', '老爸', '老 Ray', '周叔', '烧腊陈叔', '房东吴太', '吴太 (南湾房东)',
  'Clara Vance', 'Prof. Hal', 'Kurt', 'Evelyn', '当铺 Sal', 'Vince', 'Eli',
  'Marty', 'Archipelago Clearing', 'Mr. Bell', '山谷大道老街坊短信群 (14人)',
]);
const CARRIER_SMS_PATTERN = /^(?:\+(?:1|34|63|855|86)|\(?[2-9]\d{2}\)?[\s.-]?\d{3}[\s.-]?\d{4}|\d{3,6}$|Chase|USCIS|FedEx|银行|系统|未知号码|陌生号码)/i;

export function isCarrierSmsContact(who = '') {
  const raw = String(who || '').trim();
  if (!raw) return false;
  const norm = normalizeContactName(raw);
  return CARRIER_SMS_CONTACTS.has(raw)
    || CARRIER_SMS_CONTACTS.has(norm)
    || CARRIER_SMS_PATTERN.test(raw)
    || CARRIER_SMS_PATTERN.test(norm);
}

export function getPlaybackSpeedScale(opts = {}) {
  if (Number.isFinite(opts?.speedScale) && opts.speedScale > 0) return opts.speedScale;
  const globalScale = globalThis.window?.__riverLabPhoneSpeedScale ?? globalThis.__riverLabPhoneSpeedScale;
  if (Number.isFinite(globalScale) && globalScale > 0) return globalScale;
  const raw = opts?.speed
    ?? globalThis.window?.__riverLab?.controller?.session?.settings?.speed
    ?? globalThis.__riverLab?.controller?.session?.settings?.speed
    ?? 'normal';
  if (raw === 'turbo') return 0.18;
  if (raw === 'fast') return 0.5;
  return 1;
}

const TYPING_PROFILES = {
  Danny: { base: 620, perChar: 62, readBase: 760, readPerChar: 38, burstFactor: 0.84, min: 680, max: 2350 },
  '阿杰': { base: 650, perChar: 64, readBase: 810, readPerChar: 40, burstFactor: 0.85, min: 720, max: 2450 },
  Justin: { base: 630, perChar: 60, readBase: 780, readPerChar: 38, burstFactor: 0.84, min: 680, max: 2300 },
  Jason: { base: 690, perChar: 66, readBase: 850, readPerChar: 41, burstFactor: 0.85, min: 750, max: 2500 },
  Oliver: { base: 720, perChar: 68, readBase: 880, readPerChar: 42, burstFactor: 0.86, min: 780, max: 2580 },
  'Mark Lin': { base: 760, perChar: 70, readBase: 920, readPerChar: 43, burstFactor: 0.87, min: 820, max: 2650 },
  'Mark Miller': { base: 760, perChar: 70, readBase: 920, readPerChar: 43, burstFactor: 0.87, min: 820, max: 2650 },
  Gemini: { base: 660, perChar: 36, readBase: 720, readPerChar: 22, burstFactor: 0.78, min: 700, max: 1920 },
  GPT: { base: 700, perChar: 38, readBase: 760, readPerChar: 24, burstFactor: 0.78, min: 740, max: 1980 },
  'Gemini × GPT · 复盘终端': { base: 680, perChar: 37, readBase: 740, readPerChar: 23, burstFactor: 0.78, min: 720, max: 1950 },
  Zoey: { base: 830, perChar: 74, readBase: 980, readPerChar: 46, burstFactor: 0.88, min: 880, max: 2820 },
  Victor: { base: 900, perChar: 78, readBase: 1080, readPerChar: 48, burstFactor: 0.89, min: 960, max: 2980 },
  Sora: { base: 940, perChar: 80, readBase: 1120, readPerChar: 50, burstFactor: 0.89, min: 1000, max: 3080 },
  '老臧': { base: 980, perChar: 82, readBase: 1160, readPerChar: 51, burstFactor: 0.90, min: 1040, max: 3150 },
  '老 Ray': { base: 1020, perChar: 84, readBase: 1200, readPerChar: 52, burstFactor: 0.90, min: 1080, max: 3250 },
  '周叔': { base: 1080, perChar: 88, readBase: 1240, readPerChar: 54, burstFactor: 0.91, min: 1140, max: 3360 },
  '烧腊陈叔': { base: 1080, perChar: 88, readBase: 1240, readPerChar: 54, burstFactor: 0.91, min: 1140, max: 3360 },
  '南湾房东吴太': { base: 1090, perChar: 89, readBase: 1260, readPerChar: 55, burstFactor: 0.91, min: 1150, max: 3400 },
  '房东吴太': { base: 1090, perChar: 89, readBase: 1260, readPerChar: 55, burstFactor: 0.91, min: 1150, max: 3400 },
  Evelyn: { base: 1090, perChar: 89, readBase: 1260, readPerChar: 55, burstFactor: 0.91, min: 1150, max: 3400 },
  '老妈': { base: 1220, perChar: 96, readBase: 1380, readPerChar: 58, burstFactor: 0.92, min: 1300, max: 3650 },
  '妈': { base: 1220, perChar: 96, readBase: 1380, readPerChar: 58, burstFactor: 0.92, min: 1300, max: 3650 },
  '老陈头': { base: 1240, perChar: 98, readBase: 1420, readPerChar: 60, burstFactor: 0.92, min: 1320, max: 3700 },
  '老爸': { base: 1240, perChar: 98, readBase: 1420, readPerChar: 60, burstFactor: 0.92, min: 1320, max: 3700 },
  default: { base: 790, perChar: 70, readBase: 940, readPerChar: 44, burstFactor: 0.87, min: 840, max: 2720 },
};

function profileFor(persona = 'default') {
  const key = normalizeContactName(persona || 'default');
  return TYPING_PROFILES[key] || TYPING_PROFILES[persona] || TYPING_PROFILES.default;
}

function deterministicUnit(seedStr, salt = 0) {
  let h = (2166136261 ^ salt) >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return (h % 1000) / 1000;
}

// Triangular human jitter skewed gently toward slight hesitation (-0.85..+1.15 -> ~ -170..+230ms)
function humanSkewJitter(seedStr, spanMs, opts = {}, salt = 0) {
  if (opts?.deterministic) {
    const u1 = deterministicUnit(seedStr, salt + 17);
    const u2 = deterministicUnit(seedStr, salt + 53);
    return Math.round((u1 + u2 - 0.88) * spanMs * 0.52);
  }
  return Math.round((Math.random() + Math.random() - 0.88) * spanMs * 0.52);
}

export function computeTypingMs(text = '', persona = 'default', opts = {}) {
  const s = String(text || '');
  const prof = profileFor(persona);
  const chars = Array.from(s);
  const charCount = chars.length;
  const breaths = Math.min(4, (s.match(/[，。！？,.!?—\n]+|…+/g) || []).length);
  const hesitationAdd = /…+|——/.test(s) ? 260 : 0;
  const keyboardShiftAdd = /[$%0-9*#]/.test(s) ? 140 : 0;
  const effectiveChars = charCount <= 18 ? charCount : 18 + (charCount - 18) * 0.72;
  const burstIdx = Math.max(0, Math.floor(Number(opts?.burstIndex) || 0));
  const startupScale = burstIdx === 0 ? 1 : burstIdx === 1 ? prof.burstFactor * 0.88 : prof.burstFactor * 0.76;
  const shortQuick = charCount > 0 && charCount <= 3 ? 0.84 : 1;
  const rawJitter = humanSkewJitter(`${persona}|${s}`, burstIdx > 0 ? 190 : 260, opts, burstIdx * 31);
  const raw = (prof.base * startupScale + effectiveChars * prof.perChar + breaths * 95 + hesitationAdd + keyboardShiftAdd) * shortQuick + rawJitter;
  const scaled = Number.isFinite(opts?.scale) ? raw * opts.scale : raw;
  const lo = burstIdx > 0 ? Math.round(prof.min * 0.78) : prof.min;
  const hi = Number.isFinite(opts?.maxMs) ? Math.min(prof.max, opts.maxMs) : prof.max;
  let result = Math.round(Math.max(lo, Math.min(hi, scaled)));
  if (opts?.speed || opts?.respectPlaybackSpeed || Number.isFinite(opts?.speedScale) || Number.isFinite(globalThis.__riverLabPhoneSpeedScale)) {
    const sp = getPlaybackSpeedScale(opts);
    if (sp < 0.99) {
      const turboFloor = sp <= 0.3 ? Math.min(160, lo) : Math.round(lo * sp);
      result = Math.round(Math.max(turboFloor, Math.min(sp <= 0.3 ? 420 : hi, result * sp)));
    }
  }
  return result;
}

export function computeReadPauseMs(prevText = '', who = 'default', opts = {}) {
  const sp = (opts?.speed || opts?.respectPlaybackSpeed || Number.isFinite(opts?.speedScale) || Number.isFinite(globalThis.__riverLabPhoneSpeedScale))
    ? getPlaybackSpeedScale(opts)
    : 1;
  if (opts?.silent) {
    const baseSilent = opts?.deterministic ? 1120 : Math.round(1040 + Math.random() * 240);
    return sp < 0.99 ? Math.max(120, Math.round(baseSilent * Math.max(sp, 0.16))) : baseSilent;
  }
  if (opts?.away) {
    const u = opts?.deterministic ? deterministicUnit(`away|${who}|${prevText}`, 7) : Math.random();
    const awayMs = Math.round(16000 + u * 14000);
    return sp < 0.99 ? Math.max(240, Math.round(awayMs * sp)) : awayMs;
  }
  const s = String(prevText || '');
  const prof = profileFor(who);
  const charCount = Array.from(s).length;
  const readAdd = Math.min(1150, Math.round(Math.min(charCount, 16) * prof.readPerChar + Math.max(0, charCount - 16) * prof.readPerChar * 0.7));
  const questionAdd = /[？?]|(?:吗|呢|咋样|怎么|多少|哪儿|方便)$/.test(s.trim()) ? 220 : 0;
  const weightAdd = /借|押金|裁员|股票|作废|爆仓|强平|期权|周转|房租|2024|对不起/.test(s) ? 310 : 0;
  const cardInspectAdd = opts?.prevHadCard ? 920 : 0;
  const busyAdd = opts?.busy
    ? (opts?.deterministic ? 680 : Math.round(520 + Math.random() * 540))
    : 0;
  const jitter = humanSkewJitter(`read|${who}|${s}`, 300, opts, 11);
  let ms = prof.readBase + readAdd + questionAdd + weightAdd + cardInspectAdd + busyAdd + jitter;
  const lo = opts?.busy ? 980 : 720;
  const hi = Number.isFinite(opts?.capMs) ? opts.capMs : (opts?.busy ? 3400 : 3100);
  ms = Math.round(Math.max(lo, Math.min(hi, ms)));
  if (sp < 0.99) {
    ms = Math.round(Math.max(sp <= 0.3 ? 95 : 220, Math.min(sp <= 0.3 ? 260 : hi, ms * sp)));
  }
  return ms;
}

export function computeBurstGapMs(line = '', index = 0, who = 'default', opts = {}) {
  const s = String(line || '');
  const prof = profileFor(who);
  const charCount = Array.from(s).length;
  const endsHeavy = /[。！？…!?]$/.test(s.trim());
  const momentum = index >= 2 ? 0.88 : index === 1 ? 0.94 : 1;
  const personaBias = Math.round((prof.base - 650) * 0.28);
  const base = charCount <= 12
    ? 520 + charCount * 34
    : 928 + Math.min(360, (charCount - 12) * 26);
  const cardPause = opts?.prevHadCard ? 680 : 0;
  const jitter = humanSkewJitter(`gap|${who}|${s}|${index}`, 210, opts, index * 29);
  const raw = (base + (endsHeavy ? 160 : 0) + personaBias + cardPause) * momentum + jitter;
  const hi = Number.isFinite(opts?.capMs) ? opts.capMs : 1650;
  let ms = Math.round(Math.max(560, Math.min(hi, raw)));
  if (opts?.speed || opts?.respectPlaybackSpeed || Number.isFinite(opts?.speedScale) || Number.isFinite(globalThis.__riverLabPhoneSpeedScale)) {
    const sp = getPlaybackSpeedScale(opts);
    if (sp < 0.99) {
      ms = Math.round(Math.max(sp <= 0.3 ? 85 : 180, Math.min(sp <= 0.3 ? 210 : hi, ms * sp)));
    }
  }
  return ms;
}

export function computeHumanKeyDelays(line = '', opts = {}) {
  const chars = Array.from(String(line || ''));
  if (!chars.length) return [];
  const baseCharMs = Number.isFinite(opts?.baseCharMs) && opts.baseCharMs > 0 ? opts.baseCharMs : 72;
  const isPunct = ch => /[，。！？、；：…,.!?;:·—~～()（）「」『』“”"'\-]/.test(ch);
  const isLatinOrNum = ch => /[A-Za-z0-9]/.test(ch);
  const isSpace = ch => /\s/.test(ch);
  const sp = (opts?.speed || opts?.respectPlaybackSpeed || Number.isFinite(opts?.speedScale))
    ? getPlaybackSpeedScale(opts)
    : 1;

  const delays = [];
  let phraseLeft = 0;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const prev = i > 0 ? chars[i - 1] : '';
    let mult = 1;
    if (isPunct(ch)) {
      mult = 1.58;
      phraseLeft = 0;
    } else if (isSpace(ch)) {
      mult = 1.24;
      phraseLeft = 0;
    } else if (i > 0 && isLatinOrNum(ch) !== isLatinOrNum(prev) && !isSpace(prev) && !isPunct(prev)) {
      // Keyboard layer shift between Hanzi & Latin/Digits
      mult = 1.48;
      phraseLeft = 2;
    } else if (phraseLeft <= 0) {
      // Start of a new 2-4 char Pinyin phrase cluster: candidate selection pause
      const uLen = opts?.deterministic ? deterministicUnit(`plen|${line}`, i * 13) : Math.random();
      phraseLeft = 2 + Math.floor(uLen * 3); // 2..4 chars
      mult = i === 0 ? 1.24 : 1.38;
    } else {
      // Rapid commit inside a Pinyin word/phrase
      mult = isLatinOrNum(ch) ? 0.78 : 0.62;
    }
    phraseLeft = Math.max(0, phraseLeft - 1);
    if (i === chars.length - 1 && chars.length > 2) mult *= 1.12;
    const uJit = opts?.deterministic ? deterministicUnit(`kjit|${line}`, i * 41) : Math.random();
    const jitterFactor = 0.86 + uJit * 0.28;
    let d = Math.round(Math.max(22, baseCharMs * mult * jitterFactor));
    if (sp < 0.99) d = Math.max(sp <= 0.3 ? 10 : 18, Math.round(d * sp));
    delays.push(d);
  }
  if (Number.isFinite(opts?.totalCapMs) && opts.totalCapMs > 0) {
    const sum = delays.reduce((a, b) => a + b, 0);
    if (sum > opts.totalCapMs) {
      const ratio = opts.totalCapMs / sum;
      for (let i = 0; i < delays.length; i++) {
        delays[i] = Math.max(10, Math.round(delays[i] * ratio));
      }
    }
  }
  return delays;
}

export function computeBackspaceDelays(len = 0, opts = {}) {
  const count = Math.max(0, Math.floor(Number(len) || 0));
  if (!count) return [];
  const baseMs = Number.isFinite(opts?.baseMs) && opts.baseMs > 0 ? opts.baseMs : 56;
  const sp = (opts?.speed || opts?.respectPlaybackSpeed || Number.isFinite(opts?.speedScale))
    ? getPlaybackSpeedScale(opts)
    : 1;
  const delays = [];
  for (let i = 0; i < count; i++) {
    // Authentic iOS Backspace acceleration: deliberate first 2 taps -> key-repeat glide
    let mult;
    if (i === 0) mult = 1.52;
    else if (i === 1) mult = 1.20;
    else if (i === 2) mult = 0.92;
    else mult = Math.max(0.56, 0.84 - (i - 2) * 0.065);
    if (count >= 5 && i === count - 1) mult *= 1.12;
    const u = opts?.deterministic ? deterministicUnit(`bs|${count}`, i * 23) : Math.random();
    let d = Math.round(Math.max(26, baseMs * mult * (0.92 + u * 0.16)));
    if (sp < 0.99) d = Math.max(sp <= 0.3 ? 9 : 16, Math.round(d * sp));
    delays.push(d);
  }
  if (Number.isFinite(opts?.totalCapMs) && opts.totalCapMs > 0) {
    const sum = delays.reduce((a, b) => a + b, 0);
    if (sum > opts.totalCapMs) {
      const ratio = opts.totalCapMs / sum;
      for (let i = 0; i < delays.length; i++) {
        delays[i] = Math.max(9, Math.round(delays[i] * ratio));
      }
    }
  }
  return delays;
}

export function advanceClockOrganic(clockStr = '21:41', minStep = 1, maxStep = 3, opts = {}) {
  const str = String(clockStr || '21:41').trim();
  const m = /(?:^(.*?)\s+)?([01]?\d|2[0-3]):([0-5]\d)$/.exec(str);
  if (!m) return str || '21:41';
  const prefix = m[1] ? `${m[1]} ` : '';
  const lo = Math.max(0, Math.floor(Number(minStep) || 0));
  const hi = Math.max(lo, Math.floor(Number(maxStep) || lo));
  const h = Number(m[2]), min = Number(m[3]);
  const span = hi - lo + 1;
  const step = opts?.deterministic
    ? lo + ((h * 60 + min) % span)
    : lo + Math.floor(Math.random() * span);
  const total = ((h * 60 + min + step) % 1440 + 1440) % 1440;
  return `${prefix}${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function clockGapMinutes(prevTimeStr, nextTimeStr) {
  const parse = raw => {
    const str = String(raw || '').trim();
    const m = /(?:^(.*?)\s+)?([01]?\d|2[0-3]):([0-5]\d)$/.exec(str);
    if (!m) return null;
    return { prefix: (m[1] || '').trim(), mins: Number(m[2]) * 60 + Number(m[3]) };
  };
  const a = parse(prevTimeStr), b = parse(nextTimeStr);
  if (!a || !b) return Infinity;
  if (a.prefix && b.prefix && a.prefix !== b.prefix) return Infinity;
  const diff = b.mins - a.mins;
  return diff >= 0 ? diff : diff + 1440;
}

function noticeMarkup(step) {
  const app = step.app || 'msg';
  const isSlack = app === 'slack' || /slack/i.test(`${step.title || ''} ${step.contact || ''}`);
  const tileCls = isSlack ? 'slack' : app === 'bank' ? 'chase' : app === 'msg' ? 'messages' : 'mail';
  const iconKey = tileCls;
  return `<span class="pa-icon pa-i-${esc(tileCls)} sl-appicon ${esc(tileCls)}" aria-hidden="true">${appIcon(iconKey)}</span>
    <b>${esc(step.title || step.contact)}</b><small>${esc(step.time || '现在')}</small><p>${esc(step.preview || step.body)}</p>`;
}

function attachmentMarkup(a) {
  if (a.type === 'sticker') {
    return `<div class="ch-sticker-card" role="img" aria-label="${esc(a.label || '贴纸')}"><span>${esc(a.emoji || '🐕')}</span>${a.label ? `<small>${esc(a.label)}</small>` : ''}</div>`;
  }
  const image = a.src || a.thumbnail || a.poster;
  if (a.type === 'photo') return `<img class="im-photo-bubble" src="${esc(image)}" alt="${esc(a.alt || a.title || '照片')}" decoding="async">`;
  const labels = { map_route: '地图', transfer: a.service === 'Zelle' ? 'Chase · Zelle' : 'Apple Cash', video_clip: 'ReefTok', wallet_pass: '钱包', voice: '语音' };
  const route = [a.from, a.to].filter(Boolean).join(' → ');
  const title = a.type === 'transfer' ? currency(a.amount) : a.title || route || a.label;
  const detail = [a.via || a.route || a.road, a.distance, a.duration, a.subtitle || a.caption || a.transcript || a.author].filter(Boolean).join(' · ');
  return `${a.type === 'video_clip' && image ? `<img src="${esc(image)}" alt="" decoding="async">` : ''}
    <div class="sl-rich ${esc(a.type)}"><small>${esc(labels[a.type] || a.type)}</small>
    <b>${esc(title)}</b><span>${esc(detail || (a.done ? '已完成' : ''))}</span></div>`;
}

function currency(amount) {
  const numeric = Number(String(amount ?? 0).replace(/[$,]/g, ''));
  return Number.isFinite(numeric) ? `$${money(numeric)}` : String(amount);
}

function presetFor(name) {
  if (/妈/.test(name)) return 'mom_kitchen';
  if (/sora/i.test(name)) return 'sora_port';
  if (/arron|臧/i.test(name)) return 'arron_macau';
  return 'danny_corridor';
}

function cleanDirectChoiceLabel(raw = '') {
  return String(raw || '')
    .replace(/^\s*(?:回复|回)\s*[：:]\s*/, '')
    .replace(/^\s*回[“"「『](.+)[”"」』]\s*$/, '$1')
    .trim();
}

export function createScreenlifePlayer({ phone, getCareer, sound, music, voiceover, onEffect, onPayBill, onSceneShift } = {}) {
  let active = null;
  const STEP_SKIPPED = Symbol('STEP_SKIPPED');
  const stop = () => active?.finish(true, null, true);
  const skipStep = () => active ? active.skipStep() : false;
  const skipSequence = () => active ? (active.finish(false, null, false), true) : false;

  function playSequence(seqSpec = {}, { onDone, onSceneShift: seqSceneShift } = {}) {
    const canSkip = false;
    stop();
    const shell = typeof document === 'undefined' ? null : document.getElementById('phoneOverlay');
    const viewport = shell?.querySelector('#iosViewport');
    const mount = shell?.querySelector('.ios-bezel') || viewport || shell?.querySelector('#iosHardware');
    if (!mount) {
      const result = { skipped: true };
      onDone?.(result);
      return Promise.resolve(result);
    }
    ensureStyles();
    const career = getCareer?.() || {};
    const stageKey = seqSpec.stageKey || seqSpec.stageId || career.currentStageId || '1-1';
    const seqId = seqSpec.id || stageKey;
    const authored = authoredPhoneState(stageKey);
    const steps = seqSpec.steps || [];
    const previousFocus = document.activeElement;
    const homeBar = shell.querySelector('#iosHomeBar');
    const homeWasInert = homeBar?.inert;
    if (homeBar) homeBar.inert = true;
    const surroundings = Array.from(shell.parentElement?.children || []).filter(node =>
      node !== shell && node.id !== 'devInspector' && !node.inert && !['SCRIPT','STYLE','LINK'].includes(node.tagName));
    for (const node of surroundings) node.inert = true;
    const wasHidden = shell.hidden;
    const wasOpen = phone?.isOpen?.();
    const frame = element('div', 'sl-frame', shell);
    const caption = element('aside', 'sl-caption', frame);
    const eyebrowEl = element('small', '', caption, seqSpec.eyebrow || '');
    if (!seqSpec.eyebrow) eyebrowEl.hidden = true;
    const titleEl = element('strong', '', caption, seqSpec.title || '');
    if (!seqSpec.title) titleEl.hidden = true;
    const captionLine = element('p', '', caption);
    const setFrameMeta = ({ eyebrow, title, text } = {}) => {
      if (eyebrow !== undefined) {
        eyebrowEl.textContent = eyebrow || '';
        eyebrowEl.hidden = !eyebrow;
      }
      if (title !== undefined) {
        titleEl.textContent = title || '';
        titleEl.hidden = !title;
      }
      if (text !== undefined) {
        captionLine.textContent = text || '';
      }
    };
    const skip = canSkip ? element('button', 'sl-skip', frame, '跳过手机演出 →') : null;
    if (skip) {
      skip.type = 'button';
      skip.setAttribute('data-screenlife-skip', '');
    }
    const layer = element('section', '', mount);
    layer.id = 'slStageLayer';
    layer.tabIndex = -1;
    layer.setAttribute('role', 'region');
    layer.setAttribute('aria-label', seqSpec.title || '手机演出');
    shell.hidden = false;
    shell.classList.add('screenlife-stage-active', 'screenlife-focus');
    layer.focus?.({ preventScroll: true });
    const statusClock = shell.querySelector('#iosSbLeft');
    const previousClock = statusClock?.textContent;
    let activeClock = seqSpec.clock || seqSpec.time || previousClock || '21:41';
    let currentPage = '';
    const extractClock = raw => {
      const m = String(raw || '').match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
      return m ? `${String(Number(m[1])).padStart(2, '0')}:${m[2]}` : '';
    };
    const syncClock = (raw, dateLabel) => {
      const text = String(raw || '').trim();
      const hhmm = extractClock(text);
      if (!hhmm || /昨日|昨天|前天/.test(text)) return;
      activeClock = hhmm;
      if (statusClock && currentPage !== 'lock') statusClock.textContent = hhmm;
      if (eyebrowEl && !eyebrowEl.hidden && /^\d{1,2}:\d{2}\b/.test(eyebrowEl.textContent || '')) {
        eyebrowEl.textContent = eyebrowEl.textContent.replace(/^\d{1,2}:\d{2}\b/, hhmm);
      }
      if (career && typeof career === 'object' && stageKey) {
        if (!career.liveStageClock || typeof career.liveStageClock !== 'object') career.liveStageClock = {};
        const prev = career.liveStageClock[stageKey];
        career.liveStageClock[stageKey] = dateLabel
          ? { time: hhmm, date: dateLabel }
          : (prev && typeof prev === 'object' ? { ...prev, time: hhmm } : hhmm);
      }
    };
    const bumpClock = (mins = 1) => {
      const hhmm = extractClock(activeClock);
      if (!hhmm) return activeClock;
      const [h, m] = hhmm.split(':').map(Number);
      const total = ((h * 60 + m + mins) % 1440 + 1440) % 1440;
      const nextClk = `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
      syncClock(nextClk);
      return nextClk;
    };
    const emitSceneShift = (sceneId, city) => {
      if (sceneId) (seqSceneShift || onSceneShift)?.(sceneId, city);
    };
    if (statusClock && (seqSpec.clock || seqSpec.time)) syncClock(seqSpec.clock || seqSpec.time);
    const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const cursor = element('div', 'sl-cursor', layer);
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<i class="sl-cursor-ring"></i>';
    let contact = '', statusSub = '', index = -1, fast = false, pending, timer;
    let log, actions, composer, cameraCleanup, nativeCleanup, logResizeObserver, delegated = false;
    let lastTimeDivider = '';
    let touchX, touchY, settled = false, resolvePlay, rejectPlay;
    const completion = new Promise((resolve, reject) => { resolvePlay = resolve; rejectPlay = reject; });
    const seen = new Set();
    const rendered = new Set();
    const notifications = [];
    let quiet = Boolean(career.alarmSwitches?.focus);
    const idFor = slot => `${seqId}/${index}/${slot}`;
    const keyTarget = document.addEventListener ? document : document.body;
    const guard = () => { if (settled) throw STOPPED; };
    function finish(skipped, error, aborted = false) {
      if (settled) return;
      settled = true;
      active = null;
      clearTimeout(timer);
      pending?.reject(STOPPED);
      pending = null;
      const interruptedCall = Boolean(nativeCleanup);
      nativeCleanup?.();
      cameraCleanup?.();
      logResizeObserver?.disconnect();
      logResizeObserver = null;
      keyTarget.removeEventListener('keydown', onKey, true);
      layer.remove();
      frame.remove();
      if (statusClock && previousClock != null) statusClock.textContent = previousClock;
      if (homeBar) homeBar.inert = homeWasInert;
      shell.classList.remove('screenlife-stage-active', 'screenlife-focus', 'sl-native-call');
      if (interruptedCall && wasOpen) viewport?.querySelector('[data-call="decline"],[data-call="end"]')?.click();
      if (delegated && !wasOpen && (phone?.isOpen?.() ?? interruptedCall)) phone.close?.({ silentSync: true });
      if (!phone?.isOpen?.()) shell.hidden = phone?.isVisible ? !phone.isVisible() : wasHidden;
      for (const node of surroundings) node.inert = false;
      if (previousFocus?.isConnected) previousFocus.focus?.({ preventScroll: true });
      try {
        phone?.save?.();
        phone?.render?.();
        phone?.refreshBadge?.();
      } catch (syncError) { error ||= syncError; }
      if (error) { rejectPlay(error); return; }
      const result = { skipped, aborted };
      try { onDone?.(result); resolvePlay(result); } catch (err) { rejectPlay(err); }
    }
    function skipCurrentStep() {
      if (settled) return false;
      voiceover?.stop?.('facetime');
      if (index >= 0 && index < steps.length - 1) {
        clearTimeout(timer);
        const cur = pending;
        pending = null;
        if (cur) cur.reject(STEP_SKIPPED);
        return true;
      }
      finish(false);
      return true;
    }
    active = { finish, skipStep: skipCurrentStep };
    function wake(value) {
      if (!pending) return;
      const { resolve } = pending;
      pending = null;
      clearTimeout(timer);
      resolve(value);
    }
    function wait(mode, ms) {
      guard();
      return new Promise((resolve, reject) => {
        pending = { mode, resolve, reject };
        if (ms != null) timer = setTimeout(wake, Math.max(0, ms));
      }).then(value => { guard(); return value; });
    }
    function beat(ms) {
      guard();
      return fast || ms <= 0 ? Promise.resolve() : wait('beat', reduced ? Math.min(ms, 180) : ms);
    }
    // Frame-locked spoken line beat: waits for the actor's audio clip to finish naturally (+ breathMs)
    // when untouched, while still allowing a tap on .sl-frame / Space / Enter to skip cleanly.
    async function voiceBeat(voPromise, { fallbackMs = 2200, maxMs = 9800, breathMs = 220, category = 'facetime' } = {}) {
      guard();
      if (!voPromise || typeof voPromise.then !== 'function') {
        await beat(fallbackMs);
        return;
      }
      if (fast || reduced) {
        voPromise.catch?.(() => {});
        voiceover?.stop?.(category);
        if (reduced && !fast) await beat(fallbackMs);
        return;
      }
      let myTicket = null;
      const waitPromise = new Promise((resolve, reject) => {
        myTicket = { mode: 'beat', resolve, reject };
        pending = myTicket;
        timer = setTimeout(() => {
          if (pending === myTicket) wake('timeout');
        }, Math.max(0, maxMs));
      }).then(value => { guard(); return value; });

      voPromise.then(
        played => {
          if (pending === myTicket) wake(played ? 'vo_done' : 'vo_skipped');
        },
        () => {
          if (pending === myTicket) wake('vo_skipped');
        },
      );

      const outcome = await waitPromise;
      if (fast) {
        voiceover?.stop?.(category);
        return;
      }
      if (outcome === 'vo_done') {
        await beat(breathMs);
      } else if (outcome === 'vo_skipped') {
        await beat(fallbackMs);
      }
    }
    // 按下去: a tapped target sinks into the glass for ~7 frames and springs back before the
    // sequence moves on. Without requestAnimationFrame (Node mock DOM) or with reduced motion it
    // resolves synchronously, so headless tests never wait.
    const PRESS_HOLD_MS = 125, PRESS_RELEASE_MS = 25;
    let pressing = false;
    const pressHold = () => (!reduced && typeof document.defaultView?.requestAnimationFrame === 'function') ? PRESS_HOLD_MS : 0;
    function pressAndWake(button, value) {
      if (pressing) return;
      sound?.play?.('ios_tap');
      const hold = button?.classList ? pressHold() : 0;
      if (!hold) { wake(value); return; }
      pressing = true;
      const ticket = pending;
      button.classList.remove('sl-is-released');
      button.classList.add('sl-is-pressed');
      setTimeout(() => {
        button.classList.remove('sl-is-pressed');
        button.classList.add('sl-is-released');
      }, hold - PRESS_RELEASE_MS);
      setTimeout(() => {
        pressing = false;
        // A stop() or a different wait may have replaced this one meanwhile: never wake a stale ticket.
        if (pending && pending === ticket) wake(value);
        setTimeout(() => button.classList.remove('sl-is-released'), 160);
      }, hold);
    }
    function advance(button) {
      if (pending?.mode === 'beat') {
        fast = true; cursor.classList.remove('sl-jitter'); cursor.style.transitionDuration = '0ms'; wake();
      }
      else if (pending?.mode === 'next' && button?.hasAttribute('data-screenlife-next')) pressAndWake(button);
      else if (pending?.mode === 'choice' && button?.hasAttribute('data-screenlife-choice')) pressAndWake(button, Number(button.dataset.screenlifeChoice));
    }
    layer.onclick = event => {
      event.stopPropagation();
      advance(event.target.closest?.('button, [data-screenlife-next]'));
    };
    layer.addEventListener('touchstart', e => {
      touchX = e.touches[0].clientX;
      touchY = e.touches[0].clientY;
    }, { passive: true });
    layer.addEventListener('touchend', e => {
      const touch = e.changedTouches[0];
      const swipe = (currentPage === 'lock' && touchY - touch.clientY > 45)
        || (currentPage === 'trash' && touchX - touch.clientX > 55);
      if (swipe) advance(layer.querySelector('[data-screenlife-next]'));
    }, { passive: true });
    if (skip) skip.onclick = e => { e.stopPropagation(); if (canSkip) finish(true); };
    frame.onclick = () => {
      if (pending?.mode === 'beat') advance();
      else if (pending?.mode === 'next') {
        const targets = [...layer.querySelectorAll('[data-screenlife-next].sl-hotspot-active')];
        const unique = targets.length === 1 || (targets.length >= 1 && targets.every(el => el.dataset.bannerAction === '1'));
        if (unique && targets[0]) advance(targets[0]);
      }
    };

    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (['`', '[', ']', ',', '.', '/'].includes(e.key)) return;
      const root = layer.hidden ? viewport : layer;
      if (e.key === 'Tab') {
        const buttons = [...(root?.querySelectorAll('.sl-hotspot-active') || [])].filter(b => !b.closest('[hidden]'));
        if (canSkip && skip) buttons.push(skip);
        const i = buttons.indexOf(document.activeElement);
        const next = e.shiftKey ? (i > 0 ? i - 1 : buttons.length - 1) : (i + 1) % buttons.length;
        (buttons[next] || layer).focus?.();
      } else if (e.key === 'Escape' && canSkip) {
        if (!e.repeat) finish(true);
      } else if (['Enter', ' ', 'Spacebar'].includes(e.key) || /^[1-4]$/.test(e.key)) {
        if (!e.repeat) {
          let target;
          if (/^[1-4]$/.test(e.key)) target = root?.querySelector(`[data-screenlife-choice="${Number(e.key) - 1}"]`);
          else if (skip && document.activeElement === skip) target = skip;
          else target = (root?.contains?.(document.activeElement) && document.activeElement.closest?.('.sl-hotspot-active')) ||
              root?.querySelector('[data-screenlife-next].sl-hotspot-active, [data-screenlife-choice="0"]');
          if (target) target.click();
          else if (!layer.hidden && !/^[1-4]$/.test(e.key)) advance();
        }
      } else {
        // Keep single-letter table and phone shortcuts out of the cinematic scene.
        e.stopPropagation();
        return;
      }
      e.preventDefault();
      e.stopImmediatePropagation?.();
      e.stopPropagation();
    }
    keyTarget.addEventListener('keydown', onKey, true);

    function showPage(name, html) {
      guard();
      cameraCleanup?.();
      logResizeObserver?.disconnect();
      logResizeObserver = null;
      currentPage = name;
      if (statusClock) {
        statusClock.textContent = name === 'lock'
          ? ((seqSpec.carrier || 'AT&T').replace(/\s*5G\b/i, '').trim() || 'AT&T')
          : activeClock;
      }
      layer.innerHTML = html;
      layer.appendChild(cursor);
      cursor.classList.remove('sl-jitter');
      actions = layer.querySelector('.sl-actions');
    }
    function sheet(name, app, html) {
      showPage(name, `<section class="sl-page sl-${esc(name)}"><header class="sl-nav">${esc(app)}</header>
        <div class="sl-content">${html}</div><footer class="sl-actions"></footer></section>`);
    }
    async function activate(target) {
      target.setAttribute('data-screenlife-next', '');
      target.classList.add('sl-hotspot-active');
      target.scrollIntoView?.({ block: 'nearest' });
      target.focus?.({ preventScroll: true });
      if (currentPage === 'thread') {
        scrollLog();
        globalThis.requestAnimationFrame?.(scrollLog);
      }
      await wait('next');
      target.classList.remove('sl-hotspot-active');
      target.removeAttribute('data-screenlife-next');
    }
    const readingBeat = () => beat(steps[index]?.holdMs ?? 1380);
    async function next(label, parent = actions, { hover = false, className = '', required = false } = {}) {
      const explicitCta = Boolean(label && steps[index]?.ctaLabel && label === steps[index].ctaLabel);
      if (!required && !steps[index]?.hotspot && !explicitCta) return readingBeat();
      const button = element('button', `sl-next ${className}`, parent, label || '完成');
      button.type = 'button';
      if (hover) await glideCursor(button);
      await activate(button);
      button.remove();
    }
    async function glideCursor(targetOrX, y, { ms = 360, jitter = false } = {}) {
      guard();
      cursor.classList.remove('sl-cursor-hidden');
      const bounds = layer.getBoundingClientRect();
      let x;
      if (typeof targetOrX === 'number') {
        x = bounds.width * targetOrX / 100;
        y = bounds.height * y / 100;
      } else {
        const target = typeof targetOrX === 'string' ? layer.querySelector(targetOrX) : targetOrX;
        if (!target) return;
        target.scrollIntoView?.({ block:'nearest', inline:'nearest' });
        const box = target.getBoundingClientRect();
        x = box.left - bounds.left + box.width / 2;
        y = box.top - bounds.top + box.height / 2;
      }
      const duration = fast || reduced ? 0 : ms;
      cursor.style.transitionDuration = `${duration}ms,${duration}ms,${Math.min(duration,100)}ms`;
      cursor.style.left = `${x}px`; cursor.style.top = `${y}px`;
      cursor.classList.toggle('sl-jitter', jitter && !fast && !reduced);
      await beat(ms);
    }
    async function tapCursor(target) {
      await glideCursor(target);
      cursor.classList.add('sl-press');
      await beat(100);
      cursor.classList.remove('sl-press');
      if (!fast && !reduced) cursor.querySelector('.sl-cursor-ring')?.animate?.([
        { transform:'translate(-50%,-50%) scale(.5)', opacity:.8 },
        { transform:'translate(-50%,-50%) scale(1)', opacity:0 },
      ], { duration:420, easing:'ease-out' });
    }
    function scrollLog() {
      if (!log) return;
      log.scrollTop = log.scrollHeight;
    }
    function bubble(ev, isStatic = false) {
      rendered.add(ev);
      const timeTag = String(ev.time || '').trim();
      const showDivider = Boolean(timeTag && (!lastTimeDivider || clockGapMinutes(lastTimeDivider, timeTag) >= 12));
      if (showDivider) {
        element('div', 'sl-time', log, timeTag);
        lastTimeDivider = timeTag;
      }
      const isOut = ev.dir === 'out';
      const isGrp = /群|\(\d+人\)/.test(contact || '');
      const whoForAv = isOut ? 'Justin' : contact;
      const statCls = isStatic ? ' sl-static' : '';
      let prevRow = log.lastElementChild;
      if (prevRow?.classList?.contains('sl-delivered')) prevRow = prevRow.previousElementSibling;
      const sameSender = Boolean(prevRow?.classList?.contains('sl-msg-row') && prevRow.classList.contains('sl-out') === isOut);
      let lastBubbleEl = null;
      const appendRow = (extraBubbleCls = '', innerHtml = '', textContent = null) => {
        const prevBubble = prevRow?.classList?.contains('sl-msg-row') && prevRow.classList.contains('sl-out') === isOut
          ? prevRow.querySelector('.sl-bubble.sl-cluster-end')
          : null;
        prevBubble?.classList.remove('sl-cluster-end');
        const rowSame = Boolean(prevRow?.classList?.contains('sl-msg-row') && prevRow.classList.contains('sl-out') === isOut);
        const row = element('div', `sl-msg-row${isOut ? ' sl-out' : ''}${rowSame ? ' sl-same-sender' : ''}${statCls}`, log);
        if (isGrp && !isOut) row.innerHTML = renderSlAvatar(whoForAv);
        const bbl = element('div', `sl-bubble${extraBubbleCls}${isOut ? ' sl-out' : ''} sl-cluster-end${statCls}`, row, textContent);
        if (innerHtml) bbl.innerHTML = innerHtml;
        prevRow = row;
        return bbl;
      };
      if (ev.text) {
        const jumboCls = isJumboEmojiText(ev.text) ? ' ch-jumbo-emoji' : '';
        const tapbackHtml = ev.tapback ? `<i class="ch-tapback-pill" aria-label="表情回应">${esc(ev.tapback)}</i>` : '';
        if (tapbackHtml) {
          lastBubbleEl = appendRow(jumboCls, `${tapbackHtml}<span>${esc(ev.text)}</span>`, null);
        } else {
          lastBubbleEl = appendRow(jumboCls, '', ev.text);
        }
      }
      if (ev.attach) {
        lastBubbleEl = appendRow(' sl-enclosure', attachmentMarkup(ev.attach), null);
      }
      if (isOut) {
        log.querySelectorAll('.sl-delivered').forEach(n => n.remove());
        const failed = ev.status === '未送达 · Not Delivered';
        if (failed) lastBubbleEl?.classList.add('sl-failed');
        const baseStatus = failed ? '[!] 未送达 · Not Delivered' : ev.status || '已送达';
        const hhmm = extractClock(timeTag);
        const statusText = (!failed && hhmm && !/\d/.test(baseStatus)) ? `${baseStatus} · ${hhmm}` : baseStatus;
        element('small', `sl-delivered ${failed ? 'sl-error' : ''}`, log, statusText);
      } else if (sameSender && !lastBubbleEl) {
        prevRow?.classList?.add('sl-same-sender');
      }
      scrollLog();
    }
    function thread(who = contact, sub) {
      guard();
      who = normalizeContactName(who || contact || 'Danny');
      if (currentPage === 'thread' && who === contact && sub == null) return;
      statusSub = sub ?? (contact === who ? statusSub : '');
      contact = who;
      // Native iOS only: carrier SMS contacts text over green SMS (no iMessage typing dots).
      const sms = isCarrierSmsContact(contact);
      const service = sms ? '短信' : 'iMessage';
      const subText = (sms && statusSub ? statusSub.replace(/^iMessage\b/i, '短信') : statusSub) || service;
      showPage('thread', `<section class="sl-thread ${sms ? 'sl-sms' : ''}"><header class="sl-person">
        <span class="sl-nav-back" aria-hidden="true">${uiIcon('back')}信息</span>
        <div class="sl-person-mid"><b>${esc(contact)}</b><small>${esc(subText)}</small></div>
        <span class="sl-nav-right" aria-hidden="true">${uiIcon('video')}</span></header>
        <div class="sl-log" role="log" aria-live="polite"><div class="sl-service">${service}</div></div>
        <footer class="sl-actions"></footer><div class="sl-compose">${uiIcon('plus')}
        <div class="sl-input ic-field" data-placeholder="${service}"></div><span class="sl-mic" aria-hidden="true">${uiIcon('voice')}</span><button type="button" class="sl-send" aria-label="发送">${uiIcon('send')}</button></div></section>`);
      log = layer.querySelector('.sl-log');
      composer = layer.querySelector('.sl-input');
      lastTimeDivider = '';
      rendered.clear();
      if (typeof globalThis.ResizeObserver === 'function' && log) {
        let prevLogHeight = log.clientHeight;
        logResizeObserver = new globalThis.ResizeObserver(() => {
          if (!log?.isConnected) return;
          const curH = log.clientHeight;
          if (curH !== prevLogHeight || actions?.childElementCount) {
            prevLogHeight = curH;
            scrollLog();
          }
        });
        logResizeObserver.observe(log);
        if (actions) logResizeObserver.observe(actions);
      }
      const hasFutureIncoming = steps.slice(index + 1).some(s => {
        const k = aliases[s?.kind] || s?.kind;
        return k === 'incoming' && normalizeContactName(s?.contact || '') === contact;
      });
      const history = career.chatLog?.[`${stageKey}|${contact}`] || [];
      for (const ev of history) {
        if (ev.screenlifeSequence === seqId && !seen.has(ev.screenlifeId) && !seen.has(ev.screenlifePreviewId)) continue;
        if (ev.screenlifePreview && !hasFutureIncoming) ev.screenlifePreview = false;
        if (ev.screenlifePreview && hasFutureIncoming) continue;
        ev.unread = false;
        bubble(ev, true);
      }
    }

    const normMsgText = s => String(s || '').trim();
    const sameMessageContent = (a, b) => {
      if ((a?.dir || 'in') !== (b?.dir || 'in')) return false;
      const at = normMsgText(a?.text), bt = normMsgText(b?.text);
      if (at && bt) return at === bt;
      const asrc = a?.attach?.src || '', bsrc = b?.attach?.src || '';
      return Boolean(asrc && bsrc && asrc === bsrc);
    };

    // Give each delivered event a stable identity so a replay, lock_push, or seedHistory cannot duplicate it.
    function record(slot, ev, who = contact, preview = false) {
      guard();
      who = normalizeContactName(who);
      if (!who || (!ev.text && !ev.attach)) return false;
      if (ev.text && ev.attach) {
        if (ev.text !== '[图片]') record(slot, { ...ev, attach: undefined }, who, preview);
        return record(slot + '-attachment', { ...ev, text: undefined }, who, preview);
      }
      const resolvedTime = ev.time || steps[index]?.time || activeClock;
      if (ev.time) syncClock(ev.time);
      const key = `${stageKey}|${who}`;
      const history = ((career.chatLog ||= {})[key] ||= []);
      const id = idFor(slot);
      let saved = history.find(row => row.screenlifeId === id || row.screenlifePreviewId === id);
      const fresh = !saved;
      let replacingPhotoPreview = false;
      if (!saved) {
        // Notification previews or earlier lock_push/seed rows become the same message without duplicating.
        saved = !preview && (
          (ev.dir === 'in' && history.find(row => row.screenlifePreview && row.screenlifeSequence === seqId
            && ((ev.text && row.text === ev.text) || (ev.attach?.src && ev.attach.src === row.attach?.src)
              || (ev.attach?.type === 'photo' && row.text === '[图片]'))))
          || history.find(row => sameMessageContent(row, ev) && (
            row.screenlifeSequence === seqId
            || String(slot).startsWith('seed-')
            || String(row.screenlifeId || '').includes('/push')
          ))
        );
        if (saved) {
          saved.screenlifePreviewId ||= saved.screenlifeId;
          replacingPhotoPreview = saved.text === '[图片]' && Boolean(ev.attach);
          const preferSavedTime = String(slot).startsWith('seed-') && Boolean(saved.time);
          Object.assign(saved, ev, {
            text: ev.text ?? saved.text ?? '',
            time: (preferSavedTime ? saved.time : (ev.time || saved.time)) || resolvedTime,
            screenlifePreview: false,
            unread: false,
          });
        } else {
          saved = {
            ...ev,
            time: resolvedTime,
            unread: ev.unread ?? preview,
            seqAt: Math.max(Date.now(), (history.at(-1)?.seqAt || 0) + .001),
          };
          history.push(saved);
        }
        saved.screenlifeId ||= id;
        saved.screenlifeSequence ||= seqId;
        if (preview) saved.screenlifePreview = true;
      } else if (ev.time && !saved.time) {
        saved.time = ev.time;
      }
      seen.add(id);
      if (saved.screenlifeId) seen.add(saved.screenlifeId);
      if (!preview && who === contact && currentPage === 'thread') {
        if (replacingPhotoPreview && rendered.has(saved)) thread(contact, statusSub);
        else if (!rendered.has(saved)) bubble(saved);
      }
      return fresh;
    }
    function typing() {
      const dots = element('div', 'sl-bubble sl-typing', log);
      dots.setAttribute('aria-label', `${contact}正在输入`);
      dots.innerHTML = '<i></i><i></i><i></i>';
      scrollLog();
      return dots;
    }
    async function dismissTyping(dots) {
      if (!dots) return;
      if (!fast && !reduced && dots.classList) {
        dots.classList.add('sl-typing-out');
        await beat(95);
      }
      dots.remove();
    }
    async function receive(beats = [], attach, typingMs, slot = 'incoming') {
      const messages = beats.map((item, i) => (
        typeof item === 'object' && item !== null
          ? { ...item, key: `${slot}-${i}` }
          : { text: item, key: `${slot}-${i}` }
      ));
      if (attach) messages.push({ attach, key: `${slot}-attachment` });
      const sms = isCarrierSmsContact(contact);
      for (const [idx, item] of messages.entries()) {
        const { key, ...ev } = item;
        guard();
        if (idx > 0) syncClock(advanceClockOrganic(activeClock, 0, 2));
        const baseBeatMs = (idx === 0 && messages.length === 1 && typingMs != null)
          ? typingMs
          : computeTypingMs(ev.text || '', contact, { burstIndex: idx });
        if (sms) {
          // Carrier SMS has no typing indicator: wait silently with realistic slightly tighter pacing.
          await beat(Math.round(baseBeatMs * 0.72));
        } else {
          const dots = typing();
          await beat(baseBeatMs);
          await dismissTyping(dots);
        }
        record(key, { dir: 'in', time: activeClock, ...ev });
        if (!quiet) sound?.play?.('ios_recv');
        const pauseMs = idx + 1 < messages.length
          ? computeBurstGapMs(ev.text || '', idx, contact)
          : 150;
        await beat(pauseMs);
      }
    }
    async function edit(node, target, charMs = 82, ticks = false) {
      guard();
      const before = Array.from(node.textContent || ''), after = Array.from(target || '');
      let keep = 0;
      while (keep < before.length && keep < after.length && before[keep] === after[keep]) keep++;
      node.classList.add('sl-editing');
      const eraseCount = Math.max(0, before.length - keep);
      if (eraseCount > 0 && !fast && !reduced) {
        const eraseDelays = computeBackspaceDelays(eraseCount, {
          baseMs: charMs,
          totalCapMs: Math.max(150, Math.round(eraseCount * charMs * 1.15)),
        });
        for (let stepIdx = 0; !fast && !reduced && stepIdx < eraseCount; stepIdx++) {
          await beat(eraseDelays[stepIdx] ?? charMs);
          guard();
          const remain = before.length - 1 - stepIdx;
          node.textContent = before.slice(0, remain).join('');
          if (ticks && !fast) sound?.play?.('ios_backspace_tick', { streak: stepIdx });
        }
      }
      const addChars = after.slice(keep);
      if (addChars.length > 0 && !fast && !reduced) {
        const keyDelays = computeHumanKeyDelays(addChars.join(''), {
          baseCharMs: charMs,
          totalCapMs: Math.max(180, Math.round(addChars.length * charMs * 1.15)),
        });
        for (let stepIdx = 0; !fast && !reduced && stepIdx < addChars.length; stepIdx++) {
          await beat(keyDelays[stepIdx] ?? charMs);
          guard();
          node.textContent = after.slice(0, keep + stepIdx + 1).join('');
          if (ticks && !fast) sound?.play?.('ios_key', { index: stepIdx });
        }
      }
      guard();
      node.textContent = after.join('');
    }
    async function choose(step) {
      const choices = (step.choices || []).slice(0, 4);
      if (!choices.length) return;
      const committed = career.chatLog?.[`${stageKey}|${contact}`]?.find(ev => ev.screenlifeId === idFor('sent'));
      let pick = committed?.choiceIndex;
      if (!choices[pick]) {
        choices.forEach((ch, i) => {
          const b = element('button', 'sl-choice sl-hotspot-active', actions, cleanDirectChoiceLabel(ch.label || ch.sendText));
          b.type = 'button';
          b.setAttribute('data-screenlife-choice', String(i));
        });
        scrollLog();
        globalThis.requestAnimationFrame?.(scrollLog);
        actions.querySelector('button')?.focus?.({ preventScroll:true });
        pick = await wait('choice');
        actions.textContent = '';
        scrollLog();
      }
      const ch = choices[pick];
      if (!ch) return;
      const sentText = cleanDirectChoiceLabel(ch.sendText || ch.label);
      const fresh = record('sent', { dir: 'out', text: sentText, time: activeClock, status: '已送达', choiceIndex: pick });
      sound?.play?.('ios_send');
      if (fresh && ch.effects) onEffect?.(ch.effects);
      await beat(computeReadPauseMs(sentText, contact, { capMs: 1150 }));
      if (ch.replyBeats?.length || ch.replyAttach || ch.followAttachment) bumpClock(1);
      await receive(ch.replyBeats || [], ch.replyAttach || ch.followAttachment, ch.typingMs ?? 1120, 'reply');
    }


    function startCamera(node, name, spec = {}) {
      const canvas = node.querySelector('canvas');
      const ctx = canvas.getContext?.('2d');
      if (!ctx) return;
      let frameId, renderer, running = true, lastFrame = -Infinity;
      const started = performance.now();
      const state = { preset: spec.preset || spec.remotePreset || presetFor(name), selfPreset:spec.selfPreset || 'hero_plane', mood: spec.mood || 'warm', speaking: !spec.self };
      cameraCleanup = () => {
        running = false;
        if (frameId != null) globalThis.cancelAnimationFrame?.(frameId);
        renderer?.pauseFaceTimeRenderer?.();
        cameraCleanup = null;
      };
      function paint(now) {
        if (!running) return;
        if (now - lastFrame >= 40) {
          lastFrame = now;
          const vo = globalThis.riverLabVoiceover;
          if (vo?.isSpeaking?.('facetime')) {
            const heroSpeaking = Boolean(vo.isSpeaking('facetime', 'Justin'));
            state.speaking = spec.self ? heroSpeaking : !heroSpeaking;
          }
          const render = spec.self ? renderer.renderFaceTimeSelf : renderer.renderFaceTimeRemote;
          render(ctx, canvas.width, canvas.height, (now - started) / 1000, state);
        }
        if (!reduced) frameId = globalThis.requestAnimationFrame?.(paint);
      }
      import('./art/facetime-3d.mjs').then(mod => {
        if (!running || !mod.renderFaceTimeRemote) return;
        renderer = mod;
        paint(performance.now());
      }).catch(() => { /* Initials remain visible if this standalone build has no video renderer. */ });
    }
    function cameraMarkup(name, width, height) {
      return `<div class="sl-camera"><span class="sl-camera-initial">${esc(initials(name).text)}</span>
        <canvas width="${width}" height="${height}" aria-label="${esc(name)}的视频画面"></canvas></div>`;
    }
    async function inlineCall(spec) {
      const caller = normalizeContactName(spec.contact || spec.caller || spec.from || spec.fig || '老妈');
      showPage('facetime', `<section class="sl-call">${cameraMarkup(caller, 360, 560)}
        <div class="sl-call-copy"><h2>${esc(caller)}</h2><p>FaceTime 视频来电</p></div><footer class="sl-actions"></footer></section>`);
      startCamera(layer, caller, spec);
      sound?.play?.('ios_notif');
      await next('接听 FaceTime', actions, {required:true});
      const line = layer.querySelector('.sl-call-copy p');
      const started = Date.now();
      const firstLine = spec.lines?.[0];
      line.textContent = spec.openingLine || spec.opening || spec.greeting || firstLine?.text || 'FaceTime 已接通';
      try {
        globalThis.riverLabVoiceover?.speakFaceTimeLine?.({
          speaker: firstLine?.speaker || caller,
          text: line.textContent,
          voEn: firstLine?.voEn,
          callId: spec.id,
          lineIndex: 0,
        });
      } catch { /* ignore */ }
      if (Array.isArray(spec.lines) && spec.lines.length > 1 && !(spec.turns && spec.turns.length)) {
        for (let li = 1; li < spec.lines.length; li++) {
          await beat(1500);
          const item = spec.lines[li];
          line.textContent = `${item.speaker || caller}：${item.text}`;
          try {
            globalThis.riverLabVoiceover?.speakFaceTimeLine?.({
              speaker: item.speaker || caller,
              text: item.text,
              voEn: item.voEn,
              callId: spec.id,
              lineIndex: li,
            });
          } catch { /* ignore */ }
        }
        await beat(1300);
      }
      for (const turn of spec.turns || []) {
        line.textContent = turn.line || turn.prompt || turn.remoteSay || turn.remoteLine || line.textContent;
        const options = (turn.choices || turn.replies || []).slice(0,4);
        if (options.length) {
          options.forEach((o, i) => {
            const b = element('button', 'sl-choice sl-hotspot-active', actions, o.label || o.heroSay || o.sendText || (Array.isArray(o) ? o[0] : o));
            b.type = 'button';
            b.dataset.screenlifeChoice = String(i);
          });
          actions.querySelector('button')?.focus?.({ preventScroll:true });
          const selected = options[await wait('choice')];
          actions.textContent = '';
          line.textContent = selected.heroSay || selected.sendText || selected.label || line.textContent;
          await beat(500);
          line.textContent = selected.remoteReply || selected.response || selected.reply || selected.replyBeats?.join(' ') || selected[1] || line.textContent;
        }
        await beat(1300);
      }
      await next('挂断', actions, {required:true});
      try { globalThis.riverLabVoiceover?.stop?.('facetime'); } catch { /* ignore */ }
      const sec = Math.floor((Date.now() - started) / 1000);
      const duration = [Math.floor(sec / 60), sec % 60].map(n => String(n).padStart(2, '0')).join(':');
      record('call', { dir: 'out', text: `[FaceTime 视频通话 ${duration}]` }, caller);
      if (spec.id) (career.answeredThreads ||= {})[`call-${spec.id}`] = true;
      cameraCleanup?.();
    }
    async function call(spec) {
      if (!phone?.startIncomingCall || !viewport) return inlineCall(spec);
      showPage('facetime', '');
      layer.hidden = true;
      shell.classList.add('sl-native-call');
      delegated = true;
      let observer;
      const tagged = new Map();
      const tagNativeButtons = () => {
        for (const b of viewport.querySelectorAll('[data-call="accept"],[data-call="end"],[data-call="decline"],[data-say]')) {
          if (tagged.has(b)) continue;
          if (b.dataset.call === 'end' && b.closest('.pa-controls') && viewport.querySelector('.pa-call-pills')) continue;
          const isChoice = b.hasAttribute('data-say') || b.dataset.call === 'decline';
          if (b.dataset.call === 'accept') b.setAttribute('data-screenlife-choice','0');
          const key = isChoice ? 'data-screenlife-choice' : 'data-screenlife-next';
          if (b.hasAttribute(key)) continue;
          tagged.set(b, key);
          b.setAttribute(key, isChoice ? (b.dataset.say ?? '1') : '');
          b.classList.add('sl-hotspot-active');
        }
      };
      nativeCleanup = () => {
        observer?.disconnect();
        tagged.forEach((attr, button) => {
          button.removeAttribute(attr);
          if (button.dataset.call === 'accept') button.removeAttribute('data-screenlife-choice');
          button.classList.remove('sl-hotspot-active');
        });
        layer.hidden = false;
        shell.classList.remove('sl-native-call');
        nativeCleanup = null;
      };
      const ended = wait('call');
      const thisCall = pending;
      const onComplete = () => { if (!settled && pending === thisCall) wake(); };
      let started;
      try {
        started = phone.startIncomingCall(spec, { onComplete });
        tagNativeButtons();
        if (globalThis.MutationObserver) {
          observer = new MutationObserver(tagNativeButtons);
          observer.observe(viewport, { childList: true, subtree: true });
        }
      } catch (error) {
        onComplete();
        await ended;
        nativeCleanup?.();
        throw error;
      }
      if (started === false) onComplete();
      await ended;
      nativeCleanup?.();
      if (started === false) await inlineCall(spec);
    }
    async function lock(step) {
      const dateStr = step.dateLabel || seqSpec.dateLabel || (stageKey === '1-1' ? '2月11日 星期三' : stageKey === '1-2' ? '3月18日 星期三' : '');
      if (currentPage !== 'lock') {
        const bgStyle = stageKey === '1-1'
          ? ` style="background-image:linear-gradient(180deg,rgba(8,12,20,.62),rgba(6,8,14,.84)),url('assets/photos/sgv_99ranch_rain.jpg')"`
          : '';
        showPage('lock', `<section class="sl-lock ios-lock"${bgStyle}><div class="lock-top">${dateStr ? `<div class="lock-date">${esc(dateStr)}</div>` : ''}<div class="sl-lock-clock lock-clock"></div></div>
          <div class="sl-notifications" role="log"></div>
          <div class="sl-lock-foot"><span class="sl-lock-circle" aria-hidden="true">${uiIcon('bolt')}</span><button type="button" class="sl-unlock" data-screenlife-next></button><span class="sl-lock-circle" aria-hidden="true">${uiIcon('video')}</span></div></section>`);
      }
      const clock = layer.querySelector('.sl-lock-clock');
      const lockClockVal = step.clock || seqSpec.clock || seqSpec.time || activeClock || '21:41';
      if (step.clock || !clock.textContent) clock.textContent = lockClockVal;
      if (step.clock) syncClock(step.clock);
      const notice = element('div', 'sl-notice', layer.querySelector('.sl-notifications'));
      notice.innerHTML = noticeMarkup(step);
      notifications.push(step);
      const whoLock = normalizeContactName(step.contact || step.title);
      const hasFollowupSeedOrIncoming = steps.slice(index + 1).some(s => {
        const k = aliases[s?.kind] || s?.kind;
        if (normalizeContactName(s?.contact || '') !== whoLock) return false;
        if (k === 'incoming') return true;
        if (k === 'open_thread' && Array.isArray(s?.seedHistory)) {
          return s.seedHistory.some(seed => normMsgText(seed?.text) === normMsgText(step.body || step.preview));
        }
        return false;
      });
      if ((!step.app || step.app === 'msg') && !hasFollowupSeedOrIncoming) {
        record('push', { dir:'in', text:step.body || step.preview, attach:step.attach, time:step.time || activeClock, unread:true }, whoLock, false);
      }
      if (!quiet) sound?.play?.('ios_notif');
      const unlock = layer.querySelector('.sl-unlock');
      const more = steps[index + 1]?.kind === 'lock_push';
      unlock.textContent = more ? '查看通知' : '向上轻扫或点击解锁';
      unlock.hidden = more;
      if (more) await beat(step.holdMs ?? 1250);
      else await activate(unlock);
    }
    async function banner(step) {
      if (!currentPage) thread(step.contact);
      const b = element('button', 'sl-notice sl-banner', layer);
      b.type = 'button';
      b.dataset.bannerAction = '1';
      b.setAttribute('data-screenlife-next', '');
      b.innerHTML = noticeMarkup(step) + `${/语音/.test(step.preview || step.body || '') ? '<span class="sl-wave" aria-label="语音消息">▂ ▅ ▃ ▇ ▄ ▆ ▂ ▅ ▃</span>' : ''}<em>${esc(step.ctaLabel || '点按查看 →')}</em>`;
      const who = normalizeContactName(step.contact || step.title);
      notifications.push(step);
      // Only persist banner text into chatLog if there is NO real incoming step for this contact later in the sequence,
      // preventing notification summaries from duplicating or conflicting with the actual message bubble!
      const hasFollowupIncoming = steps.slice(index + 1).some(s => {
        const k = aliases[s?.kind] || s?.kind;
        return k === 'incoming' && normalizeContactName(s?.contact || '') === who;
      });
      if ((!step.app || step.app === 'msg') && !hasFollowupIncoming && (step.preview || step.body)) {
        record('banner-msg', { dir: 'in', text: step.preview || step.body, unread: false }, who, false);
      }
      if (!quiet) sound?.play?.('ios_notif');
      // Visually glide the indicator toward the banner without blocking the user's first click.
      try {
        const bounds = layer.getBoundingClientRect();
        const box = b.getBoundingClientRect();
        if (bounds.width > 0 && box.width > 0) {
          const duration = fast || reduced ? 0 : 280;
          cursor.style.transitionDuration = `${duration}ms,${duration}ms,${Math.min(duration, 100)}ms`;
          cursor.style.left = `${box.left - bounds.left + box.width / 2}px`;
          cursor.style.top = `${box.top - bounds.top + box.height / 2}px`;
        }
      } catch { /* ignore in mock DOM */ }
      if (step.autoAdvance && !step.hotspot) {
        await readingBeat();
      } else {
        // Mirror a clear bottom action pill in .sl-actions alongside the top banner so players looking
        // at the bottom composer/chat area never think the screen froze!
        let mirrorBtn = null;
        if (actions) {
          mirrorBtn = element('button', 'sl-next sl-hotspot-active', actions, step.ctaLabel || '点按查看通知 →');
          mirrorBtn.type = 'button';
          mirrorBtn.dataset.bannerAction = '1';
          mirrorBtn.setAttribute('data-screenlife-next', '');
        }
        try {
          await activate(b);
        } finally {
          mirrorBtn?.remove();
        }
      }
      if (!fast && !reduced && b.classList) {
        b.classList.add('sl-banner-exit');
        await new Promise(r => { const t = setTimeout(r, 140); t.unref?.(); });
      }
      b.remove();
      if (who && step.autoOpenThread !== false) thread(who, '');
    }
    async function ghost(step) {
      thread(step.contact);
      const cycles = Math.max(1, Math.floor(step.cycles ?? 2));
      const pulse = step.durationMs == null ? 1600 : Math.max(0, step.durationMs) / (cycles + (cycles - 1) * .375 + .2);
      if (step.caption) captionLine.textContent = step.caption;
      for (let i = 0; i < cycles; i++) {
        guard();
        const dots = typing();
        await beat(pulse);
        dots.remove();
        if (i + 1 < cycles) await beat(pulse * .375);
      }
      await beat(pulse * .2);
    }
    async function safari(step) {
      sheet('safari', 'Safari', `<div class="sl-address" aria-label="搜索栏"></div><ul class="sl-suggestions"></ul>`);
      const field = layer.querySelector('.sl-address');
      const suggestions = layer.querySelector('.sl-suggestions');
      const typed = step.query || step.typedQuery || '';
      await tapCursor(field);
      const final = step.finalQuery ?? typed;
      await edit(field, Array.from(typed)[0] || '', 65);
      for (const suggestion of step.autofill || []) element('li', '', suggestions, suggestion);
      await edit(field, typed);
      await beat(650);
      if (step.eraseQuery && typed.endsWith(step.eraseQuery)) {
        await edit(field, typed.slice(0, -step.eraseQuery.length), 35);
      }
      await edit(field, final, 58);
      field.classList.remove('sl-editing');
      suggestions.remove();
      const results = element('ul', 'sl-results', layer.querySelector('.sl-content'));
      for (const result of step.results || (step.resultTitle ? [{domain:step.url,title:step.resultTitle,snippet:step.resultSnippet}] : [])) {
        const row = element('li', result.highlight ? 'sl-highlight' : '', results);
        element('small', '', row, result.domain || result.url);
        element('b', '', row, result.title);
        element('p', '', row, result.snippet);
      }
      await next(step.ctaLabel);
    }
    async function notes(step) {
      showPage('notes', `<section class="pa-page pa-notes sl-page sl-notes"><header class="pa-page-nav"><span class="pa-back" aria-hidden="true">‹ 主屏幕</span></header><h2>备忘录</h2>
        <div class="pa-scroll sl-content"><article><small>置顶 · 我的 iPhone</small><h3>${esc(step.title)}</h3><div class="sl-notes-body"></div></article></div><footer class="sl-actions"></footer></section>`);
      const content = layer.querySelector('.sl-notes-body') || layer.querySelector('.sl-content');
      const rows = (step.lines || step.items || []).map(item => {
        const row = element('div', 'sl-note-row', content);
        element(item.crossed ? 's' : 'span', '', row, typeof item === 'string' ? item : item.text);
        return row;
      });
      await beat(550);
      const strike = rows[step.strikeIndex];
      if (strike) strike.innerHTML = `<s>${esc(strike.textContent)}</s>`;
      if (step.appendLine) {
        await beat(350);
        const line = element('div', 'sl-note-row', content);
        content.scrollTop = content.scrollHeight;
        await edit(line, step.appendLine);
        line.classList.remove('sl-editing');
      }
      const id = step.noteId || step.id || authored.notes?.find(n => n.title === step.title)?.id || step.title || idFor('note');
      const previous = career.phoneNotes?.[id];
      const inputLines = step.lines || step.items || previous?.lines || [];
      const lines = inputLines.map((item, i) => ({ ...(typeof item === 'string' ? {text:item} : item),
        crossed: i === step.strikeIndex || Boolean(item.crossed) }));
      if (step.appendLine && !lines.some(l => l.text === step.appendLine)) lines.push({text:step.appendLine});
      (career.phoneNotes ||= {})[id] = {id, title:step.title || '备忘录', lines};
      await next(step.ctaLabel);
    }
    async function mail(step) {
      showPage('mail', `<section class="pa-page pa-mail sl-page sl-mail"><header class="pa-page-nav"><span class="pa-back" aria-hidden="true">‹ 主屏幕</span></header><h2>收件箱</h2>
        <nav class="pa-mail-folders" aria-hidden="true"><button type="button" aria-pressed="true" disabled>收件箱</button><button type="button" aria-pressed="false" disabled>归档</button><button type="button" aria-pressed="false" disabled>废纸篓</button></nav>
        <div class="pa-scroll sl-content"><article class="pa-letter"><h3>${esc(step.subject)}</h3><small>${esc(step.from)} · ${esc(step.time || '刚刚')} → Justin</small>
        ${(step.bodyLines || (step.body ? [step.body] : [])).map(line => `<p>${esc(line)}</p>`).join('')}</article></div><footer class="sl-actions"></footer></section>`);
      const content = layer.querySelector('.pa-letter') || layer.querySelector('.sl-content');
      if (step.actionKind === 'trash') currentPage = 'trash';
      await glideCursor(72, 82, { jitter:!!step.hesitateJitter });
      if (step.hesitateJitter) await beat(650);
      const action = step.actionKind || 'archive';
      const label = step.actionLabel || step.ctaLabel || ({sign:'签署协议', trash:'移至废纸篓', open_photo:'查看附件'}[action] || '归档');
      if (step.autoAdvance && !step.hotspot && action !== 'sign') await readingBeat();
      else await next(label, content, {className:'sl-mail-action', required:true});
      const id = step.mailId || step.id || authored.mail?.find(m => m.subject === step.subject)?.id || step.subject || idFor('mail');
      const message = {id, from:step.from, subject:step.subject, body:(step.bodyLines || [step.body]).join('\n'), signed:action === 'sign' || career.phoneMail?.[id]?.signed};
      (career.phoneMail ||= {})[id] = message;
      (career.mailRead ||= {})[id] = true;
      (career.mailFolders ||= {})[id] = action === 'trash' ? 'trash' : ['archive','sign'].includes(action) ? 'archive' : 'inbox';
      if (step.actionKind === 'open_photo' && step.photoSrc) {
        sheet('photo', '邮件附件', `<img src="${esc(step.photoSrc)}" alt="${esc(step.subject)}">`);
        await next('完成');
      } else if (step.actionKind === 'trash' || !step.actionKind || step.actionKind === 'archive') {
        content.classList.add('sl-discard');
        await beat(360);
      } else if (step.actionKind === 'sign') {
        element('p', 'sl-note-row', content, '已签署 · Justin');
        content.scrollTop = content.scrollHeight;
        await beat(650);
      }
    }
    async function alarms(step) {
      sheet('clock', '时钟', '<h2>闹钟</h2>');
      const content = layer.querySelector('.sl-content');
      const alarms = (step.alarms || []).filter(a => !a.focusMode);
      const focusAlarm = step.alarms?.find(a => a.focusMode);
      const hasFocus = Boolean(step.dndLabel || focusAlarm);
      for (const alarm of alarms) {
        const known = authored.alarms?.find(a => a.time === alarm.time && (a.label === alarm.label
          || (a.label && alarm.label && (a.label.includes(alarm.label) || alarm.label.includes(a.label)))));
        const id = alarm.id || known?.id || `${alarm.time}|${alarm.label}`;
        const on = career.alarmSwitches?.[id] ?? Boolean(alarm.toggleOff || alarm.on);
        const row = element('div', `sl-alarm ${on ? 'sl-on' : ''}`, content);
        row.innerHTML = `<div><b>${esc(alarm.time)}</b>${esc(alarm.label)}</div>`;
        const toggle = element('button', 'sl-switch', row);
        toggle.type = 'button';
        toggle.setAttribute('role','switch');
        toggle.setAttribute('aria-label',alarm.label);
        toggle.setAttribute('aria-checked',String(on));
        const to = alarm.toggleOff ? false : alarm.toggleTo;
        if (typeof to === 'boolean') {
          if (hasFocus) await tapCursor(toggle);
          else await activate(toggle);
          row.classList.toggle('sl-on', to);
          toggle.setAttribute('aria-checked',String(to));
        }
        (career.phoneAlarms ||= {})[id] = {id, label:alarm.label, time:alarm.time};
        (career.alarmSwitches ||= {})[id] = to ?? on;
      }
      if (hasFocus) {
        const focus = element('div', 'sl-focus', content);
        focus.innerHTML = `<span>☾ 勿扰模式<small>${esc(step.dndLabel || focusAlarm.label)}</small></span>`;
        const toggle = element('button', 'sl-switch', focus);
        toggle.type = 'button';
        toggle.setAttribute('role','switch');
        toggle.setAttribute('aria-label','切换勿扰模式');
        toggle.setAttribute('aria-checked',String(quiet));
        focus.classList.toggle('sl-on', quiet);
        for (const n of notifications.slice(-2)) element('div', 'sl-quiet-preview', content, [n.title || n.contact, n.preview || n.body].filter(Boolean).join(' · '));
        await activate(toggle);
        quiet = step.focusOn ?? focusAlarm?.toggleTo ?? true;
        (career.alarmSwitches ||= {}).focus = quiet;
        focus.classList.toggle('sl-on', quiet);
        toggle.setAttribute('aria-checked',String(quiet));
        layer.classList.toggle('sl-focus-enabled', quiet);
      }
      await beat(550);
      if (step.ctaLabel) await next(step.ctaLabel, actions, { required: true });
    }
    async function photo(step) {
      sheet('photo', '照片', `<figure class="sl-photo-frame"><img src="${esc(step.src)}" alt="${esc(step.caption)}"></figure>
        <p>${esc(step.caption)}</p>`);
      const photo = layer.querySelector('.sl-photo-frame');
      const pct = n => `${Math.min(100, Math.max(0, Number(n) || 0))}%`;
      const parseCoord = v => (v == null ? undefined : Number(String(v).replace('%', '')) || 50);
      const [x = parseCoord(step.focusX) ?? 50, y = parseCoord(step.focusY) ?? 50] = step.zoomOrigin || [];
      photo.style.setProperty('--x', pct(x));
      photo.style.setProperty('--y', pct(y));
      await beat(550);
      photo.classList.add('sl-zoom');
      await beat(840);
      const content = layer.querySelector('.sl-content');
      if (step.callout) {
        element('p', 'sl-callout', content, step.callout);
        content.scrollTop = content.scrollHeight;
      }
      await next(step.ctaLabel);
    }
    async function pay(step) {
      showPage('pay', `<section class="pa-page pa-wallet pa-chase-theme sl-page sl-pay"><header class="pa-page-nav"><span class="pa-back" aria-hidden="true">‹ 主屏幕</span></header><h2>Chase · Zelle®</h2>
        <div class="pa-scroll sl-content"><article class="pa-debit pa-chase-card"><div class="pa-chase-top"><b>${esc(step.cardLabel || 'CHASE TOTAL CHECKING (...4092)')}</b><i class="pa-chase-mark">${appIcon('chase')}</i></div>
          <div class="pa-chase-pills"><span>Pay &amp; transfer</span><span>Zelle® Instant</span></div></article>
          <div class="ch-chase-sheet"><div class="ch-zelle-row"><span>收款人</span><b>${esc(step.payee)}</b></div><div class="ch-zelle-row"><span>项目</span><span>${esc(step.title)}</span></div><div class="ch-zelle-row"><span>金额</span><b class="sl-amount">${esc(currency(step.amount))}</b></div></div></div><footer class="sl-actions"></footer></section>`);
      await next(step.ctaLabel || `确认支付 ${currency(step.amount)}`, layer.querySelector('.sl-content'), {className:'sl-pay-confirm', required:true});
      const who = normalizeContactName(step.payee || contact);
      const key = `${stageKey}|${who}`;
      const already = career.chatLog?.[key]?.some(ev => ev.screenlifeId === idFor('transfer'));
      const content = layer.querySelector('.sl-content');
      const payment = !already && step.billId ? onPayBill?.(step.billId) : undefined;
      if (payment === false || payment?.ok === false) {
        element('p', 'sl-callout', content, '付款未完成');
        await next('继续');
        return;
      }
      guard();
      record('transfer', { dir: 'out', attach: { type: 'transfer', service: 'Chase · Zelle®', amount: step.amount, title: step.title, done: true }, status: '已转账' }, who);
      element('div', 'sl-check', content, '✓').setAttribute('aria-label', '支付成功');
      sound?.play?.('ios_pay');
      await beat(720);
    }
    async function wallet(step) {
      const ferry = step.kindType === 'ferry';
      const event = ['event','vip'].includes(step.kindType);
      const skin = /HCL|HUSTLER/i.test(step.carrier) ? 'hcl' : step.kindType === 'vip' ? 'vip' : event ? 'event' : ferry ? 'ferry' : 'flight';
      const id = step.passId || step.id || `${stageKey}-${step.from}-${step.to}`;
      const fields = [[event ? '入场通道' : ferry ? '登船口' : '登机口', step.gate], ['座位', step.seat], [event ? '入场时间' : ferry ? '登船时间' : '登机时间', step.boarding]];
      sheet('wallet', '钱包', `<article class="sl-pass sl-pass-${skin}"><header class="sl-pass-head"><b>${esc(step.carrier)}</b>
        <small>${event ? step.code || '参赛凭证' : ferry ? '渡轮船票' : '登机牌'}</small></header><div class="sl-airports">
        <div><b>${esc(step.from)}</b><small>${esc(step.fromCity)}</small></div><span>→</span>
        <div><b>${esc(step.to)}</b><small>${esc(step.toCity)}</small></div></div><div class="sl-pass-fields">
        ${fields.map(([label, val]) => `<div><small>${label}</small><b>${esc(val || '—')}</b></div>`).join('')}</div>
        <div class="sl-code"><b class="sl-pass-holder">${esc(step.holder || 'JUSTIN')}</b>${qrSvg(`${id}|${step.from}|${step.to}|${step.seat || ''}`, { size: 100, title: '乘客凭证' })}</div></article>`);
      await next(step.ctaLabel || '添加至钱包', layer.querySelector('.sl-content'), {className:'sl-pass-add', required:true});
      (career.walletPasses ||= {})[id] = { ...step, id, passId: id, stageId: stageKey };
      sound?.play?.('ios_pay');
    }
    async function forum(step) {
      const id = step.id || step.threadTitle || idFor('forum');
      const post = { ...step, forum:step.forum || 'TwoPlusTwo', threadTitle:step.threadTitle || '牌局讨论' };
      sheet('forum', 'Safari', forumThreadMarkup(post));
      const comments = layer.querySelector('.pa-forum-comments');
      if (step.composeReply) {
        const draft = element('div', 'sl-forum-draft', comments.parentNode);
        draft.setAttribute('aria-label', '回复草稿');
        await glideCursor(draft);
        await edit(draft, step.composeReply, 38, true);
        draft.classList.remove('sl-editing');
      }
      await next(step.ctaLabel || '发布战书 · Lock $300K Escrow', comments.parentNode, {className:'sl-forum-submit', required:true});
      (career.forumThreads ||= {})[id] = { ...post, posted:true };
      element('small', 'pa-posted', comments.parentNode, '已发布');
      await beat(460);
    }

    async function staking(step) {
      const amount = n => typeof n === 'number' ? currency(n) : n;
      const rows = (step.rows || []).map(r => `<tr><th scope="row">${esc(r.holder)}</th><td>${esc(r.pct)}${String(r.pct).endsWith('%') ? '' : '%'}</td><td>${esc(amount(r.amount))}</td><td>${esc(r.status)}</td></tr>`).join('');
      sheet('staking', 'Action Staking', `<article class="sl-escrow"><h2>${esc(step.title || '股份托管单')}</h2>
        <small>托管总额</small><strong>${esc(amount(step.totalAmount))}</strong>
        <table><thead><tr><th>持有人</th><th>份额</th><th>金额</th><th>状态</th></tr></thead><tbody>${rows}</tbody></table>
        <p>${esc([].concat(step.terms || []).join('\n'))}</p><div class="sl-signature"></div></article>`);
      const line = layer.querySelector('.sl-signature');
      await next(step.ctaLabel || '签名确认 · Justin', line, {className:'sl-sign-action', required:true});
      line.innerHTML = '<svg viewBox="0 0 154 50" role="img" aria-label="Justin"><path pathLength="1" d="M5 36Q3 52 20 42Q32 32 37 6Q44 -2 27 17L12 25 M35 27Q25 48 40 32L48 22Q36 46 49 34L57 26Q76 13 62 23Q54 28 61 31Q69 37 52 40L68 34Q82 23 87 9Q92 2 81 20Q62 47 83 33L91 25Q80 44 96 33L107 23L101 34Q123 10 115 27Q101 44 123 33L147 29 M70 22L92 18 M95 17L96 16"/></svg><b>已签署</b>';
      (career.stakingSheets ||= {})[step.id || idFor('ledger')] = {...step, title:step.title || '股份托管单', signedBy:'Justin'};
      sound?.play?.('ios_type');
      await beat(1100);
    }

    async function clip(step) {
      sheet('clip', 'ReefTok', `<div class="sl-enclosure">${attachmentMarkup({ ...step, type: 'video_clip' })}</div>`);
      await next(step.ctaLabel);
    }
    async function sideChat(step) {
      thread(step.dmContact, step.statusSub || '');
      const pip = element('figure', 'sl-pip', layer.querySelector('.sl-thread'));
      const caller = step.pipCaller || '老妈';
      pip.innerHTML = cameraMarkup(caller, 160, 190) +
        `<figcaption><b>FaceTime · ${esc(caller)}</b>${esc(step.pipLine)}</figcaption>`;
      startCamera(pip, caller, step);
      try {
        await receive(step.dmBeats || [], null, step.typingMs, 'dm');
        if (step.choices?.length) await choose(step);
        else await next(step.ctaLabel);
      } finally {
        cameraCleanup?.();
        pip.remove();
      }
    }
    async function outgoing(step, erase = false) {
      thread(step.contact);
      await tapCursor(composer);
      if (erase) await glideCursor(composer, undefined, {ms:0,jitter:true});
      const send = layer.querySelector('.sl-send');
      if (erase && !step.notDelivered) send?.classList?.add('sl-hesitating');
      await edit(composer, erase ? step.draft : step.text, step.charMs || 76, true);
      if (erase && !step.notDelivered) {
        await glideCursor(send, undefined, { jitter:true });
        await beat(step.holdMs || 1550);
        await edit(composer, '', step.eraseMs || 52, true);
        send?.classList?.remove('sl-hesitating');
        cursor.classList.remove('sl-jitter');
      } else {
        send?.classList?.remove('sl-hesitating');
        await tapCursor(send);
        if (step.notDelivered) {
          record('not-delivered', { dir: 'out', text: step.draft, time: step.time || activeClock, status: '未送达 · Not Delivered' });
        } else {
          record('sent', { dir: 'out', text: step.text, time: step.time || activeClock });
          sound?.play?.('ios_send');
        }
        composer.textContent = '';
      }
      composer.classList.remove('sl-editing');
      await beat(step.notDelivered ? 1150 : 480);
    }
    async function instagram(step) {
      sheet('instagram', `Instagram · @${step.handle || 'sora.35mm'}`, instagramProfileMarkup(step));
      if (step.mode === 'deleted' && step.dmDraft) {
        await tapCursor('[data-ins-message]');
        sheet('instagram', `‹ @${step.handle || 'sora.35mm'}`, `<div class="sl-dead-dm"><span>⊘</span><p>无法向该用户发送消息</p><small>用户不存在 · User not found</small></div><div class="sl-input" data-placeholder="发消息…"></div>`);
        const field = layer.querySelector('.sl-input');
        await tapCursor(field);
        await edit(field, step.dmDraft, 58, true);
        await glideCursor(field, undefined, {jitter:true});
        await beat(900);
        await edit(field, '', 38, true);
        field.classList.remove('sl-editing'); cursor.classList.remove('sl-jitter');
      } else if (step.accidentalLike && step.posts?.length) {
        const post = step.posts[0], gridPhoto = layer.querySelector('[data-ins-post="0"]');
        const count = Number(String(post.likes || '318').replaceAll(',',''));
        const reaction = element('div', 'sl-like-count', layer.querySelector('.sl-content'));
        reaction.innerHTML = `<button type="button" aria-label="喜欢照片">♥</button><b>${count} 次赞</b>`;
        await tapCursor(gridPhoto); await tapCursor(gridPhoto);
        const heart = element('span', 'sl-like-pop', gridPhoto, '♥');
        reaction.querySelector('button').classList.add('sl-liked');
        reaction.querySelector('button').setAttribute('aria-label','取消赞');
        reaction.querySelector('b').textContent = `${count + 1} 次赞`;
        await glideCursor(gridPhoto, undefined, {ms:0,jitter:true});
        await beat(420);
        await tapCursor(reaction.querySelector('button'));
        heart.remove(); reaction.querySelector('button').classList.remove('sl-liked');
        reaction.querySelector('b').textContent = `${count} 次赞`;
      }
      await next(step.ctaLabel);
    }
    async function hesitateCall(step) {
      showPage('hesitate-call', `<section class="sl-page sl-hesitate-call"><header class="sl-nav">FaceTime</header><div class="sl-content">${renderSlAvatar(step.contact || '老妈', 'sl-avatar')}<h2>${esc(step.contact || '老妈')}</h2><p>FaceTime 联系人</p><figure class="sl-self-preview">${cameraMarkup('我',240,300)}</figure><button type="button" class="sl-call-green">📹 FaceTime 视频通话</button></div><footer class="sl-actions"></footer></section>`);
      startCamera(layer.querySelector('.sl-self-preview'), '我', {self:true,selfPreset:step.selfPreset || 'hero_plane',mood:'worried'});
      await glideCursor('.sl-call-green', undefined, {jitter:true});
      await beat(1100);
      await next(step.ctaLabel || '取消', actions, {hover:true,className:'sl-cancel'});
    }
    async function flight(step) {
      sheet('flight', 'Flighty', flightTrackerMarkup(step));
      const map = layer.querySelector('.pa-flight-map');
      for (const progress of [0,.26,.52,step.progress ?? .78]) {
        const point = flightPoint(progress), box = map?.getBoundingClientRect?.(), bounds = layer.getBoundingClientRect?.();
        const px = bounds?.width > 0 && box?.width > 0 ? (box.left-bounds.left+point.x/320*box.width)/bounds.width*100 : 25 + progress * 50;
        const py = bounds?.height > 0 && box?.height > 0 ? (box.top-bounds.top+point.y/210*box.height)/bounds.height*100 : 48;
        await glideCursor(px, py, {ms:320});
      }
      await next(step.ctaLabel, actions, {hover:true});
    }
    async function selfie(step) {
      showPage('selfie', `<section class="sl-page sl-selfie"><header class="sl-nav">相机 · 照片</header><div class="sl-viewfinder">${cameraMarkup('我',360,460)}<img class="sl-rear-photo" src="${esc(step.rearPhoto)}" alt="舷窗外的太平洋晨曦" hidden><i class="sl-focus-square" hidden></i></div><div class="sl-camera-controls"><button type="button" class="sl-flip">↻ 翻转镜头</button><button type="button" class="sl-shutter" aria-label="拍照"></button><span>1×</span></div><footer class="sl-actions"></footer></section>`);
      startCamera(layer.querySelector('.sl-viewfinder'), '我', {self:true,selfPreset:step.selfPreset || 'hero_plane'});
      await beat(550);
      await tapCursor('.sl-flip');
      const finder = layer.querySelector('.sl-viewfinder');
      finder.classList.add('sl-flipping'); await beat(180);
      cameraCleanup?.(); finder.querySelector('.sl-camera').hidden = true;
      finder.querySelector('img').hidden = false; finder.querySelector('.sl-focus-square').hidden = false;
      finder.classList.remove('sl-flipping'); await beat(320);
      await tapCursor('.sl-shutter');
      const flash = element('div', 'sl-shutter-flash', finder);
      sound?.play?.('button'); await beat(160); flash.remove();
      await next(step.ctaLabel);
    }
    async function composePost(step) {
      showPage('ins-compose', `<section class="sl-page sl-instagram"><header class="sl-compose-nav"><button type="button" class="sl-ins-back">‹ 返回</button><b>新帖子</b><button type="button" class="sl-ins-share">分享</button></header><div class="sl-content"><img class="sl-post-photo" src="${esc(step.photo)}" alt="准备发布的照片"><div class="sl-filters"><span>原图</span><span>冷调</span><span>胶片</span></div><div class="sl-input" data-placeholder="添加说明…"></div></div><footer class="sl-actions"></footer></section>`);
      const input = layer.querySelector('.sl-input');
      await tapCursor(input); await edit(input, step.draftCaption, 58, true);
      input.classList.remove('sl-editing');
      await glideCursor('.sl-ins-share', undefined, {jitter:true}); await beat(850);
      await tapCursor('.sl-ins-back');
      actions.classList.add('sl-discard-sheet');
      element('p', '', actions, '放弃这条帖子？');
      await next('放弃发布（不保存草稿）', actions, {hover:true,className:'sl-destructive'});
    }
    async function reefScroll(step) {
      const clips = step.clips || [];
      showPage('reeftok', `<section class="sl-page sl-reeftok"><header class="sl-nav">ReefTok · 推荐</header><div class="sl-reel-viewport"><div class="sl-reel-track">${clips.map((clip,i) => `<article class="sl-reel"><img src="${esc(clip.src || clip.photo || (i ? 'assets/photos/taipei_raohe_lanterns.jpg' : 'assets/photos/wspt_feature_lights.jpg'))}" alt=""><div class="sl-reel-rail"><span>♥<small>${esc(clip.likes || '18.3K')}</small></span><span>●<small>评论</small></span></div><div class="sl-reel-copy"><b>${esc(clip.author)}</b><p>${esc(clip.desc)}</p><span class="sl-wave">▂ ▅ ▃ ▇ ▄ ▆ ▂ ▅</span></div></article>`).join('')}</div></div><footer class="sl-actions"></footer></section>`);
      await beat(700); await glideCursor(52, 76); await glideCursor(48, 26, {ms:430});
      if (clips.length > 1) layer.querySelector('.sl-reel-track').style.transform = 'translateY(-100%)';
      await beat(550); await next(step.ctaLabel);
    }
    async function choiceTree(step) {
      if (step.clock || step.time) syncClock(step.clock || step.time);
      if (step.bgRoom || step.sceneShift) emitSceneShift(step.bgRoom || step.sceneShift, step.city);
      const targetWho = normalizeContactName(step.contact || contact || 'Danny');
      const chatKey = `${stageKey}|${targetWho}`;
      if (!career.seenScreenlife?.[seqId] && Array.isArray(career.chatLog?.[chatKey])) {
        const treePrefix = `${seqId}/${index}/tree-`;
        career.chatLog[chatKey] = career.chatLog[chatKey].filter(row => !(
          row?.screenlifeSequence === seqId && String(row.screenlifeId || '').startsWith(treePrefix)
        ));
      }
      thread(step.contact, step.statusSub || '');
      cursor.classList.add('sl-cursor-hidden');
      const nodes = step.nodes || {};
      let nodeId = step.startNode || 'root';
      let depth = 0;
      while (nodeId && nodes[nodeId] && depth++ < 16) {
        guard();
        fast = false;
        const node = nodes[nodeId];
        if (node.clock || node.time) syncClock(node.clock || node.time);
        if (node.sceneShift) emitSceneShift(node.sceneShift, node.city || step.city);
        if (node.bgmCue) {
          music?.playDirectorCue?.(node.bgmCue, { hardCut: Boolean(node.hardCutBgm), stemStage: node.stemStage });
        } else if (Number.isFinite(node.stemStage)) {
          music?.setCueStemStage?.(node.stemStage);
        }
        if (node.beats?.length || node.attach) {
          await receive(node.beats || [], node.attach, node.typingMs ?? 1120, `tree-${nodeId}`);
        }
        if (node.recallBubble) {
          fast = false;
          const temp = element('div', 'sl-bubble', log, node.recallBubble);
          scrollLog();
          if (!quiet) sound?.play?.('ios_recv');
          await beat(node.recallHoldMs ?? 1350);
          temp.remove();
          element('div', 'sl-recall', log, `“${step.contact}” 撤回了一条消息`);
          scrollLog();
          await beat(650);
          if (node.afterRecallBeats?.length) {
            await receive(node.afterRecallBeats, null, 1080, `tree-${nodeId}-after-recall`);
          }
        }
        const choices = (node.choices || []).slice(0, 4);
        if (!choices.length) break;
        cursor.classList.add('sl-cursor-hidden');
        choices.forEach((ch, i) => {
          const b = element('button', 'sl-choice sl-hotspot-active', actions, cleanDirectChoiceLabel(ch.label || ch.sendText));
          b.type = 'button';
          b.setAttribute('data-screenlife-choice', String(i));
        });
        scrollLog();
        globalThis.requestAnimationFrame?.(scrollLog);
        const pick = await wait('choice');
        fast = false;
        actions.textContent = '';
        scrollLog();
        const ch = choices[pick];
        if (!ch) break;
        if (depth > 1) bumpClock(1);
        let lastSentText = '';
        if (!ch.leaveUnread) {
          const sentList = Array.isArray(ch.sendBeats) && ch.sendBeats.length
            ? ch.sendBeats
            : [cleanDirectChoiceLabel(ch.sendText || ch.label)];
          lastSentText = sentList.at(-1) || '';
          for (const [si, txt] of sentList.entries()) {
            record(`tree-${nodeId}-out-${si}`, { dir: 'out', text: txt, time: activeClock, status: '已送达' });
            sound?.play?.('ios_send');
            if (si + 1 < sentList.length) await beat(computeBurstGapMs(txt, si, 'Justin', { capMs: 420 }));
          }
        }
        if (ch.effects) {
          const effKey = `${seqId}/${index}/${nodeId}/${pick}`;
          const applied = (career.screenlifeEffectsApplied ||= {});
          if (!applied[effKey]) {
            applied[effKey] = true;
            onEffect?.(ch.effects);
          }
        }
        if (ch.bgmCue) {
          music?.playDirectorCue?.(ch.bgmCue, { hardCut: Boolean(ch.hardCutBgm), stemStage: ch.stemStage });
        } else if (Number.isFinite(ch.stemStage)) {
          music?.setCueStemStage?.(ch.stemStage);
        }
        await beat(computeReadPauseMs(lastSentText, contact, { capMs: 1150 }));
        if (ch.recallBubble) {
          fast = false;
          if (isCarrierSmsContact(contact)) {
            await beat(760);
          } else {
            const dots = typing();
            await beat(980);
            await dismissTyping(dots);
          }
          const temp = element('div', 'sl-bubble', log, ch.recallBubble);
          scrollLog();
          if (!quiet) sound?.play?.('ios_recv');
          await beat(1380);
          temp.remove();
          element('div', 'sl-recall', log, `“${step.contact}” 撤回了一条消息`);
          scrollLog();
          await beat(680);
        }
        if (ch.tapbackOnLastOut) {
          const hist = career.chatLog?.[`${stageKey}|${contact}`] || [];
          const lastOutEv = [...hist].reverse().find(r => r.dir === 'out');
          if (lastOutEv) lastOutEv.tapback = ch.tapbackOnLastOut;
          const lastOutDom = [...(log?.querySelectorAll('.sl-msg-row.sl-out .sl-bubble') || [])].at(-1);
          if (lastOutDom && !lastOutDom.querySelector('.ch-tapback-pill')) {
            const pill = element('i', 'ch-tapback-pill', lastOutDom, ch.tapbackOnLastOut);
            pill.setAttribute('aria-label', '表情回应');
            if (!quiet) sound?.play?.('ios_tap');
          }
        }
        if (ch.replyBeats?.length || ch.replyAttach) {
          fast = false;
          bumpClock(1);
          await receive(ch.replyBeats || [], ch.replyAttach, ch.typingMs ?? 1120, `tree-${nodeId}-reply-${pick}`);
        }
        if (ch.endChat || !ch.nextNode) break;
        nodeId = ch.nextNode;
      }
      fast = false;
      cursor.classList.add('sl-cursor-hidden');
      if (!step.autoEnd) {
        await next(step.endCtaLabel || '收起手机 · 继续 →', actions, { required: true });
      }
    }

    async function customCh1View(step) {
      if (step.clock || step.time) syncClock(step.clock || step.time);
      if (step.bgRoom || step.sceneShift) emitSceneShift(step.bgRoom || step.sceneShift, step.city);
      let mod = null;
      try {
        mod = await import('./screenlife-ch1-views.mjs');
      } catch { /* fallback below when art module not yet loaded */ }
      if (mod && typeof mod.renderCh1ScreenlifeView === 'function') {
        const handled = await mod.renderCh1ScreenlifeView({
          viewKind: step.viewKind,
          step,
          layer,
          actions,
          shell,
          career,
          music,
          sound,
          voiceover,
          onEffect: eff => onEffect?.(eff),
          onPayBill: billId => onPayBill?.(billId),
          onSceneShift: emitSceneShift,
          syncClock,
          setFrameMeta,
          recordChat: (who, ev, slot = 'ch1') => record(`${step.viewKind}-${slot}`, ev, who),
          guard,
          beat,
          voiceBeat,
          resetSkip: () => { fast = false; },
        });
        if (handled !== false) return;
      }
      // Built-in interactive fallback so unit/E2E tests & headless runs always work seamlessly
      if (step.viewKind === 's3_home_hub') {
        record('s3-mom-photo', { dir: 'in', time: '17:46', attach: { type: 'photo', src: 'assets/photos/mom_sausage_balcony.jpg', alt: '阳台上挂着自灌广式腊肠' } }, '老妈');
        record('s3-mom-msg', { dir: 'in', time: '17:46', text: '今年自己灌的 放了高度汾酒。。你那边冷不冷！！' }, '老妈');
        record('s3-mom-out', { dir: 'out', time: '17:50', text: '不冷' }, '老妈');
      }
      showPage('ch1-fallback', `<section class="sl-page" style="background:#101216;color:#f5f5f7"><header class="sl-nav">${esc(step.navTitle || step.title || '手机')}</header><div class="sl-content"><p>${esc(step.fallbackSummary || step.caption || '')}</p></div><footer class="sl-actions"></footer></section>`);
      if (Array.isArray(step.fallbackChoices) && step.fallbackChoices.length) {
        step.fallbackChoices.forEach((ch, idx) => {
          const b = element('button', 'sl-choice sl-hotspot-active', actions, ch.label);
          b.type = 'button';
          b.dataset.screenlifeChoice = String(idx);
        });
        const idx = await wait('choice');
        actions.textContent = '';
        const chosen = step.fallbackChoices[idx];
        if (chosen?.effects) onEffect?.(chosen.effects);
        if (chosen?.bgmCue) music?.playDirectorCue?.(chosen.bgmCue, { hardCut: Boolean(chosen.hardCutBgm) });
      } else {
        await next(step.ctaLabel || '继续');
        if (step.exitHardCutBgm) music?.hardStop?.();
      }
    }

    async function perform(step) {
      const kind = aliases[step.kind] || step.kind;
      switch (kind) {
        case 'choice_tree': return choiceTree(step);
        case 'custom_ch1_view': return customCh1View(step);
        case 'lock_push': return lock(step);
        case 'open_thread': {
          const who = normalizeContactName(step.contact || contact || 'Danny');
          if (Array.isArray(step.seedHistory) && step.seedHistory.length) {
            const key = `${stageKey}|${who}`;
            const history = ((career.chatLog ||= {})[key] ||= []);
            const onlyCurrentSeqPushes = history.length > 0 && history.every(r => r.screenlifeSequence === seqId);
            if (onlyCurrentSeqPushes) {
              history.length = 0;
            }
            for (const [i, ev] of step.seedHistory.entries()) {
              record(`seed-${i}`, {
                dir: ev.dir || 'in',
                text: ev.text,
                attach: ev.attach || ev.attachment,
                time: ev.time,
              }, who);
            }
          }
          thread(who, step.statusSub || '');
          return beat(step.holdMs ?? 420);
        }
        case 'incoming':
          thread(step.contact);
          return receive(step.beats || (step.text ? [step.text] : []), step.attach || step.attachment, step.typingMs);
        case 'ghost_typing': return ghost(step);
        case 'outgoing': return outgoing(step);
        case 'draft_erase': return outgoing(step, true);
        case 'ins_profile_stalk_dm': return instagram(step);
        case 'facetime_hesitate_cancel': return hesitateCall(step);
        case 'flight_tracker': return flight(step);
        case 'camera_selfie_flip': return selfie(step);
        case 'ins_compose_discard': return composePost(step);
        case 'reeftok_scroll': return reefScroll(step);
        case 'hesitate_type': {
          thread(step.contact);
          const send = layer.querySelector('.sl-send');
          send?.classList?.add('sl-hesitating');
          await edit(composer, step.draft ?? step.draftText, step.charMs ?? 84, true);
          await beat(step.holdMs ?? step.pauseMs ?? 1550);
          await edit(composer, '', step.eraseMs ?? step.backspaceMs ?? 52, true);
          send?.classList?.remove('sl-hesitating');
          composer.classList.remove('sl-editing');
          return beat(260);
        }
        case 'choice': thread(step.contact); return choose(step);
        case 'banner_interrupt': return banner(step);
        case 'apple_pay': return pay(step);
        case 'forum_thread': return forum(step);
        case 'staking_sheet': return staking(step);
        case 'wallet_pass': return wallet({...step, ...step.passSpec});
        case 'facetime_call': return call(step.callSpec || step);
        case 'safari_search': return safari(step);
        case 'notes_edit': return notes(step);
        case 'mail_action': return mail(step);
        case 'alarms_focus': return alarms(step);
        case 'photo_clue': return photo(step);
        case 'side_chat_pip': return sideChat(step);
        case 'system_sheet': {
          const spec = step.passSpec || step.paySpec || step.sheet || step;
          const type = spec.type || step.sheetKind || spec.kindType;
          if (type === 'video_clip' || type === 'clip') return clip(spec);
          return step.passSpec || spec.from && spec.to || type === 'wallet_pass' ? wallet(spec) : pay(spec);
        }
      }
    }
    async function drive() {
      if (seqSpec?.bgmCue) {
        music?.playDirectorCue?.(seqSpec.bgmCue, { hardCut: Boolean(seqSpec.hardCutBgm), stemStage: seqSpec.stemStage });
      } else if (steps.length && !seqSpec?.silentStart) {
        music?.playSting?.('phone');
      }
      for (index = 0; index < steps.length; index++) {
        guard();
        const step = steps[index];
        if (!step) continue;
        fast = false;
        try {
          if (step.clock) syncClock(step.clock);
          if ((step.bgRoom || step.sceneShift) && !['choice_tree', 'custom_ch1_view'].includes(aliases[step.kind] || step.kind)) {
            emitSceneShift(step.bgRoom || step.sceneShift, step.city);
          }
          if (step.bgmCue) {
            music?.playDirectorCue?.(step.bgmCue, { hardCut: Boolean(step.hardCutBgm), stemStage: step.stemStage });
          } else if (Number.isFinite(step.stemStage)) {
            music?.setCueStemStage?.(step.stemStage);
          }
          captionLine.textContent = step.caption && step.kind !== 'photo_clue' ? step.caption : '';
          if (step.delayMs) await beat(step.delayMs);
          guard();
          await perform(step);
          const kind = aliases[step.kind] || step.kind;
          if (['open_thread','incoming','outgoing','draft_erase','hesitate_type','ghost_typing'].includes(kind)) {
            if (step.hotspot) {
              await next(step.ctaLabel || '继续 →', actions, { required: true });
            } else if (['incoming', 'outgoing'].includes(kind)) {
              await readingBeat();
            }
          }
          phone?.save?.();
        } catch (stepErr) {
          if (stepErr === STEP_SKIPPED) {
            nativeCleanup?.(); nativeCleanup = null;
            cameraCleanup?.(); cameraCleanup = null;
            voiceover?.stop?.('facetime');
            shell.classList.remove('sl-native-call');
            layer.hidden = false;
            continue;
          }
          throw stepErr;
        }
      }
    }
    drive().then(() => finish(false), error => { if (error !== STOPPED) finish(true, error); });
    return completion;
  }

  return { playSequence, isPlaying: () => Boolean(active), stop, skipStep, skipSequence };
}
