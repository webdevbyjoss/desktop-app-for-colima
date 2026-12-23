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

import type { ApiSenderType } from '@desktop-framework/api/api-sender';
import { beforeEach, expect, test, vi } from 'vitest';

import { ColorRegistry } from './color-registry.js';
import { InjectableColorRegistry } from './color-registry-inject.js';
import type { ConfigurationRegistry } from './configuration-registry.js';
import { THEME_COLORS } from './theme-colors.js';

let upstream: ColorRegistry;
let themed: ColorRegistry;

beforeEach(() => {
  const apiSender = { send: vi.fn(), receive: vi.fn() } as unknown as ApiSenderType;
  const configuration = { onDidChangeConfiguration: vi.fn() } as unknown as ConfigurationRegistry;
  upstream = new ColorRegistry(apiSender, configuration);
  themed = new InjectableColorRegistry(apiSender, configuration);
  upstream.init();
  themed.init();
});

test('every color of the theme exists in the registry', () => {
  const known = upstream.listColors('light').map(color => color.id);
  expect([...THEME_COLORS.keys()].filter(id => !known.includes(id))).toEqual([]);
});

test.each(['light', 'dark'] as const)('the %s theme uses the colors of the theme', name => {
  const values = new Map(themed.listColors(name).map(color => [color.id, color.value]));
  for (const [id, color] of THEME_COLORS) {
    expect(values.get(id), id).toBe(color[name]);
  }
});

test.each(['hc-light', 'hc-dark'])('the %s theme stays as it is upstream', name => {
  expect(themed.listColors(name)).toEqual(upstream.listColors(name));
});
