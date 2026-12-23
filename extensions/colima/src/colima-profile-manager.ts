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
  CancellationToken,
  ContainerProviderConnection,
  Disposable,
  LifecycleContext,
  Logger,
  Provider,
  ProviderConnectionLifecycle,
  ProviderConnectionStatus,
  VmProviderConnection,
} from '@podman-desktop/api';
import { configuration, window } from '@podman-desktop/api';

import type { ColimaProfile, CreateProfileOptions, ProfileSettings } from './colima';
import {
  applyProfileSettings,
  DEFAULT_PROFILE,
  getDockerSocket,
  getProfileConfigPath,
  normalizeProfileName,
  readProfileSettings,
  validateProfileName,
} from './colima';
import type { ColimaCli } from './colima-cli';
import { ColimaLogger } from './colima-logger';
import { ColimaShellAccess } from './colima-shell';

const DELETE_KEEP_DATA = 'Keep container data';
const DELETE_EVERYTHING = 'Delete everything';

interface RegisteredProfile {
  profile: ColimaProfile;
  connection: ContainerProviderConnection | VmProviderConnection;
  disposable: Disposable;
  published?: string;
}

export function toConnectionStatus(status: string): ProviderConnectionStatus {
  switch (status.toLowerCase()) {
    case 'running':
      return 'started';
    case 'stopped':
      return 'stopped';
    default:
      return 'unknown';
  }
}

/** Form values arrive as strings, numbers or booleans depending on the widget that produced them. */
export function toNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function toBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  return value === true || value === 'true' || value === 'on';
}

export function toText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

/** Keeps one connection registered per Colima profile and runs the actions of the user on them. */
export class ColimaProfileManager {
  readonly #registered = new Map<string, RegisteredProfile>();
  // status shown while an action is running, instead of the one reported by `colima list`
  readonly #transitions = new Map<string, ProviderConnectionStatus>();
  #refreshing: Promise<void> | undefined;

  constructor(
    private readonly provider: Provider,
    private readonly cli: ColimaCli,
  ) {}

  dispose(): void {
    this.#registered.forEach(entry => entry.disposable.dispose());
    this.#registered.clear();
  }

  getStatus(name: string): ProviderConnectionStatus {
    const entry = this.#registered.get(name);
    return this.#transitions.get(name) ?? (entry ? toConnectionStatus(entry.profile.status) : 'unknown');
  }

