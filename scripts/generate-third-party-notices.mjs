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

// Writes THIRD-PARTY-NOTICES.txt: the licence of every npm package that ships in the application.
// The bundled packages are read from the source maps of the build, so build in production mode first:
//   pnpm build && pnpm licenses:notices
import { globSync } from 'node:fs';
import { access, readdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const PERMISSIVE =
  /\b(MIT|MIT-0|ISC|0BSD|BSD-[23]-Clause|BSD|Apache-2\.0|Unlicense|CC0-1\.0|CC-BY-[34]\.0|BlueOak-1\.0\.0|Python-2\.0|Zlib|OFL-1\.1|WTFPL)\b/;
const product = JSON.parse(await readFile(join(ROOT, 'product.json'), 'utf-8'));
const excluded = product.extensions.excluded.map(folder => `extensions/${folder}/**`);

/** @type {Map<string, {name: string, version: string, license: string, text: string}>} */
const packages = new Map();

/** Returns the folder if it is the one of a package. */
async function exists(directory) {
  return access(join(directory, 'package.json')).then(
    () => directory,
    () => undefined,
  );
}

/** Looks for a package the way Node.js does. */
async function findPackage(name, from) {
  for (let current = from; ; current = dirname(current)) {
    const directory = await exists(join(current, 'node_modules', name));
    if (directory || current === dirname(current)) {
      return directory;
    }
  }
}

async function addPackage(directory) {
  const manifest = JSON.parse(await readFile(join(directory, 'package.json'), 'utf-8'));
  if (!manifest.name || !manifest.version || manifest.name.startsWith('@podman-desktop/')) {
    return undefined;
  }
  const id = `${manifest.name}@${manifest.version}`;
  if (packages.has(id)) {
    return undefined;
  }
  const files = (await readdir(directory)).filter(file => /^(licen[cs]e|copying|notice|thirdpartynotices)/i.test(file));
  const texts = await Promise.all(files.map(file => readFile(join(directory, file), 'utf-8').catch(() => '')));
  const license =
    typeof manifest.license === 'string'
      ? manifest.license
      : (manifest.license?.type ?? manifest.licenses?.map(l => l.type).join(' OR ') ?? 'see text');
  const author = typeof manifest.author === 'string' ? manifest.author : manifest.author?.name;
  packages.set(id, {
    name: manifest.name,
    version: manifest.version,
    license,
    text:
      texts.join('\n').trim() ||
      `No licence file in the package. Declared licence: ${license}. Author: ${author ?? 'not declared'}.`,
  });
  return manifest;
}

// 1. packages bundled in our JavaScript
const outputs = globSync(
  ['packages/{main,renderer,preload*}/dist/**/*.{js,cjs,mjs}', 'extensions/**/dist/*.{js,cjs}'],
  {
    cwd: ROOT,
    exclude: ['**/node_modules/**', '**/builtin/**', ...excluded],
  },
);
let maps = 0;
for (const output of outputs) {
  const file = join(ROOT, output);
  const code = await readFile(file, 'utf-8');
  const inline = code.lastIndexOf('sourceMappingURL=data:application/json');
  let map;
  if (inline >= 0) {
    map = Buffer.from(code.slice(code.indexOf('base64,', inline) + 7).trim(), 'base64').toString();
  } else {
    map = await readFile(`${file}.map`, 'utf-8').catch(() => undefined);
  }
  if (!map) {
    continue;
  }
  maps++;
  for (const source of JSON.parse(map).sources) {
    const index = source?.lastIndexOf('node_modules/') ?? -1;
    if (index < 0) {
      continue;
    }
    const [scope, name] = source.slice(index + 'node_modules/'.length).split('/');
    const packageName = scope.startsWith('@') ? join(scope, name) : scope;
    const directory =
      (await exists(resolve(dirname(file), source.slice(0, index), 'node_modules', packageName))) ??
      // the paths in the maps of the web workers do not start from their folder
      (await findPackage(packageName, dirname(file)));
    if (!directory) {
      throw new Error(`Unable to find the package of ${source} (${output})`);
    }
    await addPackage(directory);
  }
}
if (maps === 0) {
  throw new Error('No source map found: run "pnpm build" first.');
}

// 2. packages copied next to it: the dependencies of the application and their own dependencies
async function addTree(name, from, optional) {
  const directory = await findPackage(name, from);
  if (!directory) {
    if (optional) {
      return;
    }
    throw new Error(`Dependency ${name} of ${from} is not installed`);
  }
  const manifest = await addPackage(directory);
  if (manifest) {
    for (const dependency of Object.keys(manifest.dependencies ?? {})) {
      await addTree(dependency, directory, false);
    }
    for (const dependency of Object.keys(manifest.optionalDependencies ?? {})) {
      await addTree(dependency, directory, true);
    }
  }
}
const root = createRequire(import.meta.url)('../package.json');
for (const dependency of Object.keys(root.dependencies ?? {})) {
  await addTree(dependency, ROOT, false);
}

const sorted = [...packages.values()].sort(
  (a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version),
);
const separator = '='.repeat(80);
await writeFile(
  join(ROOT, 'THIRD-PARTY-NOTICES.txt'),
  [
    `${product.name} includes the following third-party packages.`,
    'The licences of Electron and Chromium are in the files LICENSE.electron.txt and LICENSES.chromium.html.',
    'Generated by scripts/generate-third-party-notices.mjs. Do not edit.',
    ...sorted.map(p => `${separator}\n${p.name} ${p.version}\nLicence: ${p.license}\n${separator}\n\n${p.text}\n`),
  ].join('\n\n'),
);

const summary = Object.groupBy(sorted, p => p.license);
for (const [license, list] of Object.entries(summary).sort((a, b) => b[1].length - a[1].length)) {
  console.log(`${String(list.length).padStart(4)}  ${license}`);
}
console.log(`${sorted.length} packages written to THIRD-PARTY-NOTICES.txt`);
const review = sorted.filter(p => !PERMISSIVE.test(p.license));
if (review.length > 0) {
  console.error('Review these licences before a release:');
  review.forEach(p => console.error(`  ${p.name} ${p.version}: ${p.license}`));
  process.exitCode = 1;
}
