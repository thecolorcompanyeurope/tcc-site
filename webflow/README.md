# What runs in Webflow besides the bundle

Snapshot of the TCC site's custom code as it is in Webflow (site `6ab9095d71adf53e60a4ef3a`), so it has a history.

| File | Where it lives in Webflow |
|---|---|
| `site-head.html`, `site-footer.html` | Site settings › Custom code. Only the bundle tags and the `js-marker` line; nothing else goes there. |
| `registered-scripts/<id>-<version>.js` | Registered inline scripts (≤ 2,000 characters each, hosted on Webflow's CDN), exactly as Webflow serves them. |
| `registered-scripts.json` | Which scripts are applied, where (header/footer) and in which order. |

Rules that aren't visible in the code:
- Webflow allows at most 15 site scripts; 14 are used. Merge scripts before adding more.
- `add_site_script` appends and can reorder; after any change, re-send the full list with `set_site_scripts` and update `registered-scripts.json`.
- A registered script can't be edited in place: register a new version, apply it, add the new file here and delete the old one in the same commit (git keeps the old one in history).
- Consent: the banner is Cookiebot. It loads from Cookiebot's EU address (`consent.cookiebot.eu`), and the privacy policy relies on that, so keep `.eu`. `CookieBanner` loads it (PL or EN from the page language) and passes each choice to `window.tccConsent` in `ConsentMode`, which GA, Brevo and Meta read. Cookiebot's own consent mode is off so only `ConsentMode` updates Google. Banner HTML, CSS, JS and texts are edited in the Cookiebot admin; `cookiebot/` is a copy. Never paste a vendor's raw snippet into head/footer.

Page-level embeds still live in the vault (`The Color Company/Claude Design Build/Site code/`) until each is confirmed live.

## Page-level code

Code on single pages (page head code, Embed elements) is in `pages/`, with the live `llms.txt`. See `pages/README.md`.
