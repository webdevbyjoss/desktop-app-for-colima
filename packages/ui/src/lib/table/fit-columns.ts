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

import type { Column } from './table';

const COLUMN_GAP = 12;
// the least width, in pixels, that keeps the content readable
const MAIN_COLUMN = 160;
const WIDE_COLUMN = 110;
const NORMAL_COLUMN = 64;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyColumn<T> = Column<T, any>;

function fraction(column: AnyColumn<unknown>): number {
  const width = column.info.width ?? '1fr';
  return width.endsWith('fr') ? Number.parseFloat(width) : 0;
}

/**
 * Leave out the least important columns when the table is too narrow for all of them.
 * The main column, the last one (actions) and columns of a fixed width always stay.
 * Of the others the narrow ones go first, from right to left.
 *
 * @param available width of the table in pixels, 0 when it is not known yet
 * @param reserved width in pixels that the table itself needs, without gaps
 * @param reservedCount number of columns that the table itself adds
 */
export function fitColumns<T>(
  columns: AnyColumn<T>[],
  available: number,
  reserved: number,
  reservedCount: number,
): AnyColumn<T>[] {
  if (available <= 0) {
    return columns;
  }
  const main = columns.find(column => column.title === 'Name') ?? columns.find(column => fraction(column) > 0);
  const leastWidth = (column: AnyColumn<T>): number => {
    if (column === main) return MAIN_COLUMN;
    const share = fraction(column);
    if (share === 0) return Number.parseFloat(column.info.width ?? '') || NORMAL_COLUMN;
    return share >= 2 ? WIDE_COLUMN : NORMAL_COLUMN;
  };

  const removable = columns
    .slice(0, -1)
    .filter(column => column !== main && fraction(column) > 0)
    .toReversed()
    .toSorted((a, b) => Number(fraction(a) >= 2) - Number(fraction(b) >= 2));

  let needed =
    reserved +
    columns.reduce((sum, column) => sum + leastWidth(column), 0) +
    (columns.length + reservedCount - 1) * COLUMN_GAP;
  const removed = new Set<AnyColumn<T>>();
  for (const column of removable) {
    if (needed <= available) break;
    removed.add(column);
    needed -= leastWidth(column) + COLUMN_GAP;
  }
  return removed.size === 0 ? columns : columns.filter(column => !removed.has(column));
}
