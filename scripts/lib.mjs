// Shared helpers for asset scripts (Node ≥20, FFmpeg on PATH).
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PUBLIC = path.join(ROOT, 'public');

export function run(cmd, args, { quiet = true } = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  if (r.status !== 0) {
    throw new Error(`${cmd} failed (${r.status}):\n${(r.stderr || '').split('\n').slice(-12).join('\n')}`);
  }
  if (!quiet) process.stdout.write(r.stdout);
  return r.stdout;
}

export function hasFfmpeg() {
  return spawnSync('ffmpeg', ['-version']).status === 0;
}

/** ffprobe → { width, height, duration, fps, frames, codec, hasAudio } */
export function probe(file) {
  const out = run('ffprobe', [
    '-v', 'error', '-show_streams', '-show_format', '-of', 'json', file,
  ]);
  const j = JSON.parse(out);
  const v = j.streams.find((s) => s.codec_type === 'video');
  const [n, d] = (v?.avg_frame_rate || '0/1').split('/').map(Number);
  return {
    width: v?.width,
    height: v?.height,
    codec: v?.codec_name,
    fps: d ? n / d : 0,
    frames: Number(v?.nb_frames) || undefined,
    duration: Number(j.format?.duration) || 0,
    hasAudio: j.streams.some((s) => s.codec_type === 'audio'),
  };
}

/** A monospace TTF for FFmpeg drawtext, escaped for the filter graph. */
export function drawtextFont() {
  const candidates = [
    'C:/Windows/Fonts/consola.ttf',
    'C:/Windows/Fonts/cour.ttf',
    'C:/Windows/Fonts/arial.ttf',
    '/System/Library/Fonts/Menlo.ttc',
    '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',
  ];
  const f = candidates.find((c) => existsSync(c));
  if (!f) return null;
  return f.replace(/\\/g, '/').replace(/:/g, '\\:');
}

export function loadManifest() {
  return JSON.parse(readFileSync(path.join(ROOT, 'src/content/assets.json'), 'utf8')).assets;
}
