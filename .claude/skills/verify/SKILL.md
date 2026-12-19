---
name: verify
description: Prove a tcc-site change works before calling it done. Use after any edit to src/, before opening a PR, and when Melik asks "does it work?".
---

1. Run `bash scripts/check.sh`. It must print "All checks passed".
2. Name the page(s) and the `data-*` hook the change touches.
3. Test the built bundle on the real page without releasing it: in the built-in browser, open the page on the webflow.io staging domain (find it with the Webflow sites tool), then inject the local `dist/tcc.css` and `dist/tcc.js` with the javascript tool in place of the pinned versions. Hidden-pane animations don't advance: finish them (`document.getAnimations().forEach(a=>a.finish())`) or take a screenshot before judging.
4. Check:
   - the changed part does what was asked (screenshot, desktop and 375 px mobile);
   - one thing that should *not* happen doesn't (e.g. a page without the hook is unchanged);
   - no new console errors.
5. Report: what you checked, the screenshots, and anything you could not check. Never say "works" without showing it.
