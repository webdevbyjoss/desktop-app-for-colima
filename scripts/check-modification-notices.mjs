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

// Section 4(b) of the Apache License 2.0: every upstream file that we change must say so.
// Files that can hold a comment carry a "Modified in <year> by" notice. The others are listed in CHANGES-FROM-UPSTREAM.md.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const read = file => readFileSync(resolve(ROOT, file), 'utf-8');
const changes = read('CHANGES-FROM-UPSTREAM.md');
const base = /Upstream commit: `([0-9a-f]{40})`/.exec(changes)?.[1];
if (!base) {
  throw new Error('CHANGES-FROM-UPSTREAM.md does not name the upstream commit');
}

const patterns = [...changes.matchAll(/^- `([^`]+)`/gm)].map(match => match[1]);
const isListed = file => patterns.some(p => (p.endsWith('/*') ? file.startsWith(p.slice(0, -1)) : p === file));

const modified = execFileSync('git', ['diff', '--name-only', '--diff-filter=M', base], { cwd: ROOT, encoding: 'utf-8' })
  .split('\n')
  .filter(Boolean);
const missing = modified.filter(file => !isListed(file) && !/Modified in \d{4} by/.test(read(file)));

// Section 4(a) and 4(c): the licence, the credits and the copyright lines stay.
const LEGAL = ['LICENSE', 'NOTICE', 'LICENSING.md', 'CHANGES-FROM-UPSTREAM.md', 'THIRD-PARTY-NOTICES.txt'];
const lost = LEGAL.filter(file => !existsSync(resolve(ROOT, file)));
if (modified.includes('LICENSE')) {
  lost.push('LICENSE (differs from upstream)');
}
const copyrights = text => text.split('\n').filter(line => /copyright (\(c\)|\d{4})/i.test(line));
for (const file of modified.filter(name => /\.([cm]?[jt]s|svelte|css|html|ya?ml|sh)$/.test(name))) {
  const upstream = execFileSync('git', ['show', `${base}:${file}`], { cwd: ROOT, encoding: 'utf-8', maxBuffer: 1e8 });
  const now = read(file);
  if (copyrights(upstream).some(line => !now.includes(line.trim()))) {
    lost.push(`${file} (copyright line)`);
  }
}

for (const [message, files] of [
  ['These upstream files are modified without a notice:', missing],
  ['These legal texts are missing or changed:', lost],
]) {
  if (files.length > 0) {
    console.error(message);
    files.forEach(file => console.error(`  ${file}`));
    process.exitCode = 1;
  }
}
if (process.exitCode) {
  process.exit();
}
console.log(`${modified.length} modified upstream files, all with a notice. Every legal text is in place.`);
