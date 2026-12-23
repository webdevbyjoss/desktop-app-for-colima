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

import type { LifecycleContext, Logger } from '@podman-desktop/api';

/**
 * Colima writes all its progress to stderr as `time="..." level=info msg="..."`. Forward the message with its real
 * level, so that normal progress is not shown as errors.
 */
export class ColimaLogger implements Logger {
  #targets: Logger[];

  constructor(...targets: (Logger | undefined)[]) {
    this.#targets = targets.filter(target => target !== undefined);
  }

  static forLifecycle(context: LifecycleContext | undefined, logger: Logger | undefined): ColimaLogger {
    return new ColimaLogger(context?.log, logger);
  }

  log(...data: unknown[]): void {
    this.#forward(data);
  }

  warn(...data: unknown[]): void {
    this.#forward(data);
  }

  error(...data: unknown[]): void {
    this.#forward(data);
  }

  #forward(data: unknown[]): void {
    for (const line of data.map(String).join(' ').split('\n')) {
      if (line.trim() === '') {
        continue;
      }
      const { level, message } = parseLogLine(line);
      this.#targets.forEach(target => target[level](message));
    }
  }
}

export function parseLogLine(line: string): { level: 'log' | 'warn' | 'error'; message: string } {
  const match = /level=(\w+)\s+msg=("(?:[^"\\]|\\.)*"|\S+)/.exec(line);
  if (!match?.[1] || !match[2]) {
    return { level: 'log', message: line };
  }
  let message = match[2];
  if (message.startsWith('"')) {
    try {
      message = JSON.parse(message) as string;
    } catch {
      message = message.slice(1, -1);
    }
  }
  if (match[1] === 'warning' || match[1] === 'warn') {
    return { level: 'warn', message };
  }
  if (match[1] === 'error' || match[1] === 'fatal') {
    return { level: 'error', message };
  }
  return { level: 'log', message };
}
