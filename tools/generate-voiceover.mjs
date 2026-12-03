// Full-Flow Neural Voiceover Generator powered by Microsoft Azure Neural Multilingual HD (msedge-tts).
// Synthesizes 100% of cutscenes, in-person beats, interactive choices, FaceTime/CarPlay calls,
// dealer announcements, broadcast commentary, and character table-talk as whole-utterance
// high-definition 24kHz 64kbps mono CoreAudio AAC (.m4a) clips with natural cross-sentence
// discourse prosody and zero destructive pitch-resampling or low-pass muddiness.

import { execFile } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { STAGE_SCRIPTS, CUTSCENE_SCRIPTS, FACETIME_CALL_SCRIPTS } from '../web/core/story/index.mjs';
import {
  BOOTH_VO_LINES, CH1_CALL_VO_LINES, CH1_DIRECTED_TAKES, DEALER_VO_LINES, ELEVENLABS_CAST,
  collectTableTalkClipEntries, resolveChoiceVo, resolveCutsceneVo, resolveFaceTimeVo,
  resolveInPersonVo, voiceName, voiceProfile, voiceTextKey,
} from '../web/core/story/voiceover-en.mjs';
import { CALLS } from '../web/ui/phone-apps.mjs';

const execFileAsync = (cmd, args) => new Promise((resolve, reject) => {
  execFile(cmd, args, (err, stdout, stderr) => err ? reject(new Error(stderr || err.message)) : resolve(stdout));
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const destination = path.resolve(__dirname, '../web/assets/voice');

function loadMsEdgeTts() {
  const candidates = [
    process.env.MSEDGE_TTS_PATH,
    path.resolve(__dirname, '../node_modules/msedge-tts'),
  ].filter(Boolean);
  const req = createRequire(import.meta.url);
  for (const candidate of candidates) {
    if (existsSync(candidate)) return req(candidate);
  }
  return req('msedge-tts');
}

function cleanSpokenText(raw, lang = 'en') {
  const s = String(raw || '');
  if (lang === 'yue' || lang === 'zh') {
    return s.replace(/\s+/g, ' ').trim();
  }
  return s
    .replace(/\u2014|\u2013/g, ' — ')
    .replace(/\u2026|\.{3,}/g, '... ')
    .replace(/,\s*$/, '.')
    .replace(/\bUncle Zhou\b/gi, 'Uncle Joe')
    .replace(/\bZhou\b/g, 'Joe')
    .replace(/\bH-1B\b/gi, 'H-1B')
    .replace(/\bGGPoker\b/gi, 'GG Poker')
    .replace(/\bWPT\/APT\b/g, 'WPT Taipei')
    .replace(/\bNL25\b/gi, 'NL twenty-five')
    .replace(/\b3-bet\b/gi, 'three-bet')
    .replace(/\b4-bet\b/gi, 'four-bet')
    .replace(/\bc-bet\b/gi, 'C-bet')
    .replace(/\b6-max\b/gi, 'six-max')
    .replace(/\bWTF\b/gi, 'What the hell')
    .replace(/\bgg wp\b/gi, 'Good game, well played')
    .replace(/\bgl hf\b/gi, 'Good luck, have fun')
    .replace(/\s+/g, ' ')
    .trim();
}

// Scene-specific subtle prosody adjustments (without formant-destroying PCM resampling!)
const SCENE_MOOD_OVERRIDES = {
  cut_c_1_1_s2_parking_0: { rate: '-9%', pitch: '-2Hz' },
  cut_c_1_1_s2_turnstile_0: { rate: '-9%', pitch: '-2Hz' },
  cut_c_1_1_s2_rearview_0: { rate: '-8%', pitch: '-2Hz' },
  cut_c_1_1_s4_empty_night_0: { rate: '-12%', pitch: '-3Hz' },
  cut_c_1_1_s4_landlord_knock_1: { rate: '-8%', pitch: '-2Hz' },
  ch1_car_hero_truth: { rate: '-6%', pitch: '-2Hz' },
  ch1_car_mom_3: { rate: '-4%', pitch: '+0Hz' },
  cut_c_1_1_s10_alhambra_empty_0: { rate: '-7%', pitch: '-2Hz' },
  cut_c_1_1_s10_danny_invite_1: { rate: '-7%', pitch: '-2Hz' },
  cut_c_1_2_savoy_2_0: { rate: '-5%', pitch: '-2Hz' },
  cut_c_1_2_out_1_0: { rate: '-6%', pitch: '-1Hz' },
};

function resolveProsody(item, profile) {
  for (const tag of item.tags) {
    if (SCENE_MOOD_OVERRIDES[tag]) return SCENE_MOOD_OVERRIDES[tag];
  }
  return {
    rate: typeof profile.rate === 'string' ? profile.rate : '+0%',
    pitch: typeof profile.pitch === 'string' ? profile.pitch : '+0Hz',
  };
}

function buildCorpus() {
  const byKey = new Map();

  function register(preferredId, rawSpeaker, rawText, explicitAlias = false, isCh1 = false) {
    const text = String(rawText || '').trim();
    if (!text) return;
    const speaker = voiceName(rawSpeaker || 'Justin');
    const key = voiceTextKey(speaker, text);
    let entry = byKey.get(key);
    if (!entry) {
      const safeId = explicitAlias && preferredId ? preferredId : `vo_${key}`;
      entry = { id: safeId, aliases: new Set([safeId]), tags: new Set(), speaker, text, key, isCh1: false };
      byKey.set(key, entry);
    }
    if (preferredId) entry.tags.add(preferredId);
    if (explicitAlias && preferredId) entry.aliases.add(preferredId);
    if (isCh1) entry.isCh1 = true;
  }

  for (const [k, text] of Object.entries(DEALER_VO_LINES)) {
    register('dealer_' + k, 'Dealer', text, true, true);
  }
  for (const [id, speaker, text] of BOOTH_VO_LINES) {
    register(id, speaker, text, true, true);
  }
  for (const [id, speaker, text] of CH1_CALL_VO_LINES) {
    register(id, speaker, text, true, true);
  }
  for (const script of Object.values(CUTSCENE_SCRIPTS)) {
    const isCh1 = script.stageId === '1-1' || script.stageId === '1-2' || /^c_1_[12]_/.test(String(script.id || ''));
    for (const shot of script.shots || []) {
      for (const [bi, beat] of (shot.beats || []).entries()) {
        register(`cut_${shot.id}_${bi}`, beat.speaker || beat.speakerId, resolveCutsceneVo(beat, shot), false, isCh1);
        for (const [ci, ch] of (beat.choices || []).entries()) {
          const pair = resolveChoiceVo(beat, ch, ci);
          register(`cut_${shot.id}_${bi}_c${ci}_h`, 'Justin', pair.reply, false, isCh1);
          register(`cut_${shot.id}_${bi}_c${ci}_r`, pair.speaker, pair.speakerReply, false, isCh1);
        }
      }
    }
  }
  for (const [sid, sc] of Object.entries(STAGE_SCRIPTS)) {
    const isCh1 = sid === '1-1' || sid === '1-2';
    for (const beat of sc.inPersonBeats || []) {
      register(`stage_${beat.id}`, beat.speaker || beat.speakerId, resolveInPersonVo(beat, sid), false, isCh1);
      for (const [ci, ch] of (beat.choices || []).entries()) {
        const pair = resolveChoiceVo(beat, ch, ci);
        register(`stage_${beat.id}_c${ci}_h`, 'Justin', pair.reply, false, isCh1);
        register(`stage_${beat.id}_c${ci}_r`, pair.speaker, pair.speakerReply, false, isCh1);
      }
    }
  }
  for (const script of Object.values(FACETIME_CALL_SCRIPTS)) {
    const isMomOrCh1 = /^mom_/i.test(script.id || '') || script.contact === '老妈' || script.stageId === '1-1' || script.stageId === '1-2';
    for (const [li, line] of (script.lines || []).entries()) {
      const spk = /^(?:老爸|老陈头)[：:]/.test(line.text || '') ? 'Dad' : line.speaker;
      register(`call_${script.id}_${li}`, spk, resolveFaceTimeVo({ ...line, speaker: spk, callId: script.id, lineIndex: li }), false, isMomOrCh1);
    }
  }
  for (const [cid, spec] of Object.entries(CALLS)) {
    const isCoreCall = spec.contact === 'Zoey' || spec.contact === '老妈' || spec.contact === 'Danny';
    register(`icall_${cid}_open`, spec.contact, resolveFaceTimeVo({ speaker: spec.contact, text: spec.opening, voEn: spec.openingVoEn }), false, isCoreCall);
    for (const [ti, turn] of (spec.turns || []).entries()) {
      for (const [ci, ch] of turn.entries()) {
        register(`icall_${cid}_${ti}_${ci}_h`, 'Justin', resolveFaceTimeVo({ speaker: 'Justin', text: ch.heroSay, voEn: ch.heroVoEn }), false, isCoreCall);
        const rSpk = /^(?:老爸|老陈头)[：:]/.test(ch.remoteReply || '') ? 'Dad' : spec.contact;
        register(`icall_${cid}_${ti}_${ci}_r`, rSpk, resolveFaceTimeVo({ speaker: rSpk, text: ch.remoteReply, voEn: ch.remoteVoEn }), false, isCoreCall);
      }
    }
  }
  for (const [spk, text] of collectTableTalkClipEntries()) {
    register(null, spk, text, false, spk === 'Danny' || spk === 'Uncle Zhou' || spk === 'Uncle Chen' || spk === 'Oliver');
  }

  for (const item of byKey.values()) {
    for (const tag of item.tags) {
      if (Object.hasOwn(CH1_DIRECTED_TAKES, tag)) {
        item.isCh1 = true;
        break;
      }
    }
  }

  return [...byKey.values()];
}

function shouldRenderItem(item, ch1Only) {
  const spkIdx = process.argv.indexOf('--speaker');
  if (spkIdx >= 0) {
    const want = String(process.argv[spkIdx + 1] || '').trim();
    if (item.speaker !== want) return false;
    return ch1Only ? Boolean(item.isCh1) : true;
  }
  const existingPath = path.join(destination, `${item.id}.m4a`);
  if (process.argv.includes('--ch12')) {
    return [...(item.tags || [])].some(t => /^cut_c_1_2_|^stage_1-2-/.test(t));
  }
  if (!existsSync(existingPath)) return true;
  const sinceIdx = process.argv.indexOf('--since-minutes');
  if (sinceIdx >= 0) {
    const mins = Number(process.argv[sinceIdx + 1]) || 30;
    try {
      const st = statSync(existingPath);
      if (st.size >= 700 && Date.now() - st.mtimeMs < mins * 60 * 1000) return false;
    } catch {}
  }
  if (process.argv.includes('--missing')) return false;
  if (!ch1Only) return true;
  return Boolean(item.isCh1);
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

function loadElevenLabsApiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  const keyPath = path.join(os.homedir(), '.elevenlabs_key');
  if (existsSync(keyPath)) return readFileSync(keyPath, 'utf8').trim();
  throw new Error('Missing ElevenLabs API key (set ELEVENLABS_API_KEY or ~/.elevenlabs_key)');
}

async function synthesizeOneElevenLabs(apiKey, item, workDir) {
  const cast = ELEVENLABS_CAST[item.speaker] || ELEVENLABS_CAST.Justin;
  const lang = cast.languageCode || 'en';
  const spoken = cleanSpokenText(item.text, lang);
  const mp3Path = path.join(workDir, `${item.id}.mp3`);
  const outPath = path.join(workDir, `${item.id}.m4a`);
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${cast.voiceId}?output_format=mp3_44100_128`;

  let lastErr;
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const modelId = attempt >= 5 ? 'eleven_multilingual_v2' : 'eleven_v3';
      const payload = {
        text: spoken,
        model_id: modelId,
        voice_settings: {
          stability: cast.stability ?? 0.45,
          similarity_boost: cast.similarity_boost ?? 0.82,
          style: cast.style ?? 0.35,
          use_speaker_boost: true,
        },
      };
      if (lang && lang !== 'yue') payload.language_code = lang;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status}: ${errBody.slice(0, 180)}`);
      }
      const buf = Buffer.from(await res.arrayBuffer());
      await writeFile(mp3Path, buf);
      await execFileAsync('afconvert', [
        '-f', 'm4af', '-d', 'aac@24000', '-b', '64000', '-c', '1', '--no-filler',
        mp3Path, outPath,
      ]);
      const sz = (await stat(outPath)).size;
      if (sz < 500) throw new Error(`Clip too small (${sz}B)`);
      await rm(mp3Path, { force: true });
      return;
    } catch (err) {
      lastErr = err;
      await sleep(750 * attempt + Math.floor(Math.random() * 450));
    }
  }
  throw new Error(`ElevenLabs failed after 6 attempts on ${item.id} (${item.speaker}): ${lastErr?.message || lastErr}`);
}

