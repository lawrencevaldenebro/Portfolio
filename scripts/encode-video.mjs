#!/usr/bin/env node
/**
 * Encode a master clip (ProRes/PNG-sequence/MP4) into web delivery files.
 *
 *   node scripts/encode-video.mjs <preset> <input> <output> [--crf N] [--fps N] [--grade]
 *
 * presets
 *   scrub-1080  1920w, short GOP (keyint 8), no B-frames: cheap forward AND reverse seeks
 *   scrub-720   1280w, same GOP rules (tablet / mid tier)
 *   loop-mobile 9:16 centre crop → 720x1280, normal GOP, CRF 28 (autoplay loops)
 *   poster      first frame → WebP q78  (use --at <seconds> for another frame)
 *
 * Every output: no audio, yuv420p, +faststart.
 * --grade applies the starting palette grade for Pexels footage (tune per clip).
 */
import { run, hasFfmpeg, probe } from './lib.mjs';
import { statSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const [preset, input, output, ...flags] = process.argv.slice(2);
const flag = (name, def) => {
  const i = flags.indexOf(`--${name}`);
  return i >= 0 ? flags[i + 1] : def;
};

if (!preset || !input || !output) {
  console.error('usage: encode-video.mjs <scrub-1080|scrub-720|loop-mobile|poster> <input> <output> [--crf N] [--fps N] [--at S] [--grade]');
  process.exit(1);
}
if (!hasFfmpeg()) {
  console.error('FFmpeg not found on PATH.');
  process.exit(1);
}
mkdirSync(path.dirname(output), { recursive: true });

const denoise = 'hqdn3d=1.5:1.5:4:4'; // calms AI shimmer and helps compression
const grade = flags.includes('--grade')
  ? ",eq=contrast=1.06:brightness=-0.04:saturation=0.8,colorbalance=rs=-0.05:bs=0.07:rm=-0.03:bm=0.05,curves=master='0/0 0.2/0.12 0.7/0.66 1/0.94'"
  : '';
const fps = flag('fps', '32');

const scrub = (w, crf) => [
  '-y', '-i', input, '-an',
  '-vf', `${denoise}${grade},scale=${w}:-2:flags=lanczos,format=yuv420p`,
  '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1', '-preset', 'slow',
  '-crf', flag('crf', crf),
  '-g', '8', '-keyint_min', '8', '-sc_threshold', '0', '-bf', '0',
  '-r', fps, '-movflags', '+faststart', output,
];

const presets = {
  'scrub-1080': () => scrub(1920, '23'),
  'scrub-720': () => scrub(1280, '24'),
  'loop-mobile': () => [
    '-y', '-i', input, '-an', '-t', flag('t', '6'),
    '-vf', `${denoise}${grade},crop=ih*9/16:ih,scale=720:1280:flags=lanczos,format=yuv420p`,
    '-c:v', 'libx264', '-profile:v', 'main', '-preset', 'slow', '-crf', flag('crf', '28'),
    '-g', '64', '-movflags', '+faststart', output,
  ],
  poster: () => [
    '-y', '-ss', flag('at', '0'), '-i', input, '-frames:v', '1',
    '-vf', `scale=${flag('w', '1920')}:-2:flags=lanczos`,
    '-c:v', 'libwebp', '-quality', '78', output,
  ],
};

if (!presets[preset]) {
  console.error(`unknown preset "${preset}"`);
  process.exit(1);
}

run('ffmpeg', presets[preset]());
const kb = Math.round(statSync(output).size / 1024);
if (preset === 'poster') {
  console.log(`✓ ${output}  ${kb} KB`);
} else {
  const p = probe(output);
  console.log(`✓ ${output}  ${p.width}x${p.height}  ${p.duration.toFixed(2)}s  ${p.fps.toFixed(2)}fps  ${kb} KB  audio:${p.hasAudio}`);
}
