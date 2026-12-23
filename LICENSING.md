# Licensing guide

What the Apache License 2.0 means for Desktop app for Colima, and what to check before you share it.
This is a working guide, not legal advice. Ask a lawyer before you sell the application or raise money on it.

## Short version

- You may use, change, rebrand, publish and sell this application, and you may keep your own changes private.
- When you give a copy to anyone, you must include the licence, keep the existing notices, and say which files you changed.
- You get no right to the names or logos of Podman, Podman Desktop, Red Hat, Colima or Docker.
- Nobody upstream owes you support or a warranty.

These duties start when you distribute a copy: a public repository, a download, a Homebrew cask, or a build sent to a
customer. Using it yourself, or inside your own company, triggers none of them.

## What you must do

| Section | Duty                                                                    | How this repository does it                                                           |
| ------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 4(a)    | Give every recipient a copy of the licence                              | `LICENSE` is unchanged, and is packaged in `licenses/`                                |
| 4(b)    | Say prominently which files you changed                                 | A `Modified in 2026 by…` line in each file, or an entry in `CHANGES-FROM-UPSTREAM.md` |
| 4(c)    | Keep copyright, patent, trademark and attribution notices in the source | The Red Hat and Microsoft headers stay as they are                                    |
| 4(d)    | Pass on the upstream `NOTICE` file, if there is one                     | Podman Desktop has none. Ours credits it anyway                                       |
| 6       | Do not use the licensor's trademarks                                    | New name, identifiers, logo, icons and illustrations                                  |

## What to care about

### Names and logos: the largest risk

Section 6 gives you no trademark rights. You may say that this application is "based on Podman Desktop", as a fact about
its origin. You may not call it Podman Desktop, use its logo, or suggest that Red Hat supports it.

"Colima" is the name of another project. Its MIT licence covers the code and says nothing about the name. "Desktop app for
Colima" describes what this application works with. Always use the full name, never "Colima" or "Colima Desktop" alone,
keep the logo different from Colima's, and keep the "not affiliated" line in the README. If the Colima maintainers object
to the name, change it. It lives in `product.json`, `package.json` and a few text strings.

The Docker, Kubernetes, kind, Compose and registry logos in the application belong to their owners. They identify the
product that a feature works with. Do not use them as your own branding, or in a way that suggests a partnership.

### Existing notices

Never remove or replace a copyright header, even in a file you rewrote heavily. Add your own line instead. Files you
create from scratch carry only your header. If you copy a substantial part of an upstream file into a new one, keep the
upstream header too.

Seven files come from Visual Studio Code under the MIT licence. Their Microsoft notice stays, and `NOTICE` has the text.

### Code from other packages

The application bundles npm packages, Electron and Chromium. Each has its own licence, and most require their text to
travel with the application. `pnpm licenses:notices` rebuilds `THIRD-PARTY-NOTICES.txt` from what the build really
contains, and fails when a licence needs a decision. Run it for each release.

Be careful with new dependencies. MIT, ISC, BSD and Apache-2.0 are fine. LGPL and MPL need care. GPL and AGPL can require
you to release the whole application under their terms, so avoid them.

### Colima and Lima

The application runs the `colima` command that Homebrew installs, and does not contain it. If you ever bundle Colima
(MIT) or Lima (Apache-2.0), ship their licences too, and those of what they bring along, such as the Linux image.

### Services that belong to upstream

The licence covers code, not servers. These are off, and must point to services of your own before you turn them on:

- Telemetry, which would have sent your users' data to Red Hat
- Automatic updates, which would have replaced this application with Podman Desktop
- The extension catalog, documentation index and support links

If you add telemetry, you become responsible for that data, including consent and a privacy policy.

### Patents

Section 3 gives you a licence to the contributors' patents that their code needs. You lose it if you sue anyone claiming
that this software infringes a patent. It does not cover patents of people who did not contribute.

### Warranty and support

Sections 7 and 8 exclude warranty and liability. Your users look to you, not to upstream. If you sell support or a
warranty, section 9 makes it your responsibility alone.

### Your own code, and contributions

You own your changes and may license them differently, even commercially. The upstream parts stay under Apache 2.0.
Keeping everything under Apache 2.0 is simplest, and lets you exchange fixes with upstream.

Contributions you receive come in under Apache 2.0 by default (section 5). If you may want to change the licence later,
agree on that with contributors before you merge their work. If you wrote code as part of your job, check who owns it.

If you send a fix to Podman Desktop, their rules apply: signed-off commits, and their `LLM_POLICY.md`, which asks for
disclosure and human review of AI-assisted work.

## Before you share a copy

1. Settle the name.
2. Run `pnpm build && pnpm licenses:notices && pnpm licenses:check`.
3. Open the packaged application and confirm that `Contents/Resources/licenses` has the licence, the notices and the
   change record, and that `Contents/Resources` has the Electron and Chromium licences.
4. Check that `product.json` has no upstream key or URL.
5. After merging from upstream, check that its release workflows did not come back in `.github/workflows`.
6. Sign the application with your own Apple developer certificate.

## When you merge a new upstream version

1. Update the upstream commit in `CHANGES-FROM-UPSTREAM.md`.
2. Look for a new `NOTICE` file, a changed licence, and new logos or links to upstream services.
3. Run the checks above again.
