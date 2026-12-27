---
name: run-colima-app
description: >-
  Run a test copy of Desktop app for Colima, to look at a change, take screenshots or try a Colima profile. Use instead of
  mcp-testing's start and stop scripts, which look for an installed Podman Desktop.
---

# Run a test copy of the app

The user may have the app open, and their own containers run in the `default` profile. A test copy has its own data folder,
port and Colima profile, and leaves both alone.

1. **Build** what you changed: `pnpm build:main`, `pnpm build:renderer`, `pnpm build:ui` or `pnpm build:extensions:colima`.
   Run `pnpm build` once in a new checkout.

2. **Start** it from the repository root, with a temporary folder of your own in `T`:

   ```bash
   env -u ELECTRON_RUN_AS_NODE PODMAN_DESKTOP_HOME_DIR="$T/data" node_modules/.bin/electron . \
     --user-data-dir="$T/profile" --remote-debugging-port=9333 > "$T/app.log" 2>&1 &
   ```

3. **Connect** with the `podman-desktop-mcp` server to port 9333. The files in `../mcp-testing/references/operations` describe
   the pages. Use real window sizes: an emulated size gives a wrong layout.

4. **Look** at each page that you changed at 640, 1024 and 1440 pixels wide, in light and dark, and read the log for errors.
   A page is right when nothing is cut off and only the page itself scrolls.

5. **Click** only in a row or card that shows a name of your own. Your copy lists the user's containers next to yours, so
   the first "Stop" on a page is often theirs. End a script at its first failed step: the next click lands on another page.

6. **Stop** only your copy: `kill $(pgrep -f -- "--user-data-dir=$T/profile")`.

## Colima profiles

Creating, stopping or deleting needs a profile of your own:

```bash
colima start agent-test --cpus 2 --memory 2 --disk 10 --activate=false
```

```bash
colima delete agent-test --force --data
```

`--activate=false` keeps the user's Docker context. Run `colima list` before and after: only `agent-test` may differ.
