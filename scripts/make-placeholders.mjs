#!/usr/bin/env node
/**
 * Generates CLEARLY LABELLED placeholder media for every video/poster in
 * src/content/assets.json whose status is "placeholder" and whose file is missing.
 *
 * Videos are test patterns, not art: a dark navy field, a moving electric-blue
 * scan line, and a burned-in "PLACEHOLDER · <file> · frame N / t=S" counter.
 * The counter lets us verify scroll→time mapping and reverse scrubbing exactly.
 *
 *   node scripts/make-placeholders.mjs [--force]
 */
import { run, hasFfmpeg, drawtextFont, loadManifest, PUBLIC } from './lib.mjs';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';

if (!hasFfmpeg()) {
  console.error('FFmpeg not found on PATH: cannot create placeholders.');
  process.exit(1);
}
const force = process.argv.includes('--force');
const font = drawtextFont();
const fontOpt = font ? `fontfile='${font}':` : '';

const SPECS = {
  'videos/hero.mp4': { w: 1920, h: 1080, fps: 32, d: 10, scrub: true },
  'videos/hero-720.mp4': { w: 1280, h: 720, fps: 32, d: 10, scrub: true },
  'videos/hero-mobile.mp4': { w: 720, h: 1280, fps: 30, d: 6 },
  'videos/automation.mp4': { w: 1920, h: 1080, fps: 32, d: 5, scrub: true },
  'videos/experience.mp4': { w: 1920, h: 1080, fps: 30, d: 5, scrub: true },
  'videos/closing.mp4': { w: 1920, h: 1080, fps: 32, d: 5, scrub: true },
  'videos/closing-mobile.mp4': { w: 720, h: 1280, fps: 30, d: 5 },
  'posters/hero.webp': { w: 1920, h: 1080 },
  'posters/hero-mobile.webp': { w: 828, h: 1472 },
  'posters/automation.webp': { w: 1920, h: 1080 },
  'posters/experience.webp': { w: 1920, h: 1080 },
  'posters/closing.webp': { w: 1920, h: 1080 },
  'posters/closing-mobile.webp': { w: 828, h: 1472 },
};

const esc = (s) => s.replace(/:/g, '\\:').replace(/'/g, "\\'");

function videoArgs(file, { w, h, fps, d, scrub }) {
  const size = Math.round(Math.min(w, h) / 22);
  const label = esc(`PLACEHOLDER · ${file}`);
  // background: vertical navy gradient (geq), a horizontal scan line sweeping with time
  const vf = [
    `geq=r='6+8*(Y/H)':g='11+14*(Y/H)':b='22+30*(Y/H)'`,
    // in drawbox, w/h are the BOX size: frame size is iw/ih
    `drawbox=x=0:y='t/${d}*ih':w=iw:h=2:color=0x2F6BFF@0.9:t=fill`,
    `drawbox=x=0:y=ih-6:w='max(2\\,t/${d}*iw)':h=6:color=0x7FE3F0@0.9:t=fill`,
    `drawtext=${fontOpt}text='${label}':fontcolor=0x5B8CFF:fontsize=${Math.round(size * 0.55)}:x=(w-tw)/2:y=h*0.38`,
    `drawtext=${fontOpt}text='frame %{frame_num}  t=%{pts\\:flt}':fontcolor=0xEEF2F8:fontsize=${size}:x=(w-tw)/2:y=h*0.48`,
    `drawtext=${fontOpt}text='replace with final asset (see docs/ASSET_MANIFEST.md)':fontcolor=0x7C879A:fontsize=${Math.round(size * 0.4)}:x=(w-tw)/2:y=h*0.60`,
    'format=yuv420p',
  ].join(',');
  const gop = scrub ? ['-g', '8', '-keyint_min', '8', '-sc_threshold', '0', '-bf', '0'] : ['-g', String(fps * 2)];
  return [
    '-y', '-f', 'lavfi', '-i', `color=c=black:s=${w}x${h}:r=${fps}:d=${d}`,
    '-vf', vf, '-an', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'medium', '-crf', '26',
    ...gop, '-movflags', '+faststart', path.join(PUBLIC, file),
  ];
}

function posterArgs(file, { w, h }) {
  const size = Math.round(Math.min(w, h) / 26);
  const vf = [
    `geq=r='6+8*(Y/H)':g='11+14*(Y/H)':b='22+30*(Y/H)'`,
    `drawtext=${fontOpt}text='${esc(`PLACEHOLDER · ${file}`)}':fontcolor=0x5B8CFF@0.7:fontsize=${size}:x=(w-tw)/2:y=h*0.18`,
  ].join(',');
  return [
    '-y', '-f', 'lavfi', '-i', `color=c=black:s=${w}x${h}:d=1`, '-frames:v', '1',
    '-vf', vf, '-c:v', 'libwebp', '-quality', '70', path.join(PUBLIC, file),
  ];
}

const manifest = loadManifest();
let made = 0;
for (const a of manifest) {
  const spec = SPECS[a.file];
  if (!spec || a.status !== 'placeholder') continue;
  const out = path.join(PUBLIC, a.file);
  if (existsSync(out) && !force) continue;
  mkdirSync(path.dirname(out), { recursive: true });
  run('ffmpeg', a.file.endsWith('.mp4') ? videoArgs(a.file, spec) : posterArgs(a.file, spec));
  console.log(`placeholder → public/${a.file}`);
  made++;
}
console.log(made ? `\n${made} placeholder file(s) written.` : 'All placeholders already present (use --force to regenerate).');
