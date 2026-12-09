#!/usr/bin/env node
/**
 * copy_style.mjs — Remotion-only Reference Video Style Study & Config Emitter
 *
 * Adapted from jasonc00person/claude-copy-style (MIT License, Copyright (c) 2026 Jason Cooperson)
 * and blended into the anti-slop-studio Remotion 4.x cluster pipeline (Hyperframes removed).
 *
 * Commands:
 *   node pipeline/copy_style.mjs check
 *   node pipeline/copy_style.mjs init <project-dir>
 *   node pipeline/copy_style.mjs reference <file-or-url> [--from 0:00] [--seconds 60]
 *   node pipeline/copy_style.mjs cuts [--threshold 0.3]
 *   node pipeline/copy_style.mjs sheet [--from 0] [--to 10] [--fps 2]
 *   node pipeline/copy_style.mjs frames --at 3.2,7.5
 *   node pipeline/copy_style.mjs colors [--from 0] [--to 60]
 *   node pipeline/copy_style.mjs review [--no-whisper] [--max-bursts 4]
 *   node pipeline/copy_style.mjs emit-config [--preset agency-paper] [--palette agency-cream] [--caption FOCAL_REC] [--custom-palette]
 *   node pipeline/copy_style.mjs snap [--props remotion_props.json]
 *   node pipeline/copy_style.mjs render [--props remotion_props.json]
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = path.resolve(SCRIPT_DIR, '..');
const REMOTION_DIR = path.join(STUDIO_ROOT, 'remotion-engine');
const STYLE_CARD_TEMPLATE = path.join(STUDIO_ROOT, 'skill', 'copy-video-style', 'style-card.md');
const DEFAULT_CONFIG_PATH = path.join(STUDIO_ROOT, 'pipeline_config.json');
const MAX_STUDY_CAP = 180;
const WIN = process.platform === 'win32';

const die = (msg) => {
  console.error('\n[copy_style] ' + msg + '\n');
  process.exit(1);
};

function quoteWinPath(value) {
  const s = String(value);
  const escaped = s.replace(/"/g, '\\"');
  return `"${escaped}"`;
}

function readJsonSafe(filePath, { required = true, fallback = null, missingMessage = null } = {}) {
  if (!fs.existsSync(filePath)) {
    if (!required) return fallback;
    die(missingMessage || `Missing JSON file: ${filePath}`);
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    die(`Invalid JSON in ${filePath}: ${err.message}`);
  }
}

function parseJsonSafe(rawText, label) {
  try {
    return JSON.parse(rawText);
  } catch (err) {
    die(`Invalid JSON from ${label}: ${err.message}`);
  }
}

function run(cmd, args, opts = {}) {
  const isCmd = WIN && (cmd === 'npx' || cmd === 'npm');
  const bin = isCmd ? `${cmd}.cmd` : cmd;
  const finalArgs = isCmd ? args.map((a) => (/[\s"&|<>^()]/.test(String(a)) ? quoteWinPath(a) : String(a))) : args;
  const r = spawnSync(bin, finalArgs, {
    cwd: opts.cwd || process.cwd(),
    encoding: opts.binary ? 'buffer' : 'utf8',
    maxBuffer: 1 << 30,
    shell: isCmd,
    env: { ...process.env, ...(opts.env || {}) },
    stdio: opts.inherit ? 'inherit' : 'pipe',
  });
  if (r.error) return { code: 127, out: '', err: String(r.error.message) };
  return { code: r.status ?? 0, out: r.stdout, err: r.stderr ? String(r.stderr) : '' };
}

function parseArgs(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const v = argv[i + 1];
      if (v === undefined || v.startsWith('--')) o[k] = true;
      else {
        o[k] = v;
        i++;
      }
    } else {
      o._.push(a);
    }
  }
  return o;
}

function secs(v, label) {
  if (v === undefined || v === true) return undefined;
  const parts = String(v).split(':').map(Number);
  if (parts.some((p) => !Number.isFinite(p) || p < 0)) {
    die(`${label} should be seconds (12.5) or mm:ss (1:05), got "${v}".`);
  }
  return parts.reduce((t, p) => t * 60 + p, 0);
}

const clock = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

function probe(file, runFn = run) {
  const r = runFn('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', file]);
  if (r.code) die(`ffprobe could not read ${file}\n${r.err}`);
  const j = parseJsonSafe(r.out, `ffprobe (${file})`);
  const v = (j.streams || []).find((s) => s.codec_type === 'video');
  if (!v) die(`${file} has no video stream.`);
  const rawW = Number(v.width);
  const rawH = Number(v.height);
  if (!Number.isFinite(rawW) || !Number.isFinite(rawH) || rawW <= 0 || rawH <= 0) {
    die(`${file} has invalid video dimensions (${v.width}x${v.height}).`);
  }
  let rot = 0;
  for (const sd of v.side_data_list || []) if (sd.rotation !== undefined) rot = +sd.rotation;
  if (v.tags && v.tags.rotate) rot = +v.tags.rotate;
  const swap = Math.abs(rot) % 180 === 90;
  const rateExpr = v.avg_frame_rate && v.avg_frame_rate !== '0/0' ? v.avg_frame_rate : v.r_frame_rate || '30/1';
  const [n, d] = String(rateExpr).split('/').map(Number);
  const rawFps = d ? n / d : n;
  const fps = Number.isFinite(rawFps) && rawFps > 0 ? rawFps : 30;
  const rawDuration = Number(j.format?.duration ?? v.duration ?? 0);
  const duration = Number.isFinite(rawDuration) && rawDuration >= 0 ? rawDuration : 0;
  return {
    w: swap ? rawH : rawW,
    h: swap ? rawW : rawH,
    fps,
    duration,
  };
}

const shapeOf = (w, h) =>
  Math.abs(w - h) / Math.max(w, h) < 0.08 ? 'square' : w > h ? 'landscape' : 'vertical';

function projectRoot() {
  if (fs.existsSync('reference') && fs.existsSync('study')) return process.cwd();
  die('Run this inside an initialized style study folder (node pipeline/copy_style.mjs init <dir>).');
}

function loadInfo() {
  projectRoot();
  return readJsonSafe('reference/info.json', {
    required: true,
    missingMessage: 'No reference yet. Run: node pipeline/copy_style.mjs reference <file-or-url>',
  });
}

function span(o, inf) {
  const from = secs(o.from, '--from') ?? 0;
  const to = Math.min(secs(o.to, '--to') ?? inf.seconds, inf.seconds);
  if (!(to > from)) die(`Empty range --from ${from} --to ${to} (studied clip is 0..${inf.seconds}s).`);
  return [from, to];
}

// ---------- check
function check() {
  const rows = [];
  let ok = true;
  const add = (good, what, detail, fix) => {
    rows.push([good, what, detail, fix]);
    if (good === false) ok = false;
  };
  const nv = process.versions.node.split('.').map(Number);
  add(nv[0] >= 18, 'Node.js', 'v' + process.versions.node, 'Install Node 18+ (22 LTS recommended).');

  const ff = run('ffmpeg', ['-hide_banner', '-version']);
  const fp = run('ffprobe', ['-hide_banner', '-version']);
  add(
    ff.code === 0 && fp.code === 0,
    'ffmpeg / ffprobe',
    ff.code === 0 ? ff.out.split('\n')[0].split(' ').slice(0, 3).join(' ') : 'not found',
    WIN ? 'Run: winget install --id Gyan.FFmpeg' : 'Install ffmpeg and ffprobe on PATH.'
  );

  const yt = run('yt-dlp', ['--version']);
  add(
    yt.code === 0 ? true : 'warn',
    'yt-dlp (optional URL download)',
    yt.code === 0 ? yt.out.trim() : 'not found',
    WIN ? 'Optional. Install with: winget install --id yt-dlp.yt-dlp' : 'Optional for downloading URLs.'
  );

  const hasRemotion =
    fs.existsSync(path.join(REMOTION_DIR, 'render.mjs')) &&
    fs.existsSync(path.join(REMOTION_DIR, 'node_modules', 'remotion'));
  add(
    hasRemotion,
    'Remotion engine',
    hasRemotion ? 'ready (remotion-engine/)' : 'dependencies missing',
    `Run: cd ${quoteWinPath(REMOTION_DIR)} && npm install`
  );

  console.log('');
  for (const [g, what, detail, fix] of rows) {
    const icon = g === true ? '[OK]' : g === 'warn' ? '[WARN]' : '[FAIL]';
    console.log(`${icon} ${what}: ${detail}`);
    if (g !== true && fix) console.log(`       -> ${fix}`);
  }
  console.log(ok ? '\nAll set for Remotion-only reference style study.' : '\nFix [FAIL] items above first.');
  process.exit(ok ? 0 : 1);
}

// ---------- init
function init(o) {
  const rawDir = o._[1] || die('Usage: node pipeline/copy_style.mjs init <name-or-path>');
  const dir = path.isAbsolute(rawDir) || rawDir.includes(path.sep) || rawDir.includes('/')
    ? path.resolve(rawDir)
    : path.join(STUDIO_ROOT, 'output', 'styles', rawDir);

  for (const d of ['reference', 'study/sheets', 'study/frames', 'renders']) {
    fs.mkdirSync(path.join(dir, d), { recursive: true });
  }
  const cardDest = path.join(dir, 'style-card.md');
  if (!fs.existsSync(cardDest) && fs.existsSync(STYLE_CARD_TEMPLATE)) {
    fs.copyFileSync(STYLE_CARD_TEMPLATE, cardDest);
  }
  console.log(`Initialized style study project -> ${dir}`);
  console.log(`Next:\n  cd ${quoteWinPath(dir)}\n  node ${quoteWinPath(path.join(SCRIPT_DIR, 'copy_style.mjs'))} reference <file-or-url>`);
}

// ---------- reference
function reference(o) {
  projectRoot();
  const src = o._[1] || die('Usage: node pipeline/copy_style.mjs reference <file-or-url> [--from 0:00] [--seconds 60]');
  let file = src;
  if (/^https?:\/\//i.test(src)) {
    if (run('yt-dlp', ['--version']).code !== 0) {
      die('Downloading from a URL requires yt-dlp, or save the MP4 locally and pass its file path.');
    }
    for (const f of fs.readdirSync('reference')) if (f.startsWith('source.')) fs.rmSync(path.join('reference', f));
    console.log('Downloading reference video...');
    const r = run(
      'yt-dlp',
      ['--no-playlist', '-f', 'bv*[height<=1080]+ba/b[height<=1080]/bv*+ba/b', '--merge-output-format', 'mp4', '-o', 'reference/source.%(ext)s', src],
      { inherit: true }
    );
    const got = fs.readdirSync('reference').find((f) => f.startsWith('source.') && !/\.(part|ytdl)$/.test(f));
    if (r.code || !got) die('Download failed. Save the video locally and pass its file path.');
    file = path.join('reference', got);
  } else if (!fs.existsSync(src)) {
    die(`Cannot find reference file: ${src}`);
  }

  const p = probe(file);
  const from = secs(o.from, '--from') ?? 0;
  const want = Math.min(MAX_STUDY_CAP, secs(o.seconds, '--seconds') ?? 60);
  if (from >= p.duration) die(`Video duration is ${p.duration.toFixed(1)}s; --from ${from} is past end.`);
  const seconds = Math.min(want, p.duration - from);
  const longSide = Math.max(p.w, p.h);
  const k = longSide > 1280 ? 1280 / longSide : 1;
  const W = Math.round((p.w * k) / 2) * 2;
  const H = Math.round((p.h * k) / 2) * 2;

  console.log(`Normalizing ${clock(from)}..${clock(from + seconds)} of ${path.basename(file)} -> reference/study.mp4`);
  const r = run('ffmpeg', [
    '-v', 'error', '-y', '-ss', String(from), '-i', file, '-t', String(seconds),
    '-vf', `scale=${W}:${H}:flags=lanczos,setsar=1,format=yuv420p`,
    ...(p.fps > 61 ? ['-r', '60'] : []),
    '-c:a', 'aac', '-b:a', '128k', '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-movflags', '+faststart',
    'reference/study.mp4',
  ]);
  if (r.code) die('ffmpeg failed:\n' + r.err.slice(-800));

  const inf = {
    source: path.resolve(file),
    from,
    seconds: +seconds.toFixed(3),
    width: p.w,
    height: p.h,
    fps: +p.fps.toFixed(3),
    shape: shapeOf(p.w, p.h),
    total: +p.duration.toFixed(1),
  };
  fs.writeFileSync('reference/info.json', JSON.stringify(inf, null, 2));
  console.log(`Ready: reference/study.mp4 (${seconds.toFixed(1)}s, ${p.w}x${p.h} ${inf.shape}, ${inf.fps} fps)`);
}

// ---------- cuts
function cuts(o) {
  const inf = loadInfo();
  const th = +(o.threshold || 0.3);
  const r = run('ffmpeg', [
    '-hide_banner', '-i', 'reference/study.mp4',
    '-vf', `select='gt(scene,${th})',showinfo`, '-an', '-f', 'null', '-',
  ]);
  if (r.code) die('ffmpeg failed:\n' + r.err.slice(-800));
  const t = [...r.err.matchAll(/pts_time:([\d.]+)/g)].map((m) => +(+m[1]).toFixed(2));
  const edges = [0, ...t, inf.seconds];
  const shots = edges.slice(1).map((e, i) => +(e - edges[i]).toFixed(2));
  const avg = inf.seconds / Math.max(1, shots.length);
  const out = {
    threshold: th,
    changes: t,
    count: t.length,
    per_minute: +((t.length / Math.max(0.1, inf.seconds)) * 60).toFixed(1),
    average_shot: +avg.toFixed(2),
    shortest: Math.min(...shots),
    longest: Math.max(...shots),
    shots,
  };
  fs.writeFileSync('study/cuts.json', JSON.stringify(out, null, 2));
  console.log(`Wrote study/cuts.json: ${t.length} cuts (${out.per_minute}/min, avg ${out.average_shot}s, longest ${out.longest}s)`);
}

// ---------- sheet
function sheet(o) {
  const inf = loadInfo();
  const [from, to] = span(o, inf);
  const fps = +(o.fps || (to - from > 20 ? 1 : to - from > 6 ? 2 : 6));
  if (!(fps > 0 && fps <= 30)) die('--fps must be between 0.2 and 30.');
  const [tw, th, cols, rows] =
    inf.shape === 'vertical' ? [216, 384, 8, 4] : inf.shape === 'square' ? [288, 288, 6, 5] : [384, 216, 6, 5];
  const n = Math.max(1, Math.floor((to - from) * fps + 1e-6));
  const per = cols * rows;
  const pages = Math.ceil(n / per);
  const label = `${from.toFixed(1)}-${to.toFixed(1)}s@${fps}fps`;
  for (const f of fs.readdirSync('study/sheets')) if (f.startsWith(label + '-')) fs.rmSync(path.join('study/sheets', f));

  const r = run('ffmpeg', [
    '-v', 'error', '-y', '-ss', String(from), '-i', 'reference/study.mp4', '-t', String(to - from),
    '-vf', `fps=${fps}:start_time=0,scale=${tw}:${th}:force_original_aspect_ratio=decrease,pad=${tw}:${th}:(ow-iw)/2:(oh-ih)/2:color=black,tile=${cols}x${rows}:padding=6:margin=6:color=white`,
    '-frames:v', String(pages), '-q:v', '3', `study/sheets/${label}-%02d.jpg`,
  ]);
  if (r.code) die('ffmpeg failed:\n' + r.err.slice(-800));
  const made = fs.readdirSync('study/sheets').filter((f) => f.startsWith(label + '-') && f.endsWith('.jpg')).sort();
  const index = made.map((f, p) => ({
    sheet: `study/sheets/${f}`,
    tiles: Array.from({ length: Math.min(per, n - p * per) }, (_, i) => +(from + (p * per + i) / fps).toFixed(3)),
  }));
  fs.writeFileSync(`study/sheets/${label}.json`, JSON.stringify({ cols, rows, pages: index }, null, 2));
  console.log(`Wrote ${made.length} contact sheet(s) -> study/sheets/${label}-*.jpg`);
}

// ---------- frames
function frames(o) {
  const inf = loadInfo();
  const at = String(o.at || die('Usage: node pipeline/copy_style.mjs frames --at 3.2,7.5'))
    .split(',')
    .map((v) => secs(v.trim(), '--at'));
  const longSide = Math.max(inf.width, inf.height);
  const k = longSide > 1920 ? 1920 / longSide : 1;
  const W = Math.round((inf.width * k) / 2) * 2;
  const H = Math.round((inf.height * k) / 2) * 2;

  for (const t of at) {
    if (t > inf.seconds) {
      console.log(`[skip] ${t}s exceeds studied clip (${inf.seconds}s)`);
      continue;
    }
    const out = `study/frames/at-${t.toFixed(2)}s.png`;
    const r = fs.existsSync(inf.source)
      ? run('ffmpeg', ['-v', 'error', '-y', '-ss', String(inf.from + t), '-i', inf.source, '-frames:v', '1', '-vf', `scale=${W}:${H}:flags=lanczos`, out])
      : run('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', 'reference/study.mp4', '-frames:v', '1', out]);
    console.log(r.code ? `[warn] could not extract ${t}s` : `Wrote ${out}`);
  }
}

// ---------- colors
function colors(o) {
  const inf = loadInfo();
  const [from, to] = span(o, inf);
  const w = inf.shape === 'vertical' ? 54 : 96;
  const h = inf.shape === 'vertical' ? 96 : inf.shape === 'square' ? 96 : 54;
  const r = run(
    'ffmpeg',
    ['-v', 'error', '-ss', String(from), '-i', 'reference/study.mp4', '-t', String(to - from), '-vf', `fps=2,scale=${w}:${h}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
    { binary: true }
  );
  if (r.code || !r.out.length) die('ffmpeg could not sample frames.');
  const px = r.out;
  const total = px.length / 3;
  const bins = new Map();
  for (let i = 0; i < px.length; i += 3) {
    const key = ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4);
    const b = bins.get(key) || [0, 0, 0, 0];
    b[0]++;
    b[1] += px[i];
    b[2] += px[i + 1];
    b[3] += px[i + 2];
    bins.set(key, b);
  }
  const list = [...bins.values()].map((b) => ({ n: b[0], c: [b[1] / b[0], b[2] / b[0], b[3] / b[0]] })).sort((a, b) => b.n - a.n);
  const merged = [];
  for (const e of list) {
    const m = merged.find((x) => Math.hypot(x.c[0] - e.c[0], x.c[1] - e.c[1], x.c[2] - e.c[2]) < 38);
    if (m) {
      const n = m.n + e.n;
      m.c = m.c.map((v, j) => (v * m.n + e.c[j] * e.n) / n);
      m.n = n;
    } else {
      merged.push({ ...e });
    }
  }
  const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  const sat = (c) => {
    const mx = Math.max(...c);
    const mn = Math.min(...c);
    return { s: mx ? (mx - mn) / mx : 0, v: mx / 255 };
  };
  const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  merged.sort((a, b) => b.n - a.n);
  const main = merged.filter((m) => m.n / total >= 0.01).slice(0, 8);
  const accents = merged.filter((m) => !main.includes(m) && m.n / total >= 0.002 && sat(m.c).s > 0.45 && sat(m.c).v > 0.35).slice(0, 4);
  const row = (m) => ({
    hex: hex(m.c),
    share: +((m.n / total) * 100).toFixed(1),
    saturated: sat(m.c).s > 0.45 && sat(m.c).v > 0.35,
    luminance: Math.round(lum(m.c)),
  });
  const out = { from, to, main: main.map(row), accents: accents.map(row) };
  fs.writeFileSync('study/colors.json', JSON.stringify(out, null, 2));
  console.log('Wrote study/colors.json:');
  for (const c of out.main) console.log(`  ${c.hex}  ${String(c.share).padStart(5)}%${c.saturated ? '  (bold)' : ''}`);
  if (out.accents.length) console.log('  Accents: ' + out.accents.map((c) => `${c.hex} (${c.share}%)`).join(', '));
}

// ---------- emit-config (Remotion-only bridge)
function emitConfig(o) {
  const inf = loadInfo();
  const baseCfg = readJsonSafe(DEFAULT_CONFIG_PATH);
  const colorsJson = readJsonSafe('study/colors.json', { required: false });
  const cutsJson = readJsonSafe('study/cuts.json', { required: false });

  const preset = o.preset || baseCfg.visualSystem.editorialPreset || 'agency-paper';
  const paletteId = o.palette || baseCfg.visualSystem.palette || 'agency-cream';
  const captionStyle = o.caption || baseCfg.captions.style || 'FOCAL_REC';
  const dims = inf.shape === 'landscape' ? [1920, 1080] : inf.shape === 'square' ? [1080, 1080] : [1080, 1920];
  const aspect = inf.shape === 'landscape' ? '16:9' : inf.shape === 'square' ? '1:1' : '9:16';

  const cfg = structuredClone(baseCfg);
  cfg.name = o.name || `Copied Style (${path.basename(process.cwd())})`;
  cfg.project = { aspect, width: dims[0], height: dims[1], fps: Math.min(30, Math.round(inf.fps || 30)) };
  cfg.visualSystem.editorialPreset = preset;
  cfg.visualSystem.palette = paletteId;
  cfg.captions.style = captionStyle;

  if (o['custom-palette'] && colorsJson && colorsJson.main?.length) {
    const bgItem = colorsJson.main[0];
    const isDark = (bgItem.luminance ?? 200) < 110;
    const accentItem = colorsJson.accents?.[0] || colorsJson.main.find((c) => c.saturated) || colorsJson.main[1];
    cfg.visualSystem.customPalette = {
      bg: bgItem.hex,
      ink: isDark ? '#F3EAD8' : '#121212',
      accent: accentItem ? accentItem.hex : cfg.captions.accentColor,
      isDark,
    };
    if (accentItem) cfg.captions.accentColor = accentItem.hex;
  }

  if (cutsJson && cutsJson.per_minute >= 18) {
    cfg.motionAndArt.brollInsertDensity = 'high-beats';
  }

  fs.writeFileSync('pipeline_config.json', JSON.stringify(cfg, null, 2));

  const sampleProps = {
    projectTitle: path.basename(process.cwd()),
    fps: cfg.project.fps,
    width: cfg.project.width,
    height: cfg.project.height,
    durationInSeconds: 8,
    sourceWidth: cfg.project.width,
    sourceHeight: cfg.project.height,
    faceTrack: [{ t: 0, cx: 0.5, cy: 0.42 }],
    captionYNorm: 0.74,
    preferredOverlayZone: 'top_banner',
    words: [
      { word: 'Reference', start: 0.2, end: 0.7 },
      { word: 'style', start: 0.75, end: 1.2 },
      { word: 'built', start: 1.25, end: 1.7 },
      { word: 'in', start: 1.75, end: 1.95 },
      { word: 'Remotion', start: 2.0, end: 2.8 },
    ],
    phrases: [
      {
        start: 0.2,
        end: 2.8,
        text: 'reference style built in Remotion',
        heroWord: 'Remotion',
        heroIndex: 4,
        words: [
          { word: 'reference', start: 0.2, end: 0.7 },
          { word: 'style', start: 0.75, end: 1.2 },
          { word: 'built in', start: 1.25, end: 1.95 },
          { word: 'Remotion', start: 2.0, end: 2.8 },
        ],
      },
    ],
    cues: [
      {
        id: 'cue_style_preview_1',
        t: 2.9,
        dur: 4.5,
        kind: 'editorial_callout',
        preset,
        layerMode: 'split_card',
        headline: 'STYLE CARD',
        subtext: 'Extracted pacing and palette mapped to Remotion',
        badgeText: 'REMOTION ONLY',
        noteText: `${cutsJson ? cutsJson.per_minute : '12'} CUTS/MIN`,
      },
    ],
    config: cfg,
  };
  fs.writeFileSync('remotion_props.json', JSON.stringify(sampleProps, null, 2));
  console.log('Wrote pipeline_config.json and remotion_props.json (Remotion MasterTalkingHead).');
  console.log('Apply to your own footage with:');
  console.log(
    `  py -3.14 ${quoteWinPath(path.join(STUDIO_ROOT, 'pipeline', 'run_pipeline.py'))} --video ${quoteWinPath(path.join('raw-footage', 'your_clip.mp4'))} --config ${quoteWinPath(path.resolve('pipeline_config.json'))}`
  );
}

// ---------- review (deep motion/camera + flash + audio onset + auto burst sheets)
function review(o) {
  loadInfo();
  const pyArgs = ['-3.14', path.join(SCRIPT_DIR, 'review_video.py'), '--video', 'reference/study.mp4', '--out', 'study/review.json'];
  if (o.config) pyArgs.push('--config', path.resolve(o.config));
  if (o['max-bursts']) pyArgs.push('--max-bursts', String(o['max-bursts']));
  if (o['no-whisper']) pyArgs.push('--no-whisper');
  const r = run('py', pyArgs, { inherit: true });
  if (r.code) die('review_video.py failed.');

  const rev = readJsonSafe('study/review.json');
  const bursts = rev.visual_bursts?.motion_bursts || [];
  for (const b of bursts) {
    sheet({ from: b.from_s, to: b.to_s, fps: 12 });
  }
  const peakFrames = rev.visual_bursts?.peak_frames_s || [];
  if (peakFrames.length) {
    frames({ at: peakFrames.join(',') });
  }
  console.log('\nReview Pack ready: study/review.json + 12fps burst sheets + peak PNG frames.');
}

// ---------- snap / render via remotion-engine/render.mjs
function remotionRender(o, stillsOnly) {
  projectRoot();
  const propsPath = path.resolve(o.props || 'remotion_props.json');
  if (!fs.existsSync(propsPath)) die(`Missing ${propsPath}. Run: node pipeline/copy_style.mjs emit-config`);
  const outDir = path.resolve(o.out || 'renders');
  const args = [path.join(REMOTION_DIR, 'render.mjs'), propsPath, '--out', outDir];
  if (stillsOnly) args.push('--stills');
  const r = run('node', args, { cwd: REMOTION_DIR, inherit: true });
  if (r.code) die('Remotion render failed.');
}

export { parseJsonSafe, probe, quoteWinPath, readJsonSafe, shapeOf };

// ---------- main
const isMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const o = parseArgs(process.argv.slice(2));
  const cmd = o._[0];
  const CMDS = {
    check,
    init,
    reference,
    cuts,
    sheet,
    frames,
    colors,
    review,
    'emit-config': emitConfig,
    snap: (opts) => remotionRender(opts, true),
    render: (opts) => remotionRender(opts, false),
  };

  if (!CMDS[cmd]) {
    console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 18).map((l) => l.replace(/^ \* ?/, '')).join('\n'));
    process.exit(cmd ? 1 : 0);
  }
  CMDS[cmd](o);
}
