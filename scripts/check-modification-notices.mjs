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
import { readFileSync } from 'node:fs';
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

if (missing.length > 0) {
  console.error('These upstream files are modified without a notice:');
  missing.forEach(file => console.error(`  ${file}`));
  process.exit(1);
}
console.log(`${modified.length} modified upstream files, all with a notice.`);
