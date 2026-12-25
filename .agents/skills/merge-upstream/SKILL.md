---
name: merge-upstream
description: >-
  Merge the latest Podman Desktop changes into this fork. Use when asked to pull updates, sync with upstream,
  or resolve conflicts of such a merge.
---

# Merge upstream

The human steps are in [CONTRIBUTING.md](../../../CONTRIBUTING.md#take-over-an-update). This adds what an agent needs.

1. **Preview.** With a clean working tree, fetch, then list the incoming commits and the conflicts without touching any file:

   ```bash
   git fetch --no-tags upstream main
   git log --oneline HEAD..upstream/main
   git merge-tree --write-tree --name-only --messages HEAD upstream/main | grep CONFLICT
   ```

   Done when you can name each conflict, and each incoming change to a file that carries a `Modified in` line.

2. **Merge** with `git merge --no-commit upstream/main`, a real merge: a squash or a rebase loses the shared history that the
   next merge needs. Resolve each conflict by starting from the upstream version and applying our change again, as described in
   its `Modified in` line.
   - `pnpm-lock.yaml`: take the upstream version, then run `pnpm install --no-frozen-lockfile`.
   - `pnpm-workspace.yaml`: keep our security overrides unless upstream has the same version or a newer one.
   - A file that we deleted and upstream changed: keep it deleted.

3. **Look for what must not come back**: upstream release workflows in `.github/workflows`, telemetry keys, update or catalog
   URLs in `product.json`, new Podman Desktop logos, a new `NOTICE` file, a changed `LICENSE`.

4. **Record** the merged commit, date and version in `CHANGES-FROM-UPSTREAM.md`. `pnpm licenses:check` compares with it.

5. **Check**: the commands in CONTRIBUTING.md pass, `pnpm audit` has nothing new, and the main pages look right in light and dark
   (skill `run-colima-app`).

Report the number of commits taken over, each conflict with its resolution, and any upstream change that affects Colima.