async function synthesizeOne(MsEdgeTTS, OUTPUT_FORMAT, item, workDir) {
  const profile = voiceProfile(item.speaker);
  const primaryVoice = profile.voice || 'en-US-BrianMultilingualNeural';
  const fallbackVoice = /Aria|Emma|Ava|Sonia|Jenny|Michelle/i.test(primaryVoice)
    ? 'en-US-AvaMultilingualNeural'
    : 'en-US-ChristopherNeural';
  const prosody = resolveProsody(item, profile);
  const spoken = cleanSpokenText(item.text, 'en');
  const subDir = path.join(workDir, item.id);
  const outPath = path.join(workDir, `${item.id}.m4a`);

  let lastErr;
  for (let attempt = 1; attempt <= 6; attempt++) {
    const voice = attempt >= 5 ? fallbackVoice : primaryVoice;
    try {
      await rm(subDir, { recursive: true, force: true });
      await mkdir(subDir, { recursive: true });
      const tts = new MsEdgeTTS();
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
      const { audioFilePath } = await tts.toFile(subDir, spoken, attempt >= 5 ? { rate: '+0%', pitch: '+0Hz' } : prosody);
      try { tts.close?.(); } catch {}
      await execFileAsync('afconvert', [
        '-f', 'm4af', '-d', 'aac@24000', '-b', '64000', '-c', '1', '--no-filler',
        audioFilePath, outPath,
      ]);
      const sz = (await stat(outPath)).size;
      if (sz < 700) throw new Error(`Clip too small (${sz}B)`);
      await rm(subDir, { recursive: true, force: true });
      return;
    } catch (err) {
      lastErr = err;
      await sleep(400 * attempt + Math.floor(Math.random() * 300));
    }
  }
  throw new Error(`Failed after 6 attempts on ${item.id} (${primaryVoice}): ${lastErr?.message || lastErr}`);
}