  /** Align the registered connections with `colima list`. Concurrent calls share the same run. */
  async refresh(): Promise<void> {
    this.#refreshing ??= this.#refresh().finally(() => {
      this.#refreshing = undefined;
    });
    return this.#refreshing;
  }

  async #refresh(): Promise<void> {
    const profiles = await this.cli.list();
    const names = new Set(profiles.map(profile => profile.name));

    for (const [name, entry] of this.#registered) {
      if (!names.has(name) && !this.#transitions.has(name)) {
        entry.disposable.dispose();
        this.#registered.delete(name);
      }
    }

    for (const profile of profiles) {
      let entry = this.#registered.get(profile.name);
      // the runtime decides the kind of connection, so a recreated profile may need a new one
      if (entry && profile.runtime && isDocker(entry.profile) !== isDocker(profile)) {
        entry.disposable.dispose();
        this.#registered.delete(profile.name);
        entry = undefined;
      }
      if (entry) {
        // a stopped profile is listed without its runtime: keep the last known one
        entry.profile = { ...profile, runtime: profile.runtime || entry.profile.runtime };
      } else {
        entry = this.#register(profile);
      }
      const status = toConnectionStatus(profile.status);
      if (status === 'started') {
        // keep the error of a failed start visible until the profile runs
        entry.connection.error = undefined;
      } else if (status === 'unknown' && !this.#transitions.has(profile.name)) {
        entry.connection.error ??= `Colima reports this profile as '${profile.status}'. Restart it, or delete it and keep its container data.`;
      }
      await this.#publishSettings(entry);
    }

    const statuses = profiles.map(profile => this.getStatus(profile.name));
    const next = statuses.includes('started') ? 'started' : profiles.length > 0 ? 'stopped' : 'installed';
    if (this.provider.status !== next) {
      this.provider.updateStatus(next);
    }
  }

  #register(profile: ColimaProfile): RegisteredProfile {
    const { name } = profile;
    const common = {
      name,
      status: (): ProviderConnectionStatus => this.getStatus(name),
      lifecycle: this.#createLifecycle(name),
      shellAccess: new ColimaShellAccess(() => this.cli.getSshTarget(name)),
    };

    let entry: RegisteredProfile;
    if (isDocker(profile)) {
      const connection: ContainerProviderConnection = {
        ...common,
        displayName: name === DEFAULT_PROFILE ? 'Colima' : `Colima ${name}`,
        type: 'docker',
        endpoint: { socketPath: getDockerSocket(name) },
      };
      entry = { profile, connection, disposable: this.provider.registerContainerProviderConnection(connection) };
    } else {
      // containerd and Incus have no Docker API: the VM can be managed, but its containers cannot be listed
      const connection: VmProviderConnection = common;
      entry = { profile, connection, disposable: this.provider.registerVmProviderConnection(connection) };
    }
    this.#registered.set(name, entry);
    return entry;
  }

  #createLifecycle(name: string): ProviderConnectionLifecycle {
    return {
      start: (context, logger): Promise<void> =>
        this.#run(name, 'starting', () => this.cli.start(name, ColimaLogger.forLifecycle(context, logger))),
      stop: (context, logger): Promise<void> =>
        this.#run(name, 'stopping', () => this.cli.stop(name, ColimaLogger.forLifecycle(context, logger))),
      delete: (logger): Promise<void> => this.#delete(name, logger),
      edit: (context, params, logger): Promise<void> => this.#edit(name, context, params, logger),
    };
  }

  async #run(name: string, transition: ProviderConnectionStatus, action: () => Promise<void>): Promise<void> {
    const connection = this.#registered.get(name)?.connection;
    this.#transitions.set(name, transition);
    let failure: unknown;
    try {
      await action();
    } catch (error: unknown) {
      failure = error;
    } finally {
      this.#transitions.delete(name);
    }
    // wait for a run started before the action finished, then read the final state
    await this.#refreshing?.catch(() => undefined);
    await this.refresh().catch((error: unknown) => console.error('Unable to refresh the Colima profiles', error));
    if (failure) {
      if (connection) {
        connection.error = failure instanceof Error ? failure.message : String(failure);
      }
      throw failure;
    }
  }

  async #delete(name: string, logger?: Logger): Promise<void> {
    const answer = await window.showWarningMessage(
      `Delete the Colima profile '${name}'? Its VM is removed. You can keep the images, containers and volumes, and get them back by creating a profile with the same name.`,
      DELETE_KEEP_DATA,
      DELETE_EVERYTHING,
      'Cancel',
    );
    if (answer !== DELETE_KEEP_DATA && answer !== DELETE_EVERYTHING) {
      // an error would be reported as a failed deletion
      return;
    }
    await this.#run(name, 'stopping', () =>
      this.cli.delete(name, answer === DELETE_EVERYTHING, new ColimaLogger(logger)),
    );
  }

  async #edit(
    name: string,
    context: LifecycleContext,
    params: { [key: string]: unknown },
    logger?: Logger,
  ): Promise<void> {
    const settings: ProfileSettings = {
      cpus: toNumber(params['colima.profile.cpus']),
      memoryBytes: toNumber(params['colima.profile.memory']),
      diskBytes: toNumber(params['colima.profile.disk']),
      kubernetes: toBoolean(params['colima.profile.kubernetes']),
      rosetta: toBoolean(params['colima.profile.rosetta']),
    };
    if (Object.values(settings).every(value => value === undefined)) {
      return;
    }

    const path = getProfileConfigPath(name);
    // compute the new content first, so that an invalid value does not stop the profile
    const updated = applyProfileSettings(await readFile(path, 'utf-8'), settings);
    const output = ColimaLogger.forLifecycle(context, logger);
    const wasStarted = this.getStatus(name) === 'started';

    await this.#run(name, wasStarted ? 'stopping' : 'stopped', async () => {
      if (wasStarted) {
        await this.cli.stop(name, output);
      }
      await writeFile(path, updated, 'utf-8');
      if (wasStarted) {
        this.#transitions.set(name, 'starting');
        await this.cli.start(name, output);
      }
    });
  }

  async create(params: { [key: string]: unknown }, logger?: Logger, token?: CancellationToken): Promise<void> {
    const name = normalizeProfileName(toText(params['colima.factory.name']) ?? DEFAULT_PROFILE);
    validateProfileName(name);

    // `colima start` on an existing profile would change its settings instead of failing
    const existing = await this.cli.list();
    if (existing.some(profile => profile.name === name)) {
      throw new Error(`A Colima profile named '${name}' already exists.`);
    }

    const options: CreateProfileOptions = {
      name,
      cpus: toNumber(params['colima.factory.cpus']),
      memoryBytes: toNumber(params['colima.factory.memory']),
      diskBytes: toNumber(params['colima.factory.disk']),
      runtime: toText(params['colima.factory.runtime']),
      vmType: toText(params['colima.factory.vmType']),
      mountType: toText(params['colima.factory.mountType']),
      mounts: toText(params['colima.factory.mounts'])
        ?.split(',')
        .map(mount => mount.trim())
        .filter(mount => mount !== ''),
      kubernetes: toBoolean(params['colima.factory.kubernetes']),
      rosetta: toBoolean(params['colima.factory.rosetta']),
      activate: toBoolean(params['colima.factory.activate']),
      sshConfig: toBoolean(params['colima.factory.sshConfig']),
    };
    await this.#run(name, 'starting', () => this.cli.create(options, new ColimaLogger(logger), token));
  }

  /** Start the default profile when the app opens. Never creates a VM. */
  async autostart(logger: Logger): Promise<void> {
    await this.refresh();
    if (this.getStatus(DEFAULT_PROFILE) === 'stopped') {
      await this.#run(DEFAULT_PROFILE, 'starting', () => this.cli.start(DEFAULT_PROFILE, new ColimaLogger(logger)));
    }
  }

  /** Show the current resources of a profile in its details and edit pages. */
  async #publishSettings(entry: RegisteredProfile): Promise<void> {
    const { profile, connection } = entry;
    if (!('endpoint' in connection)) {
      return;
    }
    let extra = { kubernetes: false, rosetta: false };
    try {
      extra = readProfileSettings(await readFile(getProfileConfigPath(profile.name), 'utf-8'));
    } catch {
      // no configuration file until the first start completes
    }
    const values: { [key: string]: unknown } = {
      'profile.cpus': profile.cpus,
      'profile.memory': profile.memory,
      'profile.disk': profile.disk,
      'profile.kubernetes': extra.kubernetes,
      'profile.rosetta': extra.rosetta,
    };
    const published = JSON.stringify(values);
    if (entry.published === published) {
      return;
    }
    const settings = configuration.getConfiguration('colima', connection);
    for (const [key, value] of Object.entries(values)) {
      await settings.update(key, value);
    }
    entry.published = published;
  }
}

function isDocker(profile: ColimaProfile): boolean {
  // with Kubernetes, the runtime is listed as 'docker+k3s'
  const runtime = profile.runtime?.split('+')[0];
  return !runtime || runtime === 'docker';
}
