// Live Headless Chrome E2E Behavioral Suite:
// Tests real user-facing runtime flows against the live local server & DOM:
// 1) Clean Title boot, theatrical Chapter Curtain, equal-weight choice buttons & rAF/mouse-look camera
// 2) Free Mode ("自由模式") venue/difficulty/Squid dialog, TV scorebug non-overlap, Macau/Squid theme isolation & Boss Mode 200k rule
// 3) Chapter 1-1 v5.0 live flow: S3 hub unlocks next scene after replying ONLY to Danny (no forced app tour), 3D speaker busts & non-overlapping coach HUD
// 4) Chapter 1-2 iOS 18 phone state machine (#icSend 3-state guard, Sleep Focus, heroTurn banner deferral, X Mystery 4, Camera 3.0x plaque & responsive viewports)

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { startLocalServer } from '../server/local-server.mjs';

const CHROME_BIN = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
assert.ok(fs.existsSync(CHROME_BIN), `Missing Chrome binary for live E2E suite: ${CHROME_BIN}`);

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(err => (err ? reject(err) : resolve(port)));
    });
  });
}

async function openHeadlessPage(url, { width = 1440, height = 900 } = {}) {
  const cdpPort = await getFreePort();
  const profileDir = await mkdtemp(path.join(os.tmpdir(), 'rl-flows-cdp-'));
  const chrome = spawn(CHROME_BIN, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--hide-scrollbars',
    '--mute-audio',
    '--autoplay-policy=no-user-gesture-required',
    '--no-first-run',
    '--no-default-browser-check',
    `--remote-debugging-port=${cdpPort}`,
    `--user-data-dir=${profileDir}`,
    `--window-size=${width},${height}`,
    'about:blank',
  ], { stdio: 'ignore' });

  let ws = null;
  const close = async () => {
    try { ws?.close(); } catch { /* ignore */ }
    if (chrome.exitCode === null) {
      const exited = new Promise(resolve => chrome.once('exit', resolve));
      try { chrome.kill('SIGKILL'); } catch { /* ignore */ }
      await Promise.race([exited, new Promise(r => setTimeout(r, 1500))]);
    }
    await rm(profileDir, { recursive: true, force: true }).catch(() => {});
  };

  try {
    let target = null;
    for (let i = 0; i < 80; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
        const list = await res.json();
        target = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
        if (target) break;
      } catch { /* starting */ }
      await new Promise(r => setTimeout(r, 100));
    }
    assert.ok(target?.webSocketDebuggerUrl, 'Chrome CDP failed to expose page target');

    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('CDP WebSocket open timeout')), 5000);
      ws.addEventListener('open', () => { clearTimeout(timer); resolve(); }, { once: true });
      ws.addEventListener('error', err => { clearTimeout(timer); reject(err); }, { once: true });
    });

    let msgId = 0;
    const pending = new Map();
    const errors = [];
    ws.addEventListener('message', ev => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
        return;
      }
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        const text = msg.params.args.map(a => a.value ?? a.description ?? '').join(' ');
        errors.push(`[console.error] ${text}`);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        const d = msg.params.exceptionDetails;
        errors.push(`[exception] ${d.text} ${d.exception?.description || ''}`);
      }
    });

    const cdp = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++msgId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

    await cdp('Runtime.enable');
    await cdp('Page.enable');
    await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await cdp('Page.navigate', { url });

    const evalJs = async expr => {
      const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) {
        throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'Eval failed');
      }
      return r.result?.value;
    };

    const waitFor = async (expr, timeoutMs = 10000) => {
      const start = Date.now();
      while (Date.now() - start < timeoutMs) {
        try { if (await evalJs(expr)) return true; } catch { /* retry */ }
        await new Promise(r => setTimeout(r, 100));
      }
      return false;
    };

    const ready = await waitFor('Boolean(window.__riverLab && document.querySelector(".cine-world"))', 10000);
    assert.ok(ready, 'App failed to initialize window.__riverLab in Chrome');

    return {
      cdp,
      eval: evalJs,
      waitFor,
      errors,
      async setViewport(w, h) {
        await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
        await new Promise(r => setTimeout(r, 140));
      },
      close,
    };
  } catch (err) {
    await close();
    throw err;
  }
}

const rectsOverlap = (a, b, pad = 2) => Boolean(
  a && b && a.width > 0 && a.height > 0 && b.width > 0 && b.height > 0
  && a.left < b.right - pad && a.right > b.left + pad
  && a.top < b.bottom - pad && a.bottom > b.top + pad,
);

const app = await startLocalServer({ port: 0, lanPort: 0, discovery: false, quiet: true });
let page = null;

