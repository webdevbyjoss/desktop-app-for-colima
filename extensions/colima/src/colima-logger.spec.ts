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

import { expect, test, vi } from 'vitest';

import { ColimaLogger, parseLogLine } from './colima-logger';

test.each([
  ['time="2026" level=info msg="starting colima [profile=dev]"', 'log', 'starting colima [profile=dev]'],
  ['time="2026" level=info msg=done', 'log', 'done'],
  ['time="2026" level=warning msg="port \\"53\\" is used" error="x"', 'warn', 'port "53" is used'],
  ['time="2026" level=fatal msg="no space left"', 'error', 'no space left'],
  ['installing: amd64 OK', 'log', 'installing: amd64 OK'],
])('%s', (line, level, message) => {
  expect(parseLogLine(line)).toEqual({ level, message });
});

test('progress written to stderr is not reported as an error', () => {
  const target = { log: vi.fn(), warn: vi.fn(), error: vi.fn() };
  new ColimaLogger(target, undefined).error('time="1" level=info msg="a"\ntime="1" level=error msg="b"\n');
  expect(target.log.mock.calls).toEqual([['a']]);
  expect(target.error.mock.calls).toEqual([['b']]);
});
