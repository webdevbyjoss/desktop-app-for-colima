# Contributing

Desktop app for Colima is an experimental volunteer project. Be kind and respectful to everyone.

## Where a change belongs

- Colima itself, such as a profile that does not start in a terminal either: the
  [Colima project](https://github.com/abiosoft/colima)
- Everything specific to Colima in this application: `extensions/colima`
- Other parts of the application: here, and in [Podman Desktop](#work-with-podman-desktop) too if it helps there

## Before you open a pull request

[README.md](README.md) explains how to run the application. Then run:

```bash
pnpm licenses:check && pnpm exec biome format && pnpm lint:check && pnpm typecheck && pnpm test:unit
```

Test on a separate Colima profile, not on one that holds data you need.

## Work with Podman Desktop

Each change to a file of Podman Desktop makes the next update harder. Put new code in new files where you can,
and change the look in its two files, see [CHANGES-FROM-UPSTREAM.md](CHANGES-FROM-UPSTREAM.md#the-look).

### Take over an update

```bash
git remote add upstream https://github.com/podman-desktop/podman-desktop.git
```

```bash
git fetch --no-tags upstream main && git merge upstream/main
```

1. Do not merge `pnpm-lock.yaml` by hand. Take the version of upstream, then run `pnpm install --no-frozen-lockfile`.
2. Follow the steps for a new upstream version in [LICENSING.md](LICENSING.md#when-you-merge-a-new-upstream-version).
3. Run the checks above, and look at the main pages in light and dark.

### Offer a fix to Podman Desktop

Keep the fix in a commit of its own. Then apply it to their code, in your GitHub fork of Podman Desktop:

```bash
git switch -c my-fix upstream/main && git cherry-pick -s <commit>
```

Remove the `Modified in` line and anything that is specific to this application, and follow their contribution guide and
[LLM policy](LLM_POLICY.md): test it yourself, describe it in your own words, and say when AI helped.

## Licence rules

- By contributing you license your work under the [Apache License 2.0](LICENSE), as its section 5 describes.
- Sign off each commit with `git commit -s`, to confirm that you have the right to contribute it
  ([DCO](https://developercertificate.org)).
- Never remove a copyright header, a notice or a legal document. When you change a source file of Podman Desktop, add this line at its top:
  `Modified in <year> by the Desktop app for Colima contributors: <what changed>.` List a file that cannot hold it in
  [CHANGES-FROM-UPSTREAM.md](CHANGES-FROM-UPSTREAM.md). `pnpm licenses:check` verifies both.
- Do not add dependencies under the GPL or AGPL. See [LICENSING.md](LICENSING.md).
- Use the full name, "Desktop app for Colima", and none of the logos of Colima, Podman, Red Hat or Docker as our own.

[CODE-GUIDELINES.md](CODE-GUIDELINES.md) and [DESIGN-GUIDELINES.md](DESIGN-GUIDELINES.md) come from Podman Desktop and apply here.
