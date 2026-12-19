---
name: release
description: Release a new tcc-site version to Webflow staging. Use when a merged change should appear on the site ("release it", "put it on staging", "cut v1.x").
---

Only from an up-to-date `main` with the change merged.

1. `git switch main && git pull`. Pick the version: patch (1.6.1 → 1.6.2) for fixes, minor (1.6 → 1.7.0) for new modules. Check the last tag with `git tag --sort=-v:refname | head -1`.
2. `python3 build.py X.Y.Z`, then `bash scripts/check.sh`.
3. Commit `vX.Y.Z: dist build` and push. Webflow pins the full commit hash (`@<40-char sha>`), not a tag: tag pushes have been blocked before, and a commit hash can't move. Tagging `vX.Y.Z` as well is fine but optional.
4. Confirm `https://cdn.jsdelivr.net/gh/thecolorcompanyeurope/tcc-site@<sha>/dist/tcc.js` returns the new banner.
5. In the Webflow site head/footer, change only the commit hash, the version in the comments, and the two `integrity` hashes (from `dist/integrity.json`). Nothing else goes into those blocks. Copy the new blocks into `webflow/site-head.html` and `webflow/site-footer.html` and commit.
6. Publish to webflow.io only, then run the `verify` checks on staging without injection.
7. Stop. Going live on the custom domains is Melik's call; don't offer it. Update the vault STATE.md with the version and what changed.
