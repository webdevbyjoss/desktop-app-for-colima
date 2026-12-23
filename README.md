# Desktop app for Colima

A desktop application for [Colima](https://github.com/abiosoft/colima): manage profiles, containers, images, volumes,
networks, Compose applications and Kubernetes on your Mac.

Desktop app for Colima is a modified version of [Podman Desktop](https://github.com/podman-desktop/podman-desktop). It is not
affiliated with, or endorsed by, Red Hat, the Podman Desktop project, the Colima project or Docker, Inc.

## What it does

- Create, edit, start, stop and delete Colima profiles, and open a terminal in them
- Set CPUs, memory, disk, virtual machine type, mounts and Kubernetes per profile
- Run and inspect containers, images, volumes, networks and Compose applications
- Browse the Kubernetes cluster of a profile
- Connect to registries, set a proxy, and install extensions written for Podman Desktop

## Run it

You need macOS, Node.js 24, pnpm 12, and Colima (`brew install colima docker`).

```bash
pnpm install
```

```bash
pnpm watch
```

Corepack before the release that supports pnpm 12 fails with a missing `pnpm.cjs`. Install pnpm another way if you see it.

## Build it

```bash
pnpm build && pnpm licenses:notices && pnpm compile:current
```

## Structure

- `extensions/colima`: everything specific to Colima
- `packages`: the application, mostly unchanged from upstream
- `extensions/podman`, `website`, `.chocolatey`, `.flatpak*`, `tests/playwright`: from upstream, not part of the application

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md), and [SECURITY.md](SECURITY.md) to report a vulnerability.

## Licence

[Apache License 2.0](LICENSE). See [NOTICE](NOTICE), the [changes from upstream](CHANGES-FROM-UPSTREAM.md) and the
[licensing guide](LICENSING.md).
