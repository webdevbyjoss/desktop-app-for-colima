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

import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

import { parseDocument } from 'yaml';

export const DEFAULT_PROFILE = 'default';

const GIB = 1024 * 1024 * 1024;

export type ColimaRuntime = 'docker' | 'containerd' | 'incus';

/** One line of `colima list --json`. Memory and disk are in bytes. */
export interface ColimaProfile {
  name: string;
  status: string;
  arch: string;
  cpus: number;
  memory: number;
  disk: number;
  runtime: string;
}

export interface ProfileSettings {
  cpus?: number;
  memoryBytes?: number;
  diskBytes?: number;
  kubernetes?: boolean;
  rosetta?: boolean;
}

export interface CreateProfileOptions extends ProfileSettings {
  name: string;
  runtime?: string;
  vmType?: string;
  mountType?: string;
  mounts?: string[];
  activate?: boolean;
  sshConfig?: boolean;
}

/** Directory where Colima keeps its profiles, resolved in the same order as Colima itself. */
export function getColimaHome(env: NodeJS.ProcessEnv = process.env): string {
  if (env['COLIMA_HOME']) {
    return env['COLIMA_HOME'];
  }
  const legacy = join(homedir(), '.colima');
  if (!existsSync(legacy) && env['XDG_CONFIG_HOME']) {
    return join(env['XDG_CONFIG_HOME'], 'colima');
  }
  return legacy;
}

export function getDockerSocket(profile: string, home = getColimaHome()): string {
  return join(home, profile, 'docker.sock');
}

export function getProfileConfigPath(profile: string, home = getColimaHome()): string {
  return join(home, profile, 'colima.yaml');
}

/**
 * Colima drops a `colima-` prefix and reads `colima` as the default profile, so `colima-dev` and `dev` are the same
 * VM. Normalizing here keeps "create" from silently reconfiguring a profile that already exists.
 */
export function normalizeProfileName(name: string): string {
  const trimmed = name.trim();
  if (trimmed === '' || trimmed === 'colima') {
    return DEFAULT_PROFILE;
  }
  return trimmed.startsWith('colima-') ? trimmed.slice('colima-'.length) : trimmed;
}

export function validateProfileName(name: string): void {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,39}$/.test(name)) {
    throw new Error(
      `Invalid profile name '${name}'. Use up to 40 letters, digits, dashes or underscores, starting with a letter or a digit.`,
    );
  }
}

/** Name of the Docker and Kubernetes context that Colima creates for a profile. */
export function getContextName(profile: string): string {
  return profile === DEFAULT_PROFILE ? 'colima' : `colima-${profile}`;
}

/** `colima list --json` prints one JSON object per line, and nothing when there is no profile. */
export function parseProfiles(stdout: string): ColimaProfile[] {
  return stdout
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.startsWith('{'))
    .map(line => JSON.parse(line) as ColimaProfile);
}

export function parseVersion(stdout: string): string | undefined {
  return /colima version v?(\S+)/.exec(stdout)?.[1];
}

function toGiB(bytes: number): number {
  return Math.round((bytes / GIB) * 100) / 100;
}

export function buildCreateArgs(options: CreateProfileOptions): string[] {
  const args = ['start', options.name];
  if (options.cpus !== undefined) {
    args.push('--cpus', String(Math.round(options.cpus)));
  }
  if (options.memoryBytes !== undefined) {
    args.push('--memory', String(toGiB(options.memoryBytes)));
  }
  if (options.diskBytes !== undefined) {
    args.push('--disk', String(Math.round(options.diskBytes / GIB)));
  }
  if (options.runtime) {
    args.push('--runtime', options.runtime);
  }
  if (options.vmType) {
    args.push('--vm-type', options.vmType);
  }
  if (options.mountType) {
    args.push('--mount-type', options.mountType);
  }
  for (const mount of options.mounts ?? []) {
    args.push('--mount', mount);
  }
  if (options.kubernetes) {
    args.push('--kubernetes');
  }
  if (options.rosetta) {
    args.push('--vz-rosetta');
  }
  if (options.activate !== undefined) {
    args.push(`--activate=${options.activate}`);
  }
  if (options.sshConfig !== undefined) {
    args.push(`--ssh-config=${options.sshConfig}`);
  }
  return args;
}

/** Read the settings that `colima list` does not report. */
export function readProfileSettings(yaml: string): { kubernetes: boolean; rosetta: boolean } {
  const doc = parseDocument(yaml);
  return {
    kubernetes: doc.getIn(['kubernetes', 'enabled']) === true,
    rosetta: doc.get('rosetta') === true,
  };
}

/**
 * Apply settings to the content of a `colima.yaml`, keeping its comments.
 * Colima has no command to change a stopped profile: it reads this file on the next start.
 */
export function applyProfileSettings(yaml: string, settings: ProfileSettings): string {
  const doc = parseDocument(yaml);
  if (doc.errors.length > 0) {
    throw new Error(`Unable to read the profile configuration: ${doc.errors[0]?.message}`);
  }
  if (settings.diskBytes !== undefined) {
    const disk = Math.round(settings.diskBytes / GIB);
    const current = Number(doc.get('disk') ?? 0);
    if (disk < current) {
      throw new Error(`The disk can only grow: it is ${current} GiB and ${disk} GiB was requested.`);
    }
    doc.set('disk', disk);
  }
  if (settings.cpus !== undefined) {
    doc.set('cpu', Math.round(settings.cpus));
  }
  if (settings.memoryBytes !== undefined) {
    doc.set('memory', toGiB(settings.memoryBytes));
  }
  if (settings.kubernetes !== undefined) {
    doc.setIn(['kubernetes', 'enabled'], settings.kubernetes);
  }
  if (settings.rosetta !== undefined) {
    doc.set('rosetta', settings.rosetta);
  }
  return doc.toString({ lineWidth: 0 });
}

export interface SshTarget {
  host: string;
  port: number;
  username: string;
  identityFile: string;
}

/** Parse the output of `colima ssh-config`. */
export function parseSshConfig(output: string): SshTarget {
  const read = (key: string): string | undefined =>
    new RegExp(`^\\s*${key}\\s+(.+)$`, 'im').exec(output)?.[1]?.trim().replace(/^"|"$/g, '');
  const port = Number(read('Port'));
  const username = read('User');
  const identityFile = read('IdentityFile');
  if (!port || !username || !identityFile) {
    throw new Error('Unable to read the SSH settings of the profile');
  }
  return { host: read('Hostname') ?? '127.0.0.1', port, username, identityFile };
}
