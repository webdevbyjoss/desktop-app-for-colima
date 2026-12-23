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

import type { ExtensionContext, InstallCheck, Logger, Provider } from '@podman-desktop/api';
import { process as processApi, provider as providerApi } from '@podman-desktop/api';

import { ColimaCli } from './colima-cli';
import { ColimaLogger } from './colima-logger';
import { ColimaProfileManager } from './colima-profile-manager';

const REFRESH_INTERVAL = 5000;

let timer: NodeJS.Timeout | undefined;
let manager: ColimaProfileManager | undefined;

const homebrewCheck: InstallCheck = {
  title: 'Homebrew is installed',
  async execute() {
    try {
      await processApi.exec('brew', ['--version']);
      return { successful: true };
    } catch {
      return {
        successful: false,
        description: 'Homebrew is needed to install Colima from this app.',
        docLinksDescription: 'Install Homebrew, or install Colima another way:',
        docLinks: [
          { title: 'Homebrew', url: 'https://brew.sh' },
          { title: 'Colima installation', url: 'https://github.com/abiosoft/colima#installation' },
        ],
      };
    }
  },
};

async function install(logger: Logger): Promise<void> {
  // the docker command is the client Colima expects next to it
  await processApi.exec('brew', ['install', 'colima', 'docker'], { logger: new ColimaLogger(logger) });
}

export async function activate(extensionContext: ExtensionContext): Promise<void> {
  const cli = new ColimaCli();
  let version = await cli.getVersion();

  const provider: Provider = providerApi.createProvider({
    name: 'Colima',
    id: 'colima',
    status: version ? 'installed' : 'not-installed',
    version,
    images: { icon: './icon.png', logo: './icon.png' },
    links: [
      { title: 'Website', url: 'https://colima.run' },
      { title: 'Source code', url: 'https://github.com/abiosoft/colima' },
    ],
    emptyConnectionMarkdownDescription:
      'Colima runs containers in a lightweight Linux VM. Create a profile to get a Docker engine, with Kubernetes if you need it.',
  });
  extensionContext.subscriptions.push(provider);

  const profiles = new ColimaProfileManager(provider, cli);
  manager = profiles;

  provider.setContainerProviderConnectionFactory({
    initialize: () => profiles.create({}),
    create: (params, logger, token) => profiles.create(params, logger, token),
    creationDisplayName: 'Colima profile',
  });

  provider.registerAutostart({ start: logger => profiles.autostart(logger) });

  const refresh = async (): Promise<void> => {
    if (!version) {
      version = await cli.getVersion();
      if (!version) {
        return;
      }
      provider.updateVersion(version);
      provider.updateStatus('installed');
    }
    await profiles.refresh();
  };

  if (!version) {
    extensionContext.subscriptions.push(
      provider.registerInstallation({
        preflightChecks: () => [homebrewCheck],
        install: async logger => {
          await install(logger);
          await refresh();
        },
      }),
    );
  }

  await refresh().catch((error: unknown) => console.error('Unable to list the Colima profiles', error));

  let failing = false;
  timer = setInterval(() => {
    refresh()
      .then(() => {
        failing = false;
      })
      .catch((error: unknown) => {
        // log the first failure only: this runs every few seconds
        if (!failing) {
          console.error('Unable to list the Colima profiles', error);
        }
        failing = true;
      });
  }, REFRESH_INTERVAL);
}

export function deactivate(): void {
  clearInterval(timer);
  timer = undefined;
  manager?.dispose();
  manager = undefined;
}
