/**********************************************************************
 * Copyright (C) 2026 Desktop app for Colima contributors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *
 * SPDX-License-Identifier: Apache-2.0
 ***********************************************************************/

// Draws every icon of the application from the shapes below. Run it after changing them:
//   node scripts/generate-icons.mjs
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import sharp from 'sharp';

const ROOT = resolve(import.meta.dirname, '..');
const NAME = 'Desktop app for Colima';

// a "C" ring around three stacked layers, on a 16x16 grid
const RING = 'M12.6 3.4A6.5 6.5 0 1 0 12.6 12.6';
const LAYERS = [
  [6, 5, 5],
  [5.2, 7.25, 7.6],
  [6, 9.5, 5],
];

const layer = ([x, y, width], fill, opacity = 1) =>
  `<rect x="${x}" y="${y}" width="${width}" height="1.5" rx="0.75" fill="${fill}" fill-opacity="${opacity}"/>`;
const ring = (stroke, width = 1.5) =>
  `<path d="${RING}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;

function trayIcon(color, state) {
  let content = ring(color);
  if (state === 'default') {
    content += LAYERS.map(l => layer(l, color)).join('');
  } else if (state === 'error') {
    content += `<rect x="7.25" y="4.6" width="1.6" height="4.4" rx="0.8" fill="${color}"/><circle cx="8.05" cy="10.9" r="0.95" fill="${color}"/>`;
  } else if (state.startsWith('step')) {
    const step = Number(state.slice(4));
    content += LAYERS.map((l, index) => layer(l, color, LAYERS.length - index <= step ? 1 : 0.3)).join('');
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">${content}</svg>\n`;
}

// macOS icons keep a margin around the rounded square
function appIcon({ margin = 100, background = true } = {}) {
  const size = 1024;
  const inner = size - margin * 2;
  const scale = (inner * (background ? 0.62 : 1)) / 16;
  const offset = (size - 16 * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0f766e"/><stop offset="1" stop-color="#0c2d48"/></linearGradient>
    <linearGradient id="mark" x1="0" y1="0" x2="16" y2="16" gradientUnits="userSpaceOnUse"><stop stop-color="${background ? '#d9fbf2' : '#14b8a6'}"/><stop offset="1" stop-color="${background ? '#7dd3fc' : '#0369a1'}"/></linearGradient>
  </defs>
  ${background ? `<rect x="${margin}" y="${margin}" width="${inner}" height="${inner}" rx="${inner * 0.225}" fill="url(#bg)"/>` : ''}
  <g transform="translate(${offset} ${offset}) scale(${scale})">${ring('url(#mark)')}${LAYERS.map(l => layer(l, 'url(#mark)')).join('')}</g>
</svg>\n`;
}

const dmgBackground = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="760" viewBox="0 0 540 380" font-family="Helvetica, Arial, sans-serif" text-anchor="middle" fill="#0c2d48">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f0fdfa"/><stop offset="1" stop-color="#e0f2fe"/></linearGradient></defs>
  <rect width="540" height="380" fill="url(#g)"/>
  <text x="270" y="72" font-size="30">${NAME}</text>
  <path d="M210 166H330M322 160l8 6-8 6" fill="none" stroke="#0c2d48" stroke-width="1.5"/>
  <text x="270" y="290" font-size="12">Drag ${NAME} to the Applications folder to install it</text>
</svg>`;

// neutral pictures of the dashboard cards: one glyph on a soft background
const CARD_GLYPHS = {
  container: '<rect x="-60" y="-38" width="120" height="76" rx="8"/><path d="M-30 -38V38M0 -38V38M30 -38V38"/>',
  cluster:
    '<circle r="18"/><circle cx="-70" cy="-40" r="14"/><circle cx="70" cy="-40" r="14"/><circle cx="-70" cy="40" r="14"/><circle cx="70" cy="40" r="14"/><path d="M-16 -9L-58 -33M16 -9L58 -33M-16 9L-58 33M16 9L58 33"/>',
  extension:
    '<rect x="-58" y="-48" width="50" height="50" rx="8"/><rect x="8" y="-48" width="50" height="50" rx="8"/><rect x="-58" y="14" width="50" height="50" rx="8"/><path d="M33 16V62M10 39H56"/>',
  terminal: '<rect x="-72" y="-48" width="144" height="96" rx="10"/><path d="M-46 -18L-24 2L-46 22M-10 24H30"/>',
};
const card = glyph => `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="-160 -90 320 180">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0f766e"/><stop offset="1" stop-color="#0c2d48"/></linearGradient></defs>
  <rect x="-160" y="-90" width="320" height="180" fill="url(#g)"/>
  <g fill="none" stroke="#d9fbf2" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${CARD_GLYPHS[glyph]}</g>
</svg>`;

const png = (svg, size, file) =>
  sharp(Buffer.from(svg), { density: 288 })
    .resize(size, undefined, { fit: 'contain' })
    .png({ compressionLevel: 9 })
    .toFile(join(ROOT, file));

// tray and menu bar
const TRAY = 'packages/main/src/assets';
for (const state of ['default', 'empty', 'error', 'step0', 'step1', 'step2', 'step3']) {
  const base = state === 'default' ? 'tray-icon' : `tray-icon-${state}`;
  for (const [suffix, color] of [
    ['', '#0f766e'],
    ['Dark', '#fff'],
    ['Template', 'black'],
  ]) {
    const svg = trayIcon(color, state);
    await writeFile(join(ROOT, TRAY, `${base}${suffix}.svg`), svg);
    await png(svg, 16, `${TRAY}/${base}${suffix}.png`);
    await png(svg, 32, `${TRAY}/${base}${suffix}@2x.png`);
  }
}

// application
await writeFile(join(ROOT, 'buildResources/icon.svg'), appIcon());
await png(appIcon(), 1024, 'buildResources/icon.png');
await png(appIcon(), 512, 'buildResources/icon-512x512.png');
await png(dmgBackground, 540, 'buildResources/dmg-background.png');
await png(dmgBackground, 1080, 'buildResources/dmg-background@2x.png');
await png(appIcon({ margin: 40, background: false }), 400, 'packages/renderer/src/lib/images/logo.png');
await png(appIcon({ margin: 0 }), 256, 'extensions/colima/icon.png');
await png(appIcon({ margin: 0 }), 256, 'extensions/registries/icon.png');

// dashboard cards
const EXPLORE = 'packages/main/src/assets/explore-features-images';
await png(card('container'), 960, `${EXPLORE}/start-a-container.png`);
await png(card('cluster'), 960, `${EXPLORE}/explore-kubernetes.png`);
await png(card('extension'), 960, `${EXPLORE}/install-extensions.png`);
await png(card('terminal'), 960, `${EXPLORE}/manage-docker.png`);

if (process.platform === 'darwin') {
  const work = await mkdtemp(join(tmpdir(), 'icons-'));
  const iconset = join(work, 'icon.iconset');
  await mkdir(iconset);
  for (const size of [16, 32, 128, 256, 512]) {
    for (const scale of [1, 2]) {
      await sharp(Buffer.from(appIcon()), { density: 144 })
        .resize(size * scale)
        .png()
        .toFile(join(iconset, `icon_${size}x${size}${scale === 2 ? '@2x' : ''}.png`));
    }
  }
  execFileSync('iconutil', ['-c', 'icns', iconset, '-o', join(ROOT, 'buildResources/icon.icns')]);
  await rm(work, { recursive: true });
}
