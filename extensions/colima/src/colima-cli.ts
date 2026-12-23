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

import type { CancellationToken, Logger } from '@podman-desktop/api';
import { process as processApi } from '@podman-desktop/api';

import type { ColimaProfile, CreateProfileOptions, SshTarget } from './colima';
import { buildCreateArgs, parseProfiles, parseSshConfig, parseVersion } from './colima';

/** Thin wrapper around the `colima` command: Colima owns the VMs, this app only drives it. */
export class ColimaCli {
  async getVersion(): Promise<string | undefined> {
    try {
      const { stdout } = await processApi.exec('colima', ['version']);
      return parseVersion(stdout);
    } catch {
      return undefined;
    }
  }

  async list(): Promise<ColimaProfile[]> {
    const { stdout } = await processApi.exec('colima', ['list', '--json']);
    return parseProfiles(stdout);
  }

  async create(options: CreateProfileOptions, logger?: Logger, token?: CancellationToken): Promise<void> {
    await processApi.exec('colima', buildCreateArgs(options), { logger, token });
  }

  async start(profile: string, logger?: Logger): Promise<void> {
    await processApi.exec('colima', ['start', profile], { logger });
  }

  async stop(profile: string, logger?: Logger): Promise<void> {
    await processApi.exec('colima', ['stop', profile], { logger });
  }

  async delete(profile: string, deleteData: boolean, logger?: Logger): Promise<void> {
    const args = ['delete', profile, '--force'];
    if (deleteData) {
      args.push('--data');
    }
    await processApi.exec('colima', args, { logger });
  }

  async getSshTarget(profile: string): Promise<SshTarget> {
    const { stdout } = await processApi.exec('colima', ['ssh-config', '--profile', profile]);
    return parseSshConfig(stdout);
  }
}
