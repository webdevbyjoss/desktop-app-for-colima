# Changes from upstream

Desktop app for Colima is a modified version of [Podman Desktop](https://github.com/podman-desktop/podman-desktop).

- Upstream commit: `5721cac1b4365d10f1c82f9b15c52a6ee86572ba` (2026-12-23, version 1.32.0-next)
- Upstream licence: Apache License 2.0, kept in [LICENSE](LICENSE)

## What changed

- A new `colima` extension creates and manages Colima profiles, and is the default engine.
- The `podman` and `podman-docker-context` extensions stay in the repository, but are left out of the application.
- The `docker` extension leaves the sockets of Colima to the `colima` extension.
- The name, application identifiers, logo, icons and illustrations are new.
- Telemetry, automatic updates, the online extension catalog and the links to the support channels of
  Podman Desktop are off. They need a key or a URL of our own in `product.json`.
- The GitHub workflows, issue forms, security policy and contribution guide are our own. The governance, maintainer,
  adopter, release and usage data documents of Podman Desktop are removed, as they describe that project.
- Pages that only make sense with Podman are hidden when there is no Podman engine.
- The application has its own look, in light and dark. It is kept apart from the components of Podman Desktop, see below.

## The look

The look is in two files of our own, so that updates from upstream merge without conflicts:

- [theme-colors.ts](packages/main/src/plugin/theme-colors.ts): the colors of the light and dark themes. A color that is not
  listed keeps its upstream value, and so do the high contrast themes. `color-registry-inject.ts` applies them.
- [theme.css](packages/renderer/src/theme/theme.css): shapes, spacing and type. `app.css` imports it.

To change the look, edit these files and not the components. After an update from upstream, look at the main pages in light
and dark: a style that no longer matches shows the upstream look, and a color that was renamed fails `theme-colors.spec.ts`.

Every surface is white in light mode and near-black in dark mode, and thin lines separate the parts. Use a line, not a gray
background, to set a part off. `--look-gutter` in `theme.css` is the side margin of every page.

The window works from 640 pixels wide up to large monitors. The frame is fixed in `theme.css`, and only the page scrolls. Below
1024 pixels the main menu shows icons only, and a table leaves out the columns that do not fit.

A few small changes live outside these files. `mainWindow.ts` places the Mac window buttons in the taller title bar.
`AppNavigation.svelte` switches to icons. `Table.svelte` uses `fit-columns.ts` to choose the columns. `PreferencesNavigation.svelte`
measures the settings menu once for requests that arrive together, because a queue of measurements froze the window.

## Files without a notice of their own

Modified source files say so at the top. The formats below cannot hold a comment, or are generated.

- `README.md` (rewritten)
- `CONTRIBUTING.md` (rewritten)
- `SECURITY.md` (rewritten)
- `.github/ISSUE_TEMPLATE/*` (rewritten)
- `.claude/settings.json`
- `product.json`
- `package.json`
- `pnpm-lock.yaml`
- `featured.json`
- `recommendations.json`
- `packages/main/tsconfig.json`
- `packages/main/src/assets/*`
- `packages/main/src/plugin/explore-features/explore-features.json`
- `packages/renderer/src/lib/images/logo.png`
- `buildResources/*`
- `extensions/compose/package.json`
- `extensions/kind/package.json`
- `extensions/kubectl-cli/package.json`
- `extensions/registries/icon.png`

When you change another upstream file, add `Modified in <year> by the Desktop app for Colima contributors: <what changed>.`
at the top, or add the file to this list. `pnpm licenses:check` verifies it.