try {
  page = await openHeadlessPage(`http://127.0.0.1:${app.port}/`, { width: 1440, height: 900 });

  // =========================================================================
  // 1. Title Boot, Theatrical Chapter Curtain, & Damped Camera Interpolation
  // =========================================================================
  {
    // Dismiss headphone splash cleanly if active
    await page.eval(`document.getElementById('headphoneSplash')?.click()`);
    await new Promise(r => setTimeout(r, 120));

    const bootHandNo = await page.eval(`window.__riverLab.controller.game.handNo || 0`);
    assert.equal(bootHandNo, 0, 'Title Screen boots without dealing phantom background hands');

    // Theatrical Chapter Curtain: pitch-black stage card -> serif emergence -> onBeforeLift -> clean hide
    const curtainCheck = await page.eval(`(async () => {
      let beforeLiftCalled = false;
      const p = window.__riverLab.cinema.playChapterCurtain({
        chapterEn: 'CHAPTER I · 1-1',
        title: '圣盖博的底池',
        subtitle: '2026 · 洛杉矶东区',
        fast: false,
        onBeforeLift: () => { beforeLiftCalled = true; },
      });
      await new Promise(r => setTimeout(r, 420));
      const el = document.querySelector('.cine-curtain');
      const cs = el ? getComputedStyle(el) : null;
      const midSnapshot = {
        visible: Boolean(el && !el.hidden && el.classList.contains('theatrical') && el.classList.contains('on')),
        textIn: Boolean(el?.classList.contains('text-in')),
        bg: cs?.backgroundColor || '',
        eyebrow: el?.querySelector('#ccEyebrow')?.textContent || '',
        title: el?.querySelector('#ccTitle')?.textContent || '',
      };
      // Click to fast-skip dissolve & lift
      el?.click();
      await p;
      return {
        midSnapshot,
        beforeLiftCalled,
        hiddenAfter: Boolean(el?.hidden),
      };
    })()`);
    assert.equal(curtainCheck.midSnapshot.visible, true, 'Theatrical chapter curtain mounts visibly');
    assert.equal(curtainCheck.midSnapshot.textIn, true, 'Chapter curtain fades in title text after pitch-black hold');
    assert.match(curtainCheck.midSnapshot.bg, /^rgb\(\s*[0-6],\s*[0-6],\s*[0-6]\s*\)$/, `Chapter curtain uses pitch-black backdrop (got ${curtainCheck.midSnapshot.bg})`);
    assert.equal(curtainCheck.midSnapshot.eyebrow, 'CHAPTER I · 1-1');
    assert.equal(curtainCheck.midSnapshot.title, '圣盖博的底池');
    assert.equal(curtainCheck.beforeLiftCalled, true, 'onBeforeLift fires before lifting curtain');
    assert.equal(curtainCheck.hiddenAfter, true, 'Chapter curtain hides cleanly once lifted');

    // Damped rAF table camera + 3D viewport pointermove response
    const camCheck = await page.eval(`(async () => {
      const host = document.getElementById('stageHost');
      window.__riverLab.cinema.setTableCamera({ x: 0, y: 0, zoom: 1, immediate: true });
      const anim = window.__riverLab.cinema.setTableCamera({ x: 40, y: -16, zoom: 1.08, duration: 360 });
      await new Promise(r => setTimeout(r, 90));
      const midX = parseFloat(host.style.getPropertyValue('--cam-x') || '0');
      await anim;
      const endX = parseFloat(host.style.getPropertyValue('--cam-x') || '0');
      window.__riverLab.cinema.setTableCamera({ x: 0, y: 0, zoom: 1, immediate: true });

      // Dispatch pointermove across active 3D cine-world without runtime error
      window.dispatchEvent(new PointerEvent('pointermove', { clientX: 1320, clientY: 780, bubbles: true }));
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      return { midX, endX };
    })()`);
    assert.ok(camCheck.midX > 0 && camCheck.midX < 40, `Table camera interpolates smoothly via rAF (midX=${camCheck.midX})`);
    assert.ok(Math.abs(camCheck.endX - 40) < 0.5, `Table camera settles accurately at target (endX=${camCheck.endX})`);
  }

  // =========================================================================
  // 2. Free Mode ("自由模式") Live UI, Broadcast Non-Overlap, Theme & Boss Mode
  // =========================================================================
  {
    await page.eval(`(() => {
      window.__riverLab.controller.setSetting('speed', 'turbo');
      document.querySelector('[data-tm="cash"]')?.click();
    })()`);

    // Either #freeSetupDialog opened from Title or cash table entered; ensure #freeSetupDialog opens cleanly
    await page.eval(`(() => {
      const dlg = document.getElementById('freeSetupDialog');
      if (!dlg?.open) document.getElementById('cashVenueBtn')?.click();
    })()`);
    const dlgOpen = await page.waitFor(`Boolean(document.getElementById('freeSetupDialog')?.open)`, 4000);
    assert.ok(dlgOpen, '#freeSetupDialog opens in Free Mode');

    // Select Vegas TV Feature Table + Master difficulty + Squid Mode ON
    const setupStats = await page.eval(`(() => {
      const venueCards = document.querySelectorAll('#freeSetupBody [data-fs-venue]').length;
      const diffCards = document.querySelectorAll('#freeSetupBody [data-fs-diff]').length;
      document.querySelector('#freeSetupBody [data-fs-venue="wspt_tv_baller"]')?.click();
      document.querySelector('#freeSetupBody [data-fs-diff="master"]')?.click();
      document.querySelector('#freeSetupBody [data-fs-squid="on"]')?.click();
      document.getElementById('freeSetupApplyBtn')?.click();
      return { venueCards, diffCards };
    })()`);
    assert.equal(setupStats.venueCards, 13, '#freeSetupDialog renders all 13 selectable venues');
    assert.equal(setupStats.diffCards, 4, '#freeSetupDialog renders all 4 difficulty tiers');

    await page.waitFor(`Boolean(document.querySelector('.table[data-theme="wspt_tv_baller"]'))`, 5000);
    await new Promise(r => setTimeout(r, 250));

    const tvLayout = await page.eval(`(() => {
      const rect = el => {
        if (!el || el.hidden) return null;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return null;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height } : null;
      };
      const ctl = window.__riverLab.controller;
      return {
        theme: document.querySelector('.table')?.getAttribute('data-theme'),
        level: ctl.game.tableLevel,
        squid: ctl.game.squidMode,
        cashBar: rect(document.getElementById('ghCashBar')),
        studioBug: rect(document.querySelector('.table-wrap > .studio-bug')),
      };
    })()`);
    assert.equal(tvLayout.theme, 'wspt_tv_baller');
    assert.equal(tvLayout.level, 'master');
    assert.equal(tvLayout.squid, true);
    assert.ok(tvLayout.cashBar && tvLayout.studioBug, 'Both #ghCashBar and TV .studio-bug render on Vegas TV Feature Table');
    assert.ok(!rectsOverlap(tvLayout.cashBar, tvLayout.studioBug, 0), `TV .studio-bug must not overlap #ghCashBar: ${JSON.stringify(tvLayout)}`);

    // Switch to Macau Titan VIP with Squid Mode still ON -> preserves macau_titan felt & hides TV scorebug
    await page.eval(`(() => {
      document.getElementById('cashVenueBtn')?.click();
      document.querySelector('#freeSetupBody [data-fs-venue="macau_titan"]')?.click();
      document.getElementById('freeSetupApplyBtn')?.click();
    })()`);
    await page.waitFor(`Boolean(document.querySelector('.table[data-theme="macau_titan"]'))`, 4000);
    const macauCheck = await page.eval(`(() => {
      const bug = document.querySelector('.table-wrap > .studio-bug');
      const bugVisible = Boolean(bug && !bug.hidden && getComputedStyle(bug).display !== 'none' && bug.getBoundingClientRect().height > 0);
      return {
        theme: document.querySelector('.table')?.getAttribute('data-theme'),
        squid: window.__riverLab.controller.game.squidMode,
        bugVisible,
      };
    })()`);
    assert.equal(macauCheck.theme, 'macau_titan', 'Macau keeps macau_titan felt even with Squid Mode ON');
    assert.equal(macauCheck.squid, true);
    assert.equal(macauCheck.bugVisible, false, 'Macau VIP table does NOT display leaked KPC TV scorebug');

    // Boss Mode (< 200,000 tops up to 200,000; >= 200,000 disables button; Career bankroll stays 3,200)
    const bossCheck = await page.eval(`(() => {
      const ctl = window.__riverLab.controller;
      const bossBtn = document.getElementById('bossBtn');
      const beforeFree = ctl.freeBankroll();
      const beforeDisabled = Boolean(bossBtn?.classList.contains('is-disabled') || bossBtn?.getAttribute('aria-disabled') === 'true');
      bossBtn?.click();
      ctl.stop();
      const after200k = ctl.freeBankroll();
      const at200kDisabled = Boolean(bossBtn?.classList.contains('is-disabled') && bossBtn?.getAttribute('aria-disabled') === 'true');
      const at200kText = bossBtn?.textContent || '';
      const careerUnchanged = ctl.career.bankroll;

      // Test > 200,000 (250,000): remains disabled and unchanged on click
      ctl.session.game.street = 'complete';
      ctl.session.game.players.forEach(p => { p.bet = 0; p.total = 0; });
      ctl.session.game.pot = 0;
      ctl.session.game.players[0].stack = 250000;
      document.getElementById('cashVenueBtn')?.click();
      const fsBossEl = document.getElementById('fsBossBtn');
      const fsBossDisabledAt250k = Boolean(
        fsBossEl?.classList.contains('is-disabled')
        && fsBossEl?.getAttribute('aria-disabled') === 'true'
        && (fsBossEl?.textContent || '').includes('不可用'),
      );
      document.getElementById('freeSetupDialog')?.close();
      const clickAt250k = ctl.bossMode();
      return {
        beforeFree, beforeDisabled, after200k, at200kDisabled, at200kText,
        careerUnchanged, fsBossDisabledAt250k, clickAt250k, finalFree: ctl.freeBankroll(),
      };
    })()`);
    assert.equal(bossCheck.beforeFree, 2000);
    assert.equal(bossCheck.beforeDisabled, false);
    assert.equal(bossCheck.after200k, 200000);
    assert.equal(bossCheck.at200kDisabled, true, '#bossBtn marks aria-disabled/is-disabled once chips reach 200,000');
    assert.ok(bossCheck.at200kText.includes('已满 20 万'), `#bossBtn updates label to 已满 20 万, got "${bossCheck.at200kText}"`);
    assert.equal(bossCheck.careerUnchanged, 3200, 'Free Mode Boss Mode never touches Career bankroll');
    assert.equal(bossCheck.fsBossDisabledAt250k, true, '#fsBossBtn disables when chips > 200,000');
    assert.equal(bossCheck.clickAt250k, false);
    assert.equal(bossCheck.finalFree, 250000);
  }

  // =========================================================================
  // 3. Chapter 1-1 v5.0 Flow: Danny-Only Hub Gate, Equal Choices & 3D Busts
  // =========================================================================
  {
    await page.cdp('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });
    await page.eval(`document.querySelector('.tab[data-view="career"]')?.click()`);

    let reachedHub = false;
    let saw3dDialogueBust = false;
    let equalChoiceVerified = false;
    const hubDeadline = Date.now() + 35000;

    while (Date.now() < hubDeadline) {
      const state = await page.eval(`(() => {
        // Check equal-weight choice styling whenever >=2 choices appear
        const pair = (() => {
          const slChoices = [...document.querySelectorAll('#slStageLayer .sl-choice')];
          if (slChoices.length >= 2) return slChoices.slice(0, 2);
          const cdcChoices = [...document.querySelectorAll('.cine-dialogue-card [data-cdc-choice]')];
          if (cdcChoices.length >= 2) return cdcChoices.slice(0, 2);
          return null;
        })();
        let equalStyle = null;
        if (pair) {
          const a = getComputedStyle(pair[0]);
          const b = getComputedStyle(pair[1]);
          equalStyle = {
            sameBg: a.backgroundColor === b.backgroundColor,
            sameBorder: a.borderColor === b.borderColor,
            sameWeight: a.fontWeight === b.fontWeight,
          };
        }

        const bustCanvas = document.querySelector('.cine-dialogue-card .cdc-portrait canvas.figure');
        const hasBust = Boolean(bustCanvas && bustCanvas.width > 0 && bustCanvas.height > 0);

        if (document.querySelector('#slStageLayer .ch-home')) {
          return { atHub: true, hasBust, equalStyle };
        }

        const slActive = Boolean(document.querySelector('#phoneOverlay.screenlife-stage-active'));
        if (slActive) {
          const slChoice = document.querySelector('#slStageLayer [data-screenlife-choice="0"], #slStageLayer .sl-choice');
          if (slChoice) { slChoice.click(); return { atHub: false, hasBust, equalStyle }; }
          const slNext = document.querySelector('#slStageLayer [data-screenlife-next]');
          if (slNext) { slNext.click(); return { atHub: false, hasBust, equalStyle }; }
          document.querySelector('#phoneOverlay .sl-frame')?.click();
          return { atHub: false, hasBust, equalStyle };
        }

        const cdcChoice = document.querySelector('.cine-dialogue-card [data-cdc-choice="0"]');
        if (cdcChoice) { cdcChoice.click(); return { atHub: false, hasBust, equalStyle }; }
        const cdcNext = document.querySelector('.cine-dialogue-card [data-cdc-next]');
        if (cdcNext) { cdcNext.click(); return { atHub: false, hasBust, equalStyle }; }
        return { atHub: false, hasBust, equalStyle };
      })()`);

      if (state.hasBust) saw3dDialogueBust = true;
      if (state.equalStyle) {
        assert.ok(
          state.equalStyle.sameBg && state.equalStyle.sameBorder && state.equalStyle.sameWeight,
          `Choice options must have equal visual weight: ${JSON.stringify(state.equalStyle)}`,
        );
        equalChoiceVerified = true;
      }
      if (state.atHub) { reachedHub = true; break; }
      await new Promise(r => setTimeout(r, 120));
    }
    assert.ok(reachedHub, 'Reached Chapter 1-1 S3 Home Hub');

    // Before replying to Danny, [data-ch1="lock"] must NOT exist
    const lockBeforeDanny = await page.eval(`Boolean(document.querySelector('#slStageLayer [data-ch1="lock"]'))`);
    assert.equal(lockBeforeDanny, false, 'S3 hub does not allow locking before reading Danny SMS');

    // Open ONLY Messages -> Danny -> reply & reply-2 (never opening mail/slack/equity/calendar/linkedin/Mom/Ajie)
    await page.eval(`document.querySelector('#slStageLayer [data-ch1="messages"]')?.click()`);
    await page.waitFor(`Boolean(document.querySelector('#slStageLayer [data-ch1="Danny"]'))`, 4000);
    await page.eval(`document.querySelector('#slStageLayer [data-ch1="Danny"]')?.click()`);

    await page.waitFor(`Boolean(document.querySelector('#slStageLayer [data-ch1="reply"]'))`, 5000);
    await page.eval(`document.querySelector('#slStageLayer [data-ch1="reply"]')?.click()`);

    await page.waitFor(`Boolean(document.querySelector('#slStageLayer [data-ch1="reply-2"]'))`, 12000);
    await page.eval(`document.querySelector('#slStageLayer [data-ch1="reply-2"]')?.click()`);

    const unlockedAfterDannyOnly = await page.waitFor(
      `Boolean(document.querySelector('#slStageLayer [data-ch1="lock"]'))`,
      12000,
    );
    assert.ok(unlockedAfterDannyOnly, 'Replying ONLY to Danny SMS immediately unlocks [data-ch1="lock"] without forcing other apps');
    await page.eval(`document.querySelector('#slStageLayer [data-ch1="lock"]')?.click()`);

    // Drive remaining S4/cutscene beats into Stage 1-1 poker table
    let inStage11 = false;
    const tableDeadline = Date.now() + 35000;
    while (Date.now() < tableDeadline) {
      const step = await page.eval(`(() => {
        const ctl = window.__riverLab.controller;
        const stageId = ctl?.tournament?.id || ctl?.snapshot?.()?.careerStage?.id;
        const bustCanvas = document.querySelector('.cine-dialogue-card .cdc-portrait canvas.figure');
        const hasBust = Boolean(bustCanvas && bustCanvas.width > 0 && bustCanvas.height > 0);

        const slChoices = [...document.querySelectorAll('#slStageLayer .sl-choice')];
        const cdcChoices = [...document.querySelectorAll('.cine-dialogue-card [data-cdc-choice]')];
        const pair = slChoices.length >= 2 ? slChoices.slice(0, 2) : cdcChoices.length >= 2 ? cdcChoices.slice(0, 2) : null;
        let equalStyle = null;
        if (pair) {
          const a = getComputedStyle(pair[0]);
          const b = getComputedStyle(pair[1]);
          equalStyle = {
            sameBg: a.backgroundColor === b.backgroundColor,
            sameBorder: a.borderColor === b.borderColor,
            sameWeight: a.fontWeight === b.fontWeight,
          };
        }

        if (document.body.classList.contains('mode-immersive') && stageId === '1-1') {
          return { inStage11: true, hasBust, equalStyle };
        }
        const slActive = Boolean(document.querySelector('#phoneOverlay.screenlife-stage-active'));
        if (slActive) {
          const dmSendBtn = document.querySelector('#slStageLayer [data-ch1="dm_sent_coffee"]');
          if (dmSendBtn) { dmSendBtn.click(); return { inStage11: false, hasBust, equalStyle }; }
          const igDmBtn = document.querySelector('#slStageLayer .ch-zoey-ig-profile [data-ch1="open-ig-dm"]');
          if (igDmBtn) { igDmBtn.click(); return { inStage11: false, hasBust, equalStyle }; }
          const btn = document.querySelector(
            '#slStageLayer [data-screenlife-choice="0"], #slStageLayer .sl-choice, #slStageLayer [data-screenlife-next], #slStageLayer [data-ch1^="open-"]',
          );
          if (btn) btn.click();
          else document.querySelector('#phoneOverlay .sl-frame')?.click();
          return { inStage11: false, hasBust, equalStyle };
        }
        const cdcBtn = document.querySelector('.cine-dialogue-card [data-cdc-choice="0"], .cine-dialogue-card [data-cdc-next]');
        if (cdcBtn) cdcBtn.click();
        const playBtn = document.querySelector('#roomLeaveBar:not([hidden]) [data-room="play"]');
        if (playBtn) playBtn.click();
        return { inStage11: false, hasBust, equalStyle };
      })()`);

      if (step.hasBust) saw3dDialogueBust = true;
      if (step.equalStyle) {
        assert.ok(step.equalStyle.sameBg && step.equalStyle.sameBorder && step.equalStyle.sameWeight);
        equalChoiceVerified = true;
      }
      if (step.inStage11) { inStage11 = true; break; }
      await new Promise(r => setTimeout(r, 130));
    }

    if (!inStage11) {
      const diag = await page.eval(`({
        slHtml: (document.getElementById('slStageLayer')?.innerHTML || '').slice(0, 400),
        cineHtml: (document.getElementById('cineUi')?.innerHTML || '').slice(0, 300),
        ch1Attrs: [...document.querySelectorAll('#slStageLayer [data-ch1]')].map(e => e.dataset.ch1),
      })`);
      assert.fail(`Failed to enter Stage 1-1 poker table after S4: ${JSON.stringify(diag)}`);
    }
    assert.ok(saw3dDialogueBust, '3D character portrait bust renders inside .cine-dialogue-card during dialogue');
    assert.ok(equalChoiceVerified, 'Verified equal visual weight across multi-option dialogue choices');

    await page.waitFor(`Boolean(document.querySelector('#ghGuideBar:not([hidden])') && document.querySelector('#dannyCoachRig:not([hidden])'))`, 6000);
    const s11Layout = await page.eval(`(() => {
      const rect = el => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      };
      return {
        dannyRig: rect(document.getElementById('dannyCoachRig')),
        heroCards: rect(document.querySelector('.hero-seat .hero-cards')),
        heroPlate: rect(document.querySelector('.hero-seat .hero-plate')),
      };
    })()`);
    assert.ok(s11Layout.dannyRig && s11Layout.dannyRig.width > 50, '#dannyCoachRig visible at 1-1 table');
    assert.ok(!rectsOverlap(s11Layout.dannyRig, s11Layout.heroCards), '#dannyCoachRig does not overlap hero hole cards');
    assert.ok(!rectsOverlap(s11Layout.dannyRig, s11Layout.heroPlate), '#dannyCoachRig does not overlap hero nameplate');
    await page.cdp('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
    });
  }

  // =========================================================================
  // 4. Chapter 1-2 Phone State Machine, Sleep Focus, Mystery Puzzles & Viewports
  // =========================================================================
  {
    const ch12Phone = await page.eval(`(async () => {
      const rl = window.__riverLab;
      rl.controller.stop?.();
      const c = rl.controller.career;
      c.currentStageId = '1-2';
      c.completedStages = ['1-1'];
      c.liveStageClock = { '1-2': { time: '02:30', date: '4月12日 星期日', iso: '2026-04-12', tz: 'PDT' } };
      c.messages = [{
        id: 'e2e-mom-send-guard',
        stageId: '1-2',
        from: '妈',
        clockTime: '02:20',
        beats: ['早点睡', '别熬太晚'],
        choices: [
          { label: '知道了妈，这就睡', sendText: '知道了妈，这就睡', reply: '嗯' },
          { label: '马上弄完就睡', sendText: '马上弄完就睡', reply: '好' },
        ],
        picked: null,
        unread: true,
        at: Date.now(),
      }];
      rl.phone.resetState();

      // (a) Unified 老妈 normalization & #icSend 3-state machine + #icPlusBtn mutual exclusion + atomic commit
      rl.phone.open('list');
      const brokenMomRows = document.querySelectorAll('#iosViewport [data-open-thread="妈"]').length;
      await rl.phone.openThread('老妈', { progressive: false });
      const vp = document.getElementById('iosViewport');

      // Equal choice weight inside #iosReplySheet
      const irsOpts = [...vp.querySelectorAll('.irs-opt')];
      let irsEqual = false;
      if (irsOpts.length >= 2) {
        const a = getComputedStyle(irsOpts[0]);
        const b = getComputedStyle(irsOpts[1]);
        irsEqual = a.backgroundColor === b.backgroundColor && a.borderColor === b.borderColor && a.fontWeight === b.fontWeight;
      }

      const idleFirst = vp.querySelector('#icSend')?.classList.contains('idle') && !vp.querySelector('#icSend')?.classList.contains('ready');
      vp.querySelector('#icSend')?.click();
      const stagedReady = Boolean(vp.querySelector('#icSend')?.classList.contains('ready') && vp.querySelector('.irs-opt.is-staged'));

      // #icPlusBtn clears staged option & closes reply sheet; subsequent #icSend reopens sheet in .idle without sending
      vp.querySelector('#icPlusBtn')?.click();
      const plusCleared = Boolean(vp.querySelector('.pa-action-sheet') && !vp.querySelector('#iosReplySheet')?.classList.contains('open') && vp.querySelector('#icSend')?.classList.contains('idle'));
      vp.querySelector('#icSend')?.click();
      const reopenedIdleNoSend = c.messages[0].picked === null && Boolean(vp.querySelector('#iosReplySheet')?.classList.contains('open') && vp.querySelector('#icSend')?.classList.contains('idle'));

      // Stage + commit -> synchronous persistence even if phone closes immediately
      vp.querySelector('#icSend')?.click();
      vp.querySelector('#icSend')?.click();
      const committedSync = c.messages[0].picked === 0;
      rl.phone.close({ silentSync: true });
      await rl.phone.openThread('老妈', { progressive: false });
      const persistedBubble = (document.getElementById('iosViewport')?.textContent || '').includes('知道了妈，这就睡');

      // (b) 02:30 PT Zoey Sleep Focus
      await rl.phone.openThread('Zoey', { progressive: false });
      const sleepFocusBanner = (document.querySelector('#iosViewport .ios-focus-status')?.textContent || '').includes('对方通知已静音');
      const islandSleepFocus = Boolean(document.getElementById('iosIsland')?.classList.contains('is-sleep-focus'));
      rl.phone.close({ silentSync: true });

      // (c) #tableSmsBanner heroTurn deferral & flush
      const deferredOnTurn = rl.phone.pushDynamicEvent(
        { id: 'e2e-banner-defer', from: '阿杰', contact: '阿杰', text: '看到群里消息没', trigger: 'hand_shuffle' },
        { heroTurn: true },
      );
      const flushedOffTurn = rl.phone.flushPendingBanner({ heroTurn: false });
      await new Promise(r => setTimeout(r, 40));
      const bannerShown = Boolean(document.querySelector('#tableSmsBanner.show:not([hidden])'));
      document.getElementById('tsbDismissBtn')?.click();

      // (d) X 6-post acrostic (SEC-FOIA) -> @null_pointer_409 banner zoom (JIRA-RISK-8841) -> Mystery 4 Route A T0 delta
      c.axes = { zoey: 25, danny: 25, rep: 12, ego: 50, family: 20 };
      c.t0ActTotals = {};
      c.t0CareerTotals = {};
      rl.phone.open('x');
      document.querySelector('#iosViewport [data-social="x-thread"]')?.click();
      const acrosticForm = document.querySelector('#iosViewport form[data-x-acrostic]');
      if (acrosticForm) {
        const inp = acrosticForm.querySelector('input');
        if (inp) inp.value = 'SEC-FOIA';
        acrosticForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      }
      document.querySelector('#iosViewport [data-social="x-profile"]')?.click();
      document.querySelector('#iosViewport [data-banner-zoom]')?.click();
      await new Promise(r => setTimeout(r, 80));
      const viewerText = document.getElementById('iosPhotoViewer')?.textContent || '';
      const bannerHas8841 = viewerText.includes('JIRA-RISK-8841') && Boolean(c.axes.mys4_saw_risk8841 && c.axes.mys4_decoded_sec_foia);
      document.querySelector('#iosPhotoViewer [data-pv-close], #iosPhotoViewer .pv-close')?.click();
      document.querySelector('#iosViewport [data-m3-x-route="A"]')?.click();
      const routeAOk = c.axes.mys4RoutePicked === 'A' && c.axes.whistleblowMark8841 === true && c.axes.rep === 14 && c.axes.ego === 48 && c.axes.family === 20;

      // (e) Camera 16:00 PDT out-of-window vs 17:38 PDT LOW SUN 12° 3.0x plaque extraction
      c.flags = {};
      delete c.axes.mys1_saw_dial_760;
      c.liveStageClock['1-2'] = { time: '16:00', date: '3月28日 星期六', iso: '2026-03-28', tz: 'PDT' };
      rl.phone.open('camera');
      await new Promise(r => setTimeout(r, 150));
      const camOutWindow = (document.querySelector('#iosViewport .pz-hud')?.textContent || '').includes('自动测光');

      c.liveStageClock['1-2'] = { time: '17:38', date: '4月4日 星期六', iso: '2026-04-04', tz: 'PT' };
      rl.phone.open('camera');
      await new Promise(r => setTimeout(r, 200));
      const camInWindowHud = document.querySelector('#iosViewport .pz-hud')?.textContent || '';
      (document.querySelector('#iosViewport [data-zoom="3"]') || document.querySelector('#iosViewport [data-pz="focal"][data-value="3"]'))?.click();
      await new Promise(r => setTimeout(r, 220));
      const camPlane = document.querySelector('#iosViewport .pz-plane');
      const camFrame = document.querySelector('#iosViewport .pz-optic');
      if (camPlane && camFrame) {
        const pr = camPlane.getBoundingClientRect();
        const or = camFrame.getBoundingClientRect();
        const tx = Math.max(or.left + 6, Math.min(or.right - 6, pr.left + pr.width * 0.31));
        const ty = Math.max(or.top + 6, Math.min(or.bottom - 6, pr.top + pr.height * 0.68));
        camFrame.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: tx, clientY: ty, pointerId: 1 }));
        const lockStart = performance.now();
        while (!document.querySelector('#iosViewport .pz-shell.pz-focused') && performance.now() - lockStart < 2500) {
          await new Promise(r => setTimeout(r, 50));
        }
      }
      document.querySelector('#iosViewport [data-pz="shutter"]')?.click();
      await new Promise(r => setTimeout(r, 140));
      const camExtracted = Boolean(c.axes.mys1_saw_dial_760 || c.flags?.mys1_saw_dial_760)
        && camInWindowHud.includes('17:38 PDT')
        && camInWindowHud.includes('LOW SUN 12°')
        && (document.getElementById('iosViewport')?.textContent || '').includes('760-555-0198');

      rl.phone.close({ silentSync: true });
      return {
        brokenMomRows, irsEqual, idleFirst, stagedReady, plusCleared, reopenedIdleNoSend,
        committedSync, persistedBubble, sleepFocusBanner, islandSleepFocus,
        deferredOnTurn, flushedOffTurn, bannerShown, bannerHas8841, routeAOk,
        camOutWindow, camExtracted,
      };
    })()`);

    assert.equal(ch12Phone.brokenMomRows, 0, 'Legacy "妈" normalizes into unified "老妈" thread');
    assert.equal(ch12Phone.irsEqual, true, 'Phone reply options render with equal visual weight');
    assert.ok(ch12Phone.idleFirst && ch12Phone.stagedReady && ch12Phone.plusCleared && ch12Phone.reopenedIdleNoSend, '#icSend 3-state guard & #icPlusBtn mutual exclusion work cleanly');
    assert.ok(ch12Phone.committedSync && ch12Phone.persistedBubble, 'Option commit saves synchronously and survives immediate phone close');
    assert.ok(ch12Phone.sleepFocusBanner && ch12Phone.islandSleepFocus, '02:30 PT activates Zoey Sleep Focus banner & Dynamic Island');
    assert.equal(ch12Phone.deferredOnTurn, false, 'Table SMS banner defers during heroTurn');
    assert.ok(ch12Phone.flushedOffTurn && ch12Phone.bannerShown, 'Table SMS banner flushes and displays once heroTurn ends');
    assert.equal(ch12Phone.bannerHas8841, true, 'X @null_pointer_409 banner zoom reveals JIRA-RISK-8841');
    assert.equal(ch12Phone.routeAOk, true, 'X Mystery 4 Route A applies exact bounded T0 delta');
    assert.equal(ch12Phone.camOutWindow, true, 'Camera stays 自动测光 outside low-sun window');
    assert.equal(ch12Phone.camExtracted, true, 'Camera 3.0x in LOW SUN 12° window extracts 760-555-0198');

    // (f) Responsive geometry & image integrity across desktop, compact, and mobile viewports
    for (const vp of [{ w: 1440, h: 900 }, { w: 900, h: 760 }, { w: 375, h: 812 }]) {
      await page.setViewport(vp.w, vp.h);
      const geom = await page.eval(`(async () => {
        const rl = window.__riverLab;
        await rl.phone.openThread('Zoey', { progressive: false });
        await new Promise(r => setTimeout(r, 80));
        const vpRect = document.getElementById('iosViewport')?.getBoundingClientRect();
        const compRect = document.getElementById('iosComposer')?.getBoundingClientRect();
        const scroll = document.getElementById('iosChatScroll');
        const chatOverflow = scroll ? scroll.scrollWidth > scroll.clientWidth + 1 : false;

        rl.phone.open('instagram');
        document.querySelector('#iosViewport [data-social="ig-profile"][data-value="zoey.w"]')?.click();
        await new Promise(r => setTimeout(r, 100));
        const ps = document.querySelector('#iosViewport .ps-profile');
        const igOverflow = ps ? ps.scrollWidth > ps.clientWidth + 1 : false;
        const brokenImgs = [...document.querySelectorAll('#iosViewport img')].filter(i => i.complete && i.naturalWidth === 0).length;
        rl.phone.close({ silentSync: true });
        return {
          vpW: Math.round(vpRect?.width || 0),
          composerInBounds: Boolean(vpRect && compRect && compRect.bottom <= vpRect.bottom + 1),
          chatOverflow,
          igOverflow,
          brokenImgs,
        };
      })()`);
      assert.ok(
        geom.vpW > 200 && geom.composerInBounds && !geom.chatOverflow && !geom.igOverflow && geom.brokenImgs === 0,
        `Viewport ${vp.w}x${vp.h} failed layout/overflow/image check: ${JSON.stringify(geom)}`,
      );
    }
  }

  assert.equal(page.errors.length, 0, `Unexpected browser runtime/console errors: ${page.errors.join(' | ')}`);
  console.log('browser-flows.test.mjs passed: Chapter Curtain, 3D camera, Free Mode UI/TV/Squid/Boss, Ch 1-1 Danny-only hub & 3D busts, Ch 1-2 iOS/Mystery & viewports verified.');
} finally {
  await page?.close();
  await app.close();
}
