# tcc-site

Custom JS and CSS for **www.thecolorcompany.pl** (Webflow site "The Color Company (TCC)", id `6ab9095d71adf53e60a4ef3a`).
Webflow loads one CSS file and one JS file from jsDelivr, pinned to a release tag and locked with an SRI hash.

## Layout

| File | What it does |
|---|---|
| `src/css/10-site.css` | Site-wide CSS the Designer cannot express (hover child selectors, modal sequence, blog prose, Lenis, reduced motion) |
| `src/css/20-gallery.css` | Homepage gallery carousel + Apple-style glass nav (`[data-gallery]`) |
| `src/css/30-rec-modal-close.css` | Modal × under the panel, glass circle + magenta ring (only modals whose × sits outside `.rec_modal-top`) |
| `src/css/60-printer-finder.css` | Printer finder on /dobor-drukarki (`[data-pf-app]`): dropdown form, top-pick card, image cards; themed with Theme variables |
| `src/css/40-lightbox.css` | Lightbox day/night scene on /marki/hanzer (`[data-lb]`): colours, light, 3D layers, badges, legend, all driven by `--n`/`--x` |
| `src/css/70-list-hover.css` | List hover fill and hovered-row colours (`[data-list-hover]`) |
| `src/js/04-lang-text.js` | Polish to English text map for what the localization API cannot reach (aria-labels, static image alts, photo captions). Data only, used by `05-lang.js` |
| `src/js/05-lang.js` | Language layer (`window.tccLang`): picks PL or EN text for every module, adds `/en` to typed-in links on English pages, translates CMS option labels, aria-labels, static alts, breadcrumb schema and the cookie banner, marks form leads `Jezyk=EN`, runs the language switcher (`data-lang-switch`, `data-lang`) |
| `src/js/06-lang-forms.js` | English form options, placeholders and buttons (field values stay Polish for the inbox); restores the radio buttons and checkboxes Webflow drops from translated chips |
| `src/js/10-core.js` | Click guard (must register before Lenis), CMS card links (`data-cms-slug`/`data-cms-base`), recommendation modals (`data-rec-*`), line-grid spark (`data-wire`) |
| `src/js/20-page-modules.js` | Blog dates, Fedar DTF bars (`data-dtf-path`), title reveal, GSAP SplitText stagger (`data-marker-reveal`), blog list (`data-blog*`), blog post TOC/FAQ/related (`data-post-*`, `data-toc*`, `data-related*`) |
| `src/js/30-lenis.min.js` | Lenis 1.3.11 (MIT, darkroomengineering), vendored |
| `src/js/40-site.js` | Mega nav (`data-menu-wrap`…), logo slider, copy email, year, scroll reveal (GSAP), Lenis init, odometer (`data-count*`), timeline, contact topic/form, Marki finder (`data-finder*`), section nav (`data-subnav*`) |
| `src/js/50-gallery.js` | Homepage gallery: one-pass autoplay, end state + replay, nav pop-in with ring (GSAP + ScrollTrigger) |
| `src/js/60-rec-modal-close.js` | Delayed pop-in of the modal × with the magenta ring (GSAP) |
| `src/js/90-printer-finder.js` | Printer finder: one-screen dropdown form ranking printers from a hidden Drukarki list; top pick + other suitable printers with render images (`[data-pf="image"]` or fetched from the printer page) (`[data-pf-item]` rows, `[data-pf="field"]` Text Blocks, `[data-pf-base]`); `?pfdebug=1` shows parsing |
| `src/js/70-lightbox.js` | Lightbox day/night: pinned scroll scene 08:00→22:00 + exploded layers, switch, clock (`data-lb*`, GSAP + ScrollTrigger) |
| `src/js/95-list-hover.js` | List hover: one fill slides to the hovered row (`data-list-hover`) |

Files are joined in name order. Every module returns early when its `data-*` hook is absent. Hooks are `data-*` attributes only; never select by class.

## What stays inline in Webflow

- **Site head:** the CSS `<link>`, a `preload` for the JS, and one line that adds `html.js-marker` before first paint (titles hide until the GSAP title reveal splits them).
- **Site footer:** the `<script src>` tag. It comes after Webflow's GSAP tags, so `window.gsap` and `ScrollTrigger` exist when the bundle runs.
- **Registered scripts** (consent, GA, Brevo, lead tracking, video facade…) are not part of this repo yet.

## Release

1. Edit `src/`.
2. Run `python3 build.py X.Y.Z`. This writes `dist/` and `dist/integrity.json` with the new SRI hashes.
3. Commit, then run `git tag vX.Y.Z` and `git push --follow-tags`.
4. In Webflow, swap the version and both `integrity` hashes in the site head/footer tags, publish to **webflow.io only** and check staging.
5. Publish to the custom domains.

URLs: `https://cdn.jsdelivr.net/gh/thecolorcompanyeurope/tcc-site@vX.Y.Z/dist/tcc.js` (and `tcc.css`).
Never point Webflow at `@main`: jsDelivr caches branches for up to 12 h and the SRI would break.
