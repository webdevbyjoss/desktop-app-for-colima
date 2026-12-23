# Contributing

Desktop app for Colima is a volunteer project, based on [Podman Desktop](https://github.com/podman-desktop/podman-desktop).
Be kind and respectful to everyone.

## Where a change belongs

- Colima itself, such as a profile that does not start in a terminal either: the
  [Colima project](https://github.com/abiosoft/colima)
- Everything specific to Colima in this application: `extensions/colima`
- Other parts of the application: here. Keep the change small, as each one makes it harder to take over updates from
  Podman Desktop. If it helps Podman Desktop too, consider contributing it there.

## Before you open a pull request

[README.md](README.md) explains how to run the application. Then run:

```bash
pnpm licenses:check && pnpm exec biome format && pnpm lint:check && pnpm typecheck && pnpm test:unit
```

Test on a separate Colima profile, not on one that holds data you need.

## Licence rules

- By contributing you license your work under the [Apache License 2.0](LICENSE), as its section 5 describes.
- Sign off each commit with `git commit -s`, to confirm that you have the right to contribute it
  ([DCO](https://developercertificate.org)).
- Keep the copyright headers of upstream files, and add a notice to each one you change. See
  [CHANGES-FROM-UPSTREAM.md](CHANGES-FROM-UPSTREAM.md).
- Do not add dependencies under the GPL or AGPL. See [LICENSING.md](LICENSING.md).

[CODE-GUIDELINES.md](CODE-GUIDELINES.md) and [DESIGN-GUIDELINES.md](DESIGN-GUIDELINES.md) come from upstream and apply here.
