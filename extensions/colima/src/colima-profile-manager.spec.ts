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

import { readFile, writeFile } from 'node:fs/promises';

import type {
  ContainerProviderConnection,
  LifecycleContext,
  Provider,
  VmProviderConnection,
} from '@podman-desktop/api';
import { configuration, window } from '@podman-desktop/api';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import type { ColimaProfile } from './colima';
import type { ColimaCli } from './colima-cli';
import { ColimaProfileManager, toBoolean, toNumber } from './colima-profile-manager';

vi.mock(import('node:fs/promises'));

const GIB = 1024 ** 3;
const YAML = 'cpu: 2\ndisk: 100\nmemory: 2\nkubernetes:\n  enabled: false\nrosetta: false\n';
const context: LifecycleContext = { log: { log: vi.fn(), warn: vi.fn(), error: vi.fn() } };

function profile(name: string, status = 'Running', runtime = 'docker'): ColimaProfile {
  return { name, status, arch: 'aarch64', cpus: 2, memory: 2 * GIB, disk: 100 * GIB, runtime };
}

const cli = {
  list: vi.fn(),
  create: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
  delete: vi.fn(),
};
const provider = {
  status: 'installed',
  updateStatus: vi.fn(),
  registerContainerProviderConnection: vi.fn(),
  registerVmProviderConnection: vi.fn(),
};
const dispose = vi.fn();
const update = vi.fn();

let manager: ColimaProfileManager;

beforeEach(() => {
  vi.resetAllMocks();
  provider.registerContainerProviderConnection.mockReturnValue({ dispose });
  provider.registerVmProviderConnection.mockReturnValue({ dispose });
  vi.mocked(configuration.getConfiguration).mockReturnValue({ update } as unknown as ReturnType<
    typeof configuration.getConfiguration
  >);
  vi.mocked(readFile).mockResolvedValue(YAML);
  cli.list.mockResolvedValue([profile('default')]);
  manager = new ColimaProfileManager(provider as unknown as Provider, cli as unknown as ColimaCli);
});

function connection(): ContainerProviderConnection {
  return provider.registerContainerProviderConnection.mock.calls[0]?.[0] as ContainerProviderConnection;
}

describe('refresh', () => {
  test('registers each profile once and follows its status', async () => {
    await manager.refresh();
    expect(connection()).toMatchObject({ name: 'default', displayName: 'Colima', type: 'docker' });
    expect(connection().endpoint.socketPath).toMatch(/default\/docker\.sock$/);
    expect(connection().status()).toBe('started');

    cli.list.mockResolvedValue([profile('default', 'Stopped', '')]);
    await manager.refresh();
    expect(connection().status()).toBe('stopped');
    expect(provider.registerContainerProviderConnection).toHaveBeenCalledOnce();
  });

  test('removes a profile deleted outside of the app', async () => {
    await manager.refresh();
    cli.list.mockResolvedValue([]);
    await manager.refresh();
    expect(dispose).toHaveBeenCalledOnce();
  });

  test('a containerd profile is a VM, since it has no Docker API', async () => {
    cli.list.mockResolvedValue([profile('ctd', 'Running', 'containerd')]);
    await manager.refresh();
    expect(provider.registerContainerProviderConnection).not.toHaveBeenCalled();
    const vm = provider.registerVmProviderConnection.mock.calls[0]?.[0] as VmProviderConnection;
    expect(vm.name).toBe('ctd');
  });

  test('turning on Kubernetes keeps the same Docker connection', async () => {
    await manager.refresh();
    cli.list.mockResolvedValue([profile('default', 'Running', 'docker+k3s')]);
    await manager.refresh();
    expect(dispose).not.toHaveBeenCalled();
    expect(provider.registerContainerProviderConnection).toHaveBeenCalledOnce();
    expect(provider.registerVmProviderConnection).not.toHaveBeenCalled();
  });

  test('a broken profile explains itself', async () => {
    cli.list.mockResolvedValue([profile('default', 'Broken')]);
    await manager.refresh();
    expect(connection().status()).toBe('unknown');
    expect(connection().error).toContain('Broken');
  });

  test('writes the settings only when they change', async () => {
    await manager.refresh();
    const calls = update.mock.calls.length;
    await manager.refresh();
    expect(calls).toBe(5);
    expect(update).toHaveBeenCalledTimes(calls);
  });
});

