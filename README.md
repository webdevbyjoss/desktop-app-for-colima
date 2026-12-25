# Desktop app for Colima

A desktop application for [Colima](https://github.com/abiosoft/colima): manage profiles, containers, images, volumes,
networks, Compose applications and Kubernetes on your Mac.

**This is an experimental fork of [Podman Desktop](https://github.com/podman-desktop/podman-desktop)** that adds support for
Colima. It is not affiliated with, or endorsed by, Red Hat, the Podman Desktop project, the Colima project or Docker, Inc.
Expect rough edges, and keep copies of data you cannot lose.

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

## Relationship with Podman Desktop

Podman Desktop is the work of Red Hat, Inc. and the Podman Desktop contributors. This fork adds Colima as an engine and keeps
the rest as close to the original as it can, so that updates and fixes can travel in both directions:

- **Updates come in.** The full history of Podman Desktop is part of this repository, and its new versions are merged.
- **Fixes go back.** A fix that is not specific to Colima is a commit of its own, so that it can be offered to Podman Desktop.
- **Our own parts stay apart.** Colima support is an extension, and the look is in two files.

[CONTRIBUTING.md](CONTRIBUTING.md#work-with-podman-desktop) has the steps, and
[CHANGES-FROM-UPSTREAM.md](CHANGES-FROM-UPSTREAM.md) lists what differs and the last merged version.

## Licence

[Apache License 2.0](LICENSE), the licence of Podman Desktop. See also [NOTICE](NOTICE) for the credits,
[THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt) for the packages in the application, and the
[licensing guide](LICENSING.md).
