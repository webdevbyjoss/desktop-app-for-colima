# Colima extension

Everything specific to Colima lives here. Colima owns the virtual machines, and this extension only drives its command.

- `colima.ts`: pure functions for names, arguments, and parsing the output and the profile files. New logic goes here first, with
  a test in `colima.spec.ts`.
- `colima-cli.ts`: the only place that runs `colima`. Read data from its `--json` output where Colima has it.
- `colima-profile-manager.ts`: turns profiles into provider connections, and polls because Colima sends no events.
- `colima-shell.ts`: the terminal of a profile.

What Colima does not tell you:

- `colima-dev` and `dev` are the same profile, and `colima` is `default`. Pass every name through `normalizeProfileName`.
- Colima finds its folder from `COLIMA_HOME`, then `~/.colima`, then `XDG_CONFIG_HOME`. Use `getColimaHome`.
- `colima delete` keeps the container data unless it gets `--data`. The user chooses this in the interface.
- `applyProfileSettings` edits the user's own `colima.yaml`: keep their comments and the settings that we do not know.

Run after a change:

```bash
pnpm test:extensions:colima && pnpm typecheck:extensions:colima && pnpm build:extensions:colima
```

To try it on a real profile, use the skill `run-colima-app`.