describe('create', () => {
  test.each(['default', 'colima', ''])('refuses %j when the default profile exists', async name => {
    await expect(manager.create({ 'colima.factory.name': name })).rejects.toThrow('already exists');
    expect(cli.create).not.toHaveBeenCalled();
  });

  test('passes the values of the form', async () => {
    await manager.create({
      'colima.factory.name': 'dev',
      'colima.factory.cpus': '4',
      'colima.factory.memory': 4 * GIB,
      'colima.factory.kubernetes': 'on',
      'colima.factory.activate': false,
      'colima.factory.mounts': '~/a:w, ~/b',
    });
    expect(cli.create.mock.calls[0]?.[0]).toMatchObject({
      name: 'dev',
      cpus: 4,
      memoryBytes: 4 * GIB,
      kubernetes: true,
      activate: false,
      mounts: ['~/a:w', '~/b'],
    });
  });
});

describe('edit', () => {
  test('restarts a running profile around the change', async () => {
    await manager.refresh();
    const order: string[] = [];
    cli.stop.mockImplementation(async () => order.push('stop'));
    vi.mocked(writeFile).mockImplementation(async () => {
      order.push('write');
    });
    cli.start.mockImplementation(async () => order.push('start'));
    await connection().lifecycle?.edit?.(context, { 'colima.profile.cpus': 4 });
    expect(order).toEqual(['stop', 'write', 'start']);
    expect(vi.mocked(writeFile).mock.calls[0]?.[1]).toContain('cpu: 4');
  });

  test('leaves a stopped profile stopped', async () => {
    cli.list.mockResolvedValue([profile('default', 'Stopped', '')]);
    await manager.refresh();
    await connection().lifecycle?.edit?.(context, { 'colima.profile.kubernetes': true });
    expect(writeFile).toHaveBeenCalledOnce();
    expect(cli.stop).not.toHaveBeenCalled();
    expect(cli.start).not.toHaveBeenCalled();
  });

  test('an invalid value does not stop the profile', async () => {
    await manager.refresh();
    await expect(connection().lifecycle?.edit?.(context, { 'colima.profile.disk': 10 * GIB })).rejects.toThrow(
      'can only grow',
    );
    expect(cli.stop).not.toHaveBeenCalled();
    expect(writeFile).not.toHaveBeenCalled();
  });
});

describe('delete', () => {
  test.each([
    ['Keep container data', false],
    ['Delete everything', true],
  ])('%s', async (answer, deleteData) => {
    await manager.refresh();
    vi.mocked(window.showWarningMessage).mockResolvedValue(answer);
    await connection().lifecycle?.delete?.();
    expect(cli.delete).toHaveBeenCalledWith('default', deleteData, expect.anything());
  });

  test.each(['Cancel', undefined])('%s deletes nothing', async answer => {
    await manager.refresh();
    vi.mocked(window.showWarningMessage).mockResolvedValue(answer);
    await connection().lifecycle?.delete?.();
    expect(cli.delete).not.toHaveBeenCalled();
  });
});

test('a failed action keeps its error on the connection', async () => {
  cli.list.mockResolvedValue([profile('default', 'Broken')]);
  await manager.refresh();
  cli.start.mockRejectedValue(new Error('no space left'));
  await expect(connection().lifecycle?.start?.(context)).rejects.toThrow('no space left');
  expect(connection().error).toBe('no space left');
});

describe('autostart', () => {
  test('starts a stopped default profile', async () => {
    cli.list.mockResolvedValue([profile('default', 'Stopped', '')]);
    await manager.autostart(context.log);
    expect(cli.start).toHaveBeenCalledWith('default', expect.anything());
  });

  test('never creates a profile', async () => {
    cli.list.mockResolvedValue([]);
    await manager.autostart(context.log);
    expect(cli.start).not.toHaveBeenCalled();
    expect(cli.create).not.toHaveBeenCalled();
  });
});

test('form values', () => {
  expect([toNumber('4'), toNumber(''), toNumber(undefined), toNumber('x')]).toEqual([
    4,
    undefined,
    undefined,
    undefined,
  ]);
  expect([toBoolean('on'), toBoolean(true), toBoolean(false), toBoolean(undefined)]).toEqual([
    true,
    true,
    false,
    undefined,
  ]);
});
