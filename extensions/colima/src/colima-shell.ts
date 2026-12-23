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

import { readFile } from 'node:fs/promises';

import type {
  ProviderConnectionShellAccess,
  ProviderConnectionShellAccessData,
  ProviderConnectionShellAccessError,
  ProviderConnectionShellAccessSession,
  ProviderConnectionShellDimensions,
} from '@podman-desktop/api';
import { EventEmitter } from '@podman-desktop/api';
import type { ClientChannel } from 'ssh2';
import { Client } from 'ssh2';

import type { SshTarget } from './colima';

/** Opens terminal sessions in the VM of a profile. Every session has its own connection. */
export class ColimaShellAccess implements ProviderConnectionShellAccess {
  constructor(private readonly resolveTarget: () => Promise<SshTarget>) {}

  open(): ProviderConnectionShellAccessSession {
    const onData = new EventEmitter<ProviderConnectionShellAccessData>();
    const onError = new EventEmitter<ProviderConnectionShellAccessError>();
    const onEnd = new EventEmitter<void>();
    const client = new Client();
    let stream: ClientChannel | undefined;
    let size: ProviderConnectionShellDimensions | undefined;
    let closed = false;

    const fail = (error: unknown): void => {
      if (!closed) {
        onError.fire({ error: error instanceof Error ? error.message : String(error) });
      }
    };

    client.on('error', fail);
    client.on('ready', () => {
      client.shell({ term: 'xterm-256color', ...(size ?? {}) }, (err, channel) => {
        if (err) {
          fail(err);
          return;
        }
        stream = channel;
        channel.on('data', (data: Buffer) => onData.fire({ data: data.toString() }));
        channel.on('close', () => {
          if (!closed) {
            onEnd.fire();
          }
          client.end();
        });
      });
    });

    this.resolveTarget()
      .then(async target => {
        const privateKey = await readFile(target.identityFile);
        if (!closed) {
          client.connect({ host: target.host, port: target.port, username: target.username, privateKey });
        }
      })
      .catch(fail);

    return {
      onData: onData.event,
      onError: onError.event,
      onEnd: onEnd.event,
      write: (data): void => {
        stream?.write(data);
      },
      resize: (dimensions): void => {
        size = dimensions;
        stream?.setWindow(dimensions.rows, dimensions.cols, 0, 0);
      },
      close: (): void => {
        closed = true;
        stream?.close();
        client.end();
        onData.dispose();
        onError.dispose();
        onEnd.dispose();
      },
    };
  }
}
