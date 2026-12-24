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

import { expect, test } from 'vitest';

import { fitColumns } from './fit-columns';
import { Column } from './table';

const columns = [
  new Column<string>('Status', { width: '70px' }),
  new Column<string>('Name', { width: '2fr' }),
  new Column<string>('Environment', {}),
  new Column<string>('Image', { width: '3fr' }),
  new Column<string>('Uptime', {}),
  new Column<string>('Actions', { align: 'right', width: '150px' }),
];
const titles = (width: number): string[] => fitColumns(columns, width, 84, 3).map(column => column.title);

test('all columns show when there is room, or when the width is not known yet', () => {
  expect(titles(1200)).toHaveLength(6);
  expect(titles(0)).toHaveLength(6);
});

test('a narrow table leaves out the least important columns first', () => {
  expect(titles(730)).toEqual(['Status', 'Name', 'Environment', 'Image', 'Actions']);
  expect(titles(650)).toEqual(['Status', 'Name', 'Image', 'Actions']);
});

test('status, name and actions always stay', () => {
  expect(titles(100)).toEqual(['Status', 'Name', 'Actions']);
});
