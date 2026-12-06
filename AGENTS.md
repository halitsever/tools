# tools

Source of [tools.halit.org](https://tools.halit.org/): small browser tools Halit Sever uses himself, English at `/` and Turkish under `/tr/`.

## How it works

- `scripts/build.mjs` writes static HTML into `_site/`. Page copy lives in `scripts/content.mjs`; change those, never the output. The tools are plain JavaScript with no framework; esbuild is the one dev dependency and minifies the page scripts. The only other code shipped is the prebuilt glass bundle in `public/glass/`.
- `tokens.css` (the personal design standard, see `DESIGN.md`) and `public/site.css` are joined and minified into one `site.css`.
- Each tool is a pure module in `src/` (tested with `node:test`) plus a small page script. Pages ship a Content Security Policy whose only outside connection is the Cloudflare Web Analytics beacon. Keep it that way: the pages promise that pasted text never leaves the device.
- The site is an installable app. Each language has its own manifest (`/site.webmanifest`, `/tr/site.webmanifest`) and `src/sw.js` is the service worker: pages network first with the cached copy as the offline fallback, everything else cache first. The build names the cache after a hash of every precached file and adds `?v=<hash>` to CSS and JS URLs, so a deploy always installs a fresh cache. A new page script goes into `SCRIPTS` in `build.mjs`. Geist is self-hosted in `public/fonts/`.
- Controls are [Liquid Glass UI](https://liquidglass.onemorethink.dev) islands, see "Glass" below.
- `public/db8734a2d48c2e0e5cf2ef632940201f.txt` is the IndexNow key. After a deploy that adds or changes pages, post their URLs to `https://api.indexnow.org/indexnow` with that key.
- `.github/workflows/pages.yml` tests and builds every PR and deploys `main` to GitHub Pages. `public/CNAME` holds the custom domain; DNS is a DNS-only CNAME `tools -> halitsever.github.io` in the halit.org Cloudflare zone.

## Add a tool

1. Write the logic as pure functions in `src/<tool>.js` with tests in `test/`.
2. Pick the English and Turkish slugs, titles and descriptions from Semrush data and record the numbers in the PR.
3. Add the tool to `TOOLS` and its two pages to `pages.list` in `scripts/content.mjs`, with `alternates` pairing them. A tool with demand in one language only gets one page and no `alternates`; its entry for the other language points to that page with `lang` and a `badge`, so both index pages still list it. The build fails on a title of 60 characters or more, a description outside 120-160 characters, or an H1 equal to the title.
4. Add its page script, render the social images (`npm run og`) and look at them, then run `npm run check` and look at the screenshots.

## Glass

`public/glass/` is halit.org's glass islands bundle (`glass-islands/` there, built into its `public/glass/`), copied unchanged. `scripts/glass.mjs` records the halit.org commit it came from and the CSP hashes of the `<style>` elements the kit adds. Never edit the bundle here: change `glass-islands/` in a halit.org PR, rebuild, copy `public/glass/` over, update the commit, then run `node scripts/glass-csp.mjs` and put the hashes it prints into `scripts/glass.mjs`.

- `nav.js` loads `/glass/glass.js` after the page has loaded, only with WebGL2 on a hardware GPU. Headless Chrome and Lighthouse see the plain markup; add `?glass=on` to a URL to force the glass for a screenshot.
- `glassify()` in `build.mjs` puts glass on by class, so a new tool gets it from its markup: a `.btn-primary` becomes tinted glass and a `.btn-outline` or `.btn-quiet` clear glass (`layer` islands, GlassLayer on the page's own button), and a `.seg` group becomes GlassTabs (`radios` islands) unless it has `.seg-wrap`. The button, radio or checkbox stays in the page with its id, value and listeners; the glass draws behind it or clicks it. Small icon buttons (`.copy-mini`, `.avg-del`, `.today-btn`) stay plain.
- Use `.seg-wrap` for a group that does not fit one row at 390px or has more than five choices. Text fields, selects and checkboxes stay native: the kit's Switch, Checkbox and RangeSlider open a WebGL context each.
- A button gets the GlassButton box from `site.css` (40px pill, 20px sides, 14px/600), so nothing moves when the glass mounts. Keep glass buttons 8px apart and rows of controls 40 or 48px high.
- After a change, screenshot a tool with `?glass=on` at 1280 and 390, use its buttons once with the glass on, and check the console for CSP errors.

## Verify a change

```sh
npm test && npm run check
```

`npm run check:pwa` is the lighter check for the app side: manifests, service worker, every page offline, cache turnover after a deploy and the install button.

## Conventions

- Conventional-commit subject lines only, in English, with no body or trailer.
- No emoji. Icons are inline SVG, never text glyphs.
- Code comments are one short line that explains why. No em dashes in copy or comments.
- Turkish pages are written in Turkish, not translated line by line.
- The README follows the owner's template. Every image served from `halitsever-api.vercel.app` stays byte-for-byte.
- Work on a branch and open a PR. The owner merges.
