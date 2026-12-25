---
name: offer-fix-upstream
description: >-
  Prepare one of our fixes as a contribution to Podman Desktop. Use when asked to send, port or contribute a change upstream.
---

# Offer a fix upstream

Upstream is a public project of other people. You prepare the branch and the facts. The user reviews the change, writes the
description in their own words, and approves the push and the pull request, each for its exact target.

1. **Check that it fits.** The problem must exist in the code of `upstream/main`, without Colima. Search the upstream issues and
   pull requests for the same problem. Stop and report if it is already fixed or being discussed.

2. **Make the branch** in a separate worktree, so that the user's checkout stays as it is:

   ```bash
   git fetch --no-tags upstream main
   git worktree add -b <branch> ../podman-desktop-<branch> upstream/main
   git -C ../podman-desktop-<branch> cherry-pick -s <commit>
   ```

3. **Remove what is ours**: the `Modified in` line, our name, our look, our notices, and any mention of Colima that the fix does
   not need. Done when `git diff upstream/main` has only lines that a Podman Desktop user benefits from.

4. **Prove it there.** Add or update a unit test, run it with the lint and type checks in that worktree, and prepare
   before and after pictures for a visible change.

5. **Hand over** the diff, the test results and the facts for the description: the problem, the cause, how to test it.
   Upstream's `LLM_POLICY.md` asks for the contributor's own words and for a note that AI helped.

The branch is pushed to the user's GitHub fork of `podman-desktop/podman-desktop`. This repository is not linked to it on GitHub.