async function main() {
  const useElevenLabs = process.argv.includes('--elevenlabs');
  const ch1Only = process.argv.includes('--ch1');
  const dryRun = process.argv.includes('--dry-run');
  const concurrencyFlag = process.argv.indexOf('--concurrency');
  const defaultConc = useElevenLabs ? 2 : 10;
  const concurrency = concurrencyFlag >= 0 ? Math.max(1, Number(process.argv[concurrencyFlag + 1]) || defaultConc) : defaultConc;

  await mkdir(destination, { recursive: true });
  const corpus = buildCorpus();
  const renderQueue = corpus
    .filter(item => shouldRenderItem(item, ch1Only))
    .sort((a, b) => Number(b.isCh1) - Number(a.isCh1));

  if (dryRun) {
    const bySpk = {};
    for (const item of renderQueue) {
      const cast = ELEVENLABS_CAST[item.speaker] || ELEVENLABS_CAST.Justin;
      const k = `${item.speaker} (${cast.languageCode})`;
      bySpk[k] = (bySpk[k] || 0) + 1;
    }
    console.log(`[Dry-Run] Engine=${useElevenLabs ? 'ElevenLabs-V4' : 'Azure'} | Queue=${renderQueue.length} / Total=${corpus.length}`, bySpk);
    return;
  }

  const elevenKey = useElevenLabs ? loadElevenLabsApiKey() : '';
  const edgeMod = useElevenLabs ? null : loadMsEdgeTts();
  const label = useElevenLabs ? 'ElevenLabs-V4' : 'Azure-Neural-HD';
  console.log(`[${label}] Rendering ${renderQueue.length} neural clips (total corpus: ${corpus.length}) with concurrency=${concurrency}...`);
  const workDir = await mkdtemp(path.join(os.tmpdir(), 'river-lab-tts-'));
  const t0 = Date.now();

  try {
    let cursor = 0;
    let done = 0;
    await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, renderQueue.length)) }, async () => {
      while (true) {
        const idx = cursor++;
        if (idx >= renderQueue.length) break;
        const item = renderQueue[idx];
        if (useElevenLabs) {
          await synthesizeOneElevenLabs(elevenKey, item, workDir);
        } else {
          await synthesizeOne(edgeMod.MsEdgeTTS, edgeMod.OUTPUT_FORMAT, item, workDir);
        }
        await rename(path.join(workDir, `${item.id}.m4a`), path.join(destination, `${item.id}.m4a`));
        done++;
        if (done % 20 === 0 || done === renderQueue.length) {
          const sec = ((Date.now() - t0) / 1000).toFixed(1);
          console.log(`  [${label}] ${done}/${renderQueue.length} clips (${sec}s elapsed)`);
        }
      }
    }));

    const manifest = { version: 4, engine: 'ElevenLabs-V4-Multilingual', clips: {}, byText: {} };
    let totalBytes = 0;
    const expectedFiles = new Set();

    for (const item of corpus) {
      const file = `${item.id}.m4a`;
      const full = path.join(destination, file);
      if (!existsSync(full)) continue;
      const sz = (await stat(full)).size;
      totalBytes += sz;
      expectedFiles.add(file);
      const cast = ELEVENLABS_CAST[item.speaker];
      const voice = cast ? `eleven_v4:${cast.voiceId}:${cast.languageCode}` : voiceProfile(item.speaker).voice;
      for (const alias of item.aliases) {
        manifest.clips[alias] = { file, speaker: item.speaker, voice, text: item.text };
      }
      manifest.byText[item.key] = item.id;
    }

    for (const existing of await readdir(destination)) {
      if (existing.endsWith('.m4a') && !expectedFiles.has(existing)) {
        await rm(path.join(destination, existing), { force: true });
      }
    }

    const json = JSON.stringify(manifest, null, 2) + '\n';
    totalBytes += Buffer.byteLength(json);
    await writeFile(path.join(destination, 'manifest.json'), json);

    const sec = ((Date.now() - t0) / 1000).toFixed(1);
    const mb = (totalBytes / (1024 * 1024)).toFixed(2);
    console.log(`[Azure-Neural-HD] Done in ${sec}s! Updated ${renderQueue.length} clips; manifest has ${corpus.length} clips (${mb} MB) -> ${destination}`);
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
