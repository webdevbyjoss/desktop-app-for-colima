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

/** Types of product.json: they do not depend on which optional values the product defines. */
interface ProductLink {
  link: string;
  url: string;
}

declare const product: {
  name: string;
  appId: string;
  artifactName: string;
  urlProtocol: string;
  apiVersion?: string;
  paths: {
    config: string;
    managed: { macOS: string; windows: string; linux: string; flatpak: string };
  };
  telemetry: {
    /** without a key, nothing is sent and the user is not asked */
    key: string;
    acceptMessage: string;
    info?: ProductLink;
    privacy?: ProductLink;
  };
  catalog: { default: string };
  extensions: {
    remote: { name: string; oci: string }[];
    developmentDocumentation: string;
    /** folders of extensions kept in the repository but left out of the application */
    excluded?: string[];
  };
  helpMenu: { items: { title: string; icon: string; link?: string; tooltip?: string; command?: string }[] };
  update: { url: string };
  releaseNotes: { url: string; blog: string; title: string; image: string; summary: string };
  documentation: {
    links: { link: string; category: string }[];
    fallback: { id: string; name: string; description: string; url: string; category: string }[];
  };
  commandPalette: { searchOptions: { category: string; text: string; placeholder: string }[] };
  /** empty when the product has no issue tracker */
  GitHubFeedbackLinks: { bug: string; feature: string; issues: string };
  feedbackLinks: { [category: string]: string };
  configuration: { override: { [key: string]: unknown } };
  learningCenter: {
    guides: { id: string; url: string; title: string; description: string; categories: string[]; icon: string }[];
  };
};
export default product;
