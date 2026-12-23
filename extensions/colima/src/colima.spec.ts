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

import { describe, expect, test } from 'vitest';

import {
  applyProfileSettings,
  buildCreateArgs,
  getColimaHome,
  getContextName,
  normalizeProfileName,
  parseProfiles,
  parseSshConfig,
  parseVersion,
  readProfileSettings,
  validateProfileName,
} from './colima';

const GIB = 1024 ** 3;

const YAML = `# Number of CPUs to be allocated to the virtual machine.
cpu: 2

# Size of the disk in GiB.
disk: 100
memory: 2
kubernetes:
  # Enable kubernetes.
  enabled: false
  version: v1.35.0+k3s1
rosetta: false
`;

describe('profile names', () => {
  test.each([
    ['', 'default'],
    ['colima', 'default'],
    ['default', 'default'],
    ['colima-dev', 'dev'],
    [' dev ', 'dev'],
  ])('%j is the profile %s', (input, expected) => {
    expect(normalizeProfileName(input)).toBe(expected);
  });

  test.each(['--force', '-p', 'a b', 'a/b', '../x', 'a'.repeat(41)])('%j is rejected', name => {
    expect(() => validateProfileName(name)).toThrow('Invalid profile name');
  });

  test('contexts are named like Colima names them', () => {
    expect(getContextName('default')).toBe('colima');
    expect(getContextName('dev')).toBe('colima-dev');
  });
});

test('parses one profile per line and ignores other output', () => {
  const line = (name: string): string =>
    `{"name":"${name}","status":"Running","arch":"aarch64","cpus":8,"memory":17179869184,"disk":214748364800,"runtime":"docker"}`;
  expect(parseProfiles(`${line('default')}\n${line('dev')}\n`).map(p => p.name)).toEqual(['default', 'dev']);
  expect(parseProfiles('')).toEqual([]);
  expect(parseProfiles('WARN no instance found\n')).toEqual([]);
});

test('parses the version', () => {
  expect(parseVersion('colima version 0.10.3\ngit commit: abc\n')).toBe('0.10.3');
  expect(parseVersion('something else')).toBeUndefined();
});

test('COLIMA_HOME wins over the default folder', () => {
  expect(getColimaHome({ COLIMA_HOME: '/custom' })).toBe('/custom');
});

test('builds the arguments of a new profile', () => {
  expect(
    buildCreateArgs({
      name: 'dev',
      cpus: 4,
      memoryBytes: 4.5 * GIB,
      diskBytes: 60 * GIB,
      runtime: 'docker',
      vmType: 'vz',
      mounts: ['~/a:w', '~/b'],
      kubernetes: true,
      rosetta: false,
      activate: false,
      sshConfig: false,
    }),
  ).toEqual(
    'start dev --cpus 4 --memory 4.5 --disk 60 --runtime docker --vm-type vz --mount ~/a:w --mount ~/b --kubernetes --activate=false --ssh-config=false'.split(
      ' ',
    ),
  );
  expect(buildCreateArgs({ name: 'default' })).toEqual(['start', 'default']);
});

describe('colima.yaml', () => {
  test('changes only what is asked and keeps the comments', () => {
    const updated = applyProfileSettings(YAML, { cpus: 6, memoryBytes: 8 * GIB, kubernetes: true });
    expect(updated).toBe(
      YAML.replace('cpu: 2', 'cpu: 6').replace('memory: 2', 'memory: 8').replace('enabled: false', 'enabled: true'),
    );
    expect(readProfileSettings(updated)).toEqual({ kubernetes: true, rosetta: false });
  });

  test('refuses to shrink the disk', () => {
    expect(() => applyProfileSettings(YAML, { diskBytes: 50 * GIB })).toThrow('can only grow');
    expect(applyProfileSettings(YAML, { diskBytes: 100 * GIB })).toBe(YAML);
  });

  test('refuses a file it cannot read', () => {
    expect(() => applyProfileSettings('cpu: [1', { cpus: 2 })).toThrow('Unable to read');
  });
});

test('parses the SSH settings of a VM', () => {
  const output = `Host colima-dev
  IdentityFile "/home/me/.colima/_lima/_config/user"
  UserKnownHostsFile "/home/me/known"
  User me
  Hostname 127.0.0.1
  Port 50102
`;
  expect(parseSshConfig(output)).toEqual({
    host: '127.0.0.1',
    port: 50102,
    username: 'me',
    identityFile: '/home/me/.colima/_lima/_config/user',
  });
  expect(() => parseSshConfig('')).toThrow('Unable to read the SSH settings');
});
