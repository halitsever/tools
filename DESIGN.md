# Design standard

Halit Sever's personal design standard for every site, app page, docs site and social image.
It is taken from the live code of [halit.org](https://www.halit.org) and
[projects.halit.org](https://projects.halit.org): a monochrome zinc palette in the shadcn/ui style, set in Geist,
with hairlines instead of colour bands and [Liquid Glass UI](https://liquidglass.onemorethink.dev) controls.

Copy [`tokens.css`](tokens.css) into a new project and build on it. When this file and the live site disagree,
the site wins and this file gets fixed.

## Principles

- **Monochrome first.** Zinc greys on white (or near-black in dark mode). Colour comes only from real product logos and screenshots.
- **Hairlines, not bands.** Sections are split by a 1px `--border` line, never by a full-bleed coloured background.
- **Glass is for controls.** Buttons, the language menu, view filters and FAQ tiles are Liquid Glass components drawn in WebGL2. Panels, cards and sections stay plain: a bordered card with an 8px radius and a faint shadow. Never imitate glass with CSS: no gradients, glows or frosted panels of our own.
- **The HTML is complete.** Every glass control is server-rendered markup first and mounts as an island over it (see "Glass islands"). Without JavaScript or a hardware GPU that markup is the finished page, and it has the same boxes, so nothing moves when the glass arrives.
- **Products lead.** Pages open with what was built and what it does, then the proof, then the person.
- **Calm.** One entrance on the first screen. Glass answers the pointer and the keyboard; nothing moves on its own.

## Colour tokens

Names follow shadcn/ui, as on projects.halit.org. halit.org uses older names for the same values (last column).

| Token                  | Light                           | Dark                        | Use                                                            | halit.org name       |
| ---------------------- | ------------------------------- | --------------------------- | -------------------------------------------------------------- | -------------------- |
| `--background`         | `#ffffff`                       | `#09090b`                   | page                                                           | `--bg`               |
| `--foreground`         | `#09090b`                       | `#fafafa`                   | text, links, headings                                          | `--text`, `--link`   |
| `--foreground-soft`    | `#3f3f46`                       | `#d4d4d8` *                 | body copy under a heading, taglines                            | `--text-soft`        |
| `--muted`              | `#f4f4f5`                       | `#27272a`                   | hover fill, code background, image placeholder                 | `--bg-soft`          |
| `--muted-foreground`   | `#71717a`                       | `#a1a1aa`                   | secondary text, dates, nav links, footer                       | `--muted`, `--faint` |
| `--card`               | `#ffffff`                       | `#09090b`                   | card surface                                                   | `--card`             |
| `--border`             | `#e4e4e7`                       | `#27272a`                   | every hairline and card border                                 | `--line`             |
| `--input`              | `#e4e4e7`                       | `#27272a`                   | input, outline button and chip borders                         | `--line`             |
| `--hover-border`       | `#a1a1aa`                       | `#52525b`                   | border of a hovered link card, underline colour of prose links | literal `#a1a1aa`    |
| `--primary`            | `#18181b`                       | `#fafafa`                   | solid button, pressed chip                                     | `--button`           |
| `--primary-hover`      | `#27272a`                       | 90% primary over background | solid button hover                                             | `--button-hover`     |
| `--primary-foreground` | `#fafafa`                       | `#18181b`                   | text on primary                                                | `--button-text`      |
| `--ring`               | `#18181b`                       | `#d4d4d8`                   | focus outline and input focus                                  | `--ring`             |
| `--shadow-sm`          | `0 1px 2px 0 rgb(0 0 0 / 0.05)` | `none`                      | cards, buttons, inputs                                         | `--shadow-sm`        |

\* Dark `--foreground-soft` is the zinc step that matches the scale. halit.org has no dark theme yet, so it is the one value not live on a site.

Other values in use:

- Radius: `--radius` 8px for cards, inputs and logo tiles; `--radius-sm` 6px for code; 999px for buttons, tabs and badges (the glass is a pill); 50% for the avatar.
- Text selection: `--selection`, `#e4e4e7` light and `#27272a` dark, with foreground text.
- `theme-color` meta: `#ffffff` light, `#09090b` dark. Nuxt loading bar: `#18181b`.
- Contrast: `--muted-foreground` on white is 4.8:1, on `--muted` 4.4:1. Keep small grey text off `--muted` fills.
- No accent colour. A link is marked by weight or an underline, not by blue.

## Typography

Font: **Geist**, weights 400, 500, 600 and 700 only. halit.org self-hosts it with `@fontsource-variable/geist`;
static sites load it from Google Fonts (`family=Geist:wght@400..700&display=swap`).

```css
--font-sans: "Geist Variable", "Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
--font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
```

Body: 16px, line-height 1.6, antialiased, `font-feature-settings: "rlig" 1, "calt" 1`.
Headings get negative tracking, more as they grow. Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`.

| Level                            | Size                          | Line height | Weight | Tracking            | Colour                             |
| -------------------------------- | ----------------------------- | ----------- | ------ | ------------------- | ---------------------------------- |
| Hero name (h1)                   | `clamp(36px, 5vw, 52px)`      | 1.05        | 700    | -0.04em             | foreground                         |
| Section headline / article title | `clamp(30px, 3.6vw, 44px)`    | 1.1         | 700    | -0.035em            | foreground                         |
| Small headline (FAQ, stack)      | `clamp(24px, 2.6vw, 30px)`    | 1.2         | 600    | -0.025em            | foreground                         |
| Hero tagline                     | `clamp(18px, 2vw, 22px)`      | 1.35        | 500    | -0.015em            | foreground-soft                    |
| Subhead / lede                   | `clamp(16px, 1.5vw, 18px)`    | 1.55        | 400    | 0                   | muted-foreground                   |
| Card or row title                | 17-18px (24px on a wide card) | 1.3         | 600    | -0.015em to -0.02em | foreground                         |
| Body                             | 16px                          | 1.6         | 400    | 0                   | foreground or foreground-soft      |
| Article prose                    | 18px (17px under 480px)       | 1.7         | 400    | -0.01em             | foreground                         |
| Prose h2                         | `clamp(22px, 2.6vw, 28px)`    | 1.15        | 600    | -0.024em            | foreground                         |
| Prose h3                         | `clamp(18px, 2vw, 21px)`      | 1.2         | 600    | -0.02em             | foreground                         |
| Stat number                      | `clamp(28px, 3vw, 36px)`      | 1.1         | 700    | -0.035em            | foreground, tabular-nums           |
| Nav link, meta                   | 14px                          | 1.4         | 500    | 0                   | muted-foreground                   |
| Button                           | 14px                          | 20px        | 600    | 0                   | foreground or primary-foreground   |
| Badge, legal line                | 12-13px                       | 1.5         | 500    | 0                   | foreground-soft / muted-foreground |
| Source footnotes                 | 12px                          | 1.5         | 400    | 0                   | muted-foreground                   |

Measure: ledes stop at 34-40em, long copy at 42em, the article column is 680px of text (740px box, 30px padding).
Dates and counts use `font-variant-numeric: tabular-nums`.

## Spacing and layout

Spacing runs on a 4px grid: 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 88, 96.

| Token or pattern        | Value                                                                     |
| ----------------------- | ------------------------------------------------------------------------- |
| `--nav-h`               | 56px, sticky                                                              |
| `--container`           | 1024px (halit.org), 1200px for wide indexes (projects.halit.org `--wrap`) |
| `--gutter`              | `max(16px, 4vw)` (halit.org), 24px then 16px on phones (projects)         |
| Section padding         | `clamp(56px, 7vw, 88px)` top and bottom                                   |
| Hero padding            | `clamp(56px, 8vw, 96px)` top, `clamp(48px, 7vw, 80px)` bottom             |
| Section head to content | `clamp(28px, 3.5vw, 40px)`                                                |
| Card padding            | 24px (32px on the wide featured card)                                     |
| Grid gap                | 16px for product and repo cards, 24px for post cards                      |
| Row padding             | 16-32px between hairlines                                                 |

Breakpoints (max-width): **1068px** three columns become two, **833px** two-column layouts stack,
**734px** the nav collapses to a menu and the gutter drops to 16px, **480px** prose and code go edge to edge.
Mobile layouts stack to one column capped at 520-560px and centred.

## Components

### Nav

Sticky, 56px, 1px bottom border. halit.org: `rgba(255,255,255,0.9)` with an 8px backdrop blur; projects: solid background.
Signature on the left, links on the right: 14px, weight 500, muted, foreground on hover and for `aria-current="page"`.
The language switch is a `GlassMenu` island at the right end of the bar on every width: a 48px round clear-glass trigger with an 18px globe SVG and `aria-label` "Language" / "Dil", growing into a menu of radio items, each a 21x14 SVG flag and the language name. Choosing the other language follows its `hreflang` link. The fallback is the same 48px circle opening a plain list with a check on the current language. Under 734px a two-bar SVG toggle (44px target) sits right of it, turns into an X and opens a full-height panel with 18px links on hairlines.

### Footer

Top border, 14px muted text. Three link columns with 14px/600 foreground titles, then a 13px legal line
(`Copyright © <year> Halit Sever.`) above a hairline. Footer links are text, not an icon row.

### Glass islands

The controls are [Liquid Glass UI](https://liquidglass.onemorethink.dev) (React 19, WebGL2, MIT), copied verbatim into
halit.org's `glass-islands/` and built into `public/glass/` (`glass.js` plus chunks and `glass.css`). Its README pins the source commit,
lists the island kinds and their markup, and shows how a static page loads it. The kit's rules apply: use its components as
documented, customise only with props and classes, and never edit its files.

- Mark the server markup: `<span data-glass-island="button" data-material="tinted"><a class="pill" href="…">Label</a></span>`. The wrapper is `display: contents` in the page CSS.
- The page loads the script once it is idle (Nuxt: `plugins/glass.client.ts`, after hydration, and again on every client-side navigation). Nothing loads without WebGL2 on a hardware GPU.
- The fallback element has the component's box: same height, padding, radius and type. Check with a screenshot before and after the glass mounts.
- Internal links inside an island go through the router.

Which component goes where, by the kit's one-verb list:

| Need                                           | Component                      | On halit.org                        |
| ---------------------------------------------- | ------------------------------ | ----------------------------------- |
| One action, or a link that looks like a button | `GlassButton` (press)          | every solid and outline button      |
| One choice among a few links                   | `GlassMenu` radio items (grow) | language switch                     |
| Switch a list or view in place, 2 to 5 options | `GlassTabs` (travel)           | blog list language filter           |
| Questions and answers                          | `GlassAccordion` tiles (part)  | hire page FAQ                       |
| One short word on a card                       | `GlassBadge` (flow)            | not used: no label here is one word |
| A text field, a search                         | `GlassInput`, `GlassSearch`    | not used yet                        |
| Small content over colour or motion            | `GlassCard` (hold)             | not used: cards are plain panels    |

Rows of controls are 40px (buttons and tabs at `md`) or 48px (menu trigger, select, search). Keep separate glass buttons at least 8px apart.

On tools.halit.org the page scripts own their buttons and radios, so the glass never replaces them. A `layer` island puts
`GlassLayer` on the page's own button (solid buttons tinted, outline and quiet ones clear), and a `radios` island shows `GlassTabs`
over a `.seg` group, keeps the radios in the page and clicks the one chosen. Groups with more than five choices or wider than
a phone (`.seg-wrap`), text fields, selects, checkboxes and small icon buttons in rows stay plain. The bundle is a copy of
halit.org's `public/glass/`; `AGENTS.md` says how to update it.

### Buttons

- **Solid**: `GlassButton material="tinted"` on `.pill`. 40px high, 20px sides, fully round, `--primary` fill that the glass takes as its colour, `--primary-foreground` text, 14px/600.
- **Outline**: clear `GlassButton` on `.pill .pill-outline`. Same box. Before the first frame, and without glass, it shows the kit's own fallback: a 1px black 10% border, white at 60% with a 12px backdrop blur and a small shadow, `#171717` text.
- One solid button per view. The rest are outline buttons or arrow links.
- Do: plain verbs ("Try Watchbear", "Work with me"). Don't: icons inside buttons for decoration, square corners, colours of our own.

### Arrow link

Text plus a 14px SVG arrow (`M2.25 6h7.5M6.5 2.75 9.75 6 6.5 9.25`, stroke 1.25, round caps) with a 6px gap.
15px/500, foreground. The arrow is muted and moves 2px right on hover while the text underlines (offset 4px).
Rows of links wrap with `gap: 8px 24px`. Use it for "read more", product links and secondary actions.

### Inline links

In prose: foreground, weight 500, underline in `--hover-border` with a 4px offset; the underline turns foreground on hover.

### Cards

1px `--border`, 8px radius, `--card` fill, `--shadow-sm`, 24px padding. Cards are plain panels, never glass: `GlassCard` is a small card over colour
or motion and no page here has one. A card that is one big link darkens its border to `--hover-border` on hover and underlines its title;
it does not lift, scale or glow. Grids of three collapse to two at 1068px and one at 833px. An odd last card spans the full row.

### Badges and chips

- **Badge**: a plain element: 999px radius, 1px border, 2-4px by 10-12px padding, 12-13px/500, foreground-soft. The hero badge adds a 12px arrow and `--shadow-sm`. `GlassBadge` is for one word of about six letters whose text flows through the glass; the badges here are phrases, so they stay plain.
- **View filter**: `GlassTabs` at `md`, a 40px row of 32px segments, 13px/600, the chosen one under a travelling glass lens. Fallback: a pill track of black at 5% with 4px padding, the chosen button white with `#171717` text, the others `#737373`, each with `aria-pressed`. A change fires `glass-change` and the page filters in place; links and URLs stay the same. Without JavaScript the filter is hidden.
- **Chip** (projects.halit.org filters with counts, more than five options): 32px high, 6-8px radius, `--input` border, 13px/500, count in muted tabular numbers. Pressed state (`aria-pressed="true"`) is a `--primary` fill.

### Inputs and search

halit.org has no text field. A new one is a `GlassInput` island and a search across several sources a `GlassSearch` island (48px row).
Until then, and as their fallback: 40px high, 1px `--input` border, 6-8px radius, 14px text, `--shadow-sm`. Focus: border `--ring` plus a 3px ring at 20% `--ring`.
Search adds a 16px SVG magnifier on the left and a `/` key hint on the right that hides on focus, on input and on touch devices.

### Section dividers and rows

A section is `border-top: 1px solid var(--border)` with the section padding above. Lists of facts
(jobs, stack, FAQ, steps, changelog) are rows split by hairlines, not cards. Inside a card, rows split with the same line.

### FAQ

A `headline-sm` title, then a `GlassAccordion` island with `variant="tiles"`: one block of glass tiles, the question as a 16px/600 button in an `h3`,
the answer under it. The first tile is open; pressing another opens it. Closed answers stay in the page with `hidden="until-found"`, so find in page
and crawlers read them. The server markup, and the look without glass, is every pair visible between hairlines: question 17px/600, answer
foreground-soft body text, 24px vertical padding. Mark it up as `FAQPage` when the page qualifies.

### Post reading column

740px box, 30px side padding (20px under 480px). Header: 14px/600 muted date, the title, a muted description at
`clamp(17px, 1.8vw, 19px)`, then a hairline. Lists use muted markers. Blockquotes have a 3px `--border` rule and 21px text.
Tables scroll sideways and use hairline rows.

### Code

Inline: mono at 0.85em, 2px 6px padding, 6px radius, `--muted` fill. Blocks: 14px/1.6, 20px 24px padding, 6px radius,
`--muted` fill, horizontal scroll; under 480px they go edge to edge with no radius. No syntax colour theme beyond the default.

### Product cards, numbers and sources

A product card shows the real logo (48px, 8px radius; 56px on the featured wide card), name, one-line pitch, arrow links
and a stat list. Each stat is a big number, a muted label and a superscript footnote number that links to a source note.
Source notes sit under the grid as a 12px numbered list that states where each number came from and when it was read
(store listing, npm, own usage records with a date range). The targeted note turns foreground.

### Dated lists (Now, Shipped)

A card holding rows: a 9em date column (14px muted, tabular) and an arrow-linked product name with a short line of text.

## Logo: the signature

Lowercase "halit sever" in **La Belle Aurore** (Kimberly Geswein, SIL Open Font License 1.1), outlined to SVG so no script font loads.

- One `<path>` per letter in reading order (11 paths; the dot of the i is its own path), each with `pathLength="1"` and `style="--i:<n>"`.
- `fill="currentColor"` and `stroke="currentColor"` at 0.6 units with round joins, so it reads like pen ink.
- Tight box `viewBox="0 0 412.3 79"`, shown 26px high in the nav. projects.halit.org uses a 412.3 x 97 box at 30px (28px on phones) with a 14px/600 "Projects" label on its baseline.
- Colour: `--foreground` only. Never tint it, outline it, add a shadow or put it on a photo.
- Clear space: at least half its height on every side. Minimum height 20px; below that use the favicon.
- Inline the SVG (`aria-hidden="true"`) inside a link with `aria-label="Halit Sever"`.
- Generator: `~/auto-seo/tools/logo/genletters.js` (opentype.js), `tight` for the halit.org box.

**Animation.** On every full page load, and on hover and keyboard focus, each letter writes itself:

```css
@media (prefers-reduced-motion: no-preference) {
  .sig-intro .sig path,
  a:hover .sig path,
  a:focus-visible .sig path {
    stroke-dasharray: 1;
    animation: sig-write 0.5s calc(var(--i) * 90ms) cubic-bezier(0.4, 0, 0.2, 1) both;
  }
}
@keyframes sig-write {
  0% {
    stroke-dashoffset: 1;
    stroke-width: 2;
    fill-opacity: 0;
  }
  65% {
    stroke-dashoffset: 0;
    stroke-width: 2;
    fill-opacity: 0;
  }
  100% {
    stroke-dashoffset: 0;
    stroke-width: 0.6;
    fill-opacity: 1;
  }
}
```

A head script adds `sig-intro` to `<html>` before first paint and removes it when the last path's `animationend` fires.
The whole name takes about 1.4s. With reduced motion, or without JavaScript, the signature is static and complete with no layout shift.
Only the signature animates this way; do not reuse the effect on other text.

## Favicon and app icons

Lowercase "hs" in La Belle Aurore, `#ededef` on a full-bleed `#07080b` square (platforms add their own rounding).
Strokes are heavier at small sizes (1.4 units in the 32-unit SVG) so both letters survive at 16px.

| File                                               | Size                     |
| -------------------------------------------------- | ------------------------ |
| `favicon.svg`                                      | 32 x 32 viewBox          |
| `favicon.ico`                                      | 16, 32 (and 48)          |
| `apple-touch-icon.png`                             | 180 x 180                |
| `icons/icon-192x192.png`, `icons/icon-512x512.png` | PWA manifest             |
| `icons/icon-maskable-512x512.png`                  | padded for the safe zone |

Link both `favicon.ico` (`sizes="32x32"`) and `favicon.svg`. Generators: `genhs.js` and `ico.js` in `~/auto-seo/tools/logo`.
A product with its own brand (Watchbear, Girici) keeps its own icon.

## Brand marks

The signature and the hs monogram are the personal brand. [halit.org/brand](https://www.halit.org/brand) (Turkish: `/tr/marka`)
shows both, states the usage rules and links the downloads.

- Files live in halit.org's `public/brand/`: SVG with `currentColor`, `#09090b` (dark on light) and `#fafafa` (light on dark);
  transparent PNG at 512, 1024 and 2048 px wide; the hs app icon on `#09090b` and on `#ffffff` at 1024 px; and `halit-sever-brand-kit.zip` with all of them.
- Clear space is half the lettering height on every side and is built into every file's viewBox, so place the files uncropped.
- Minimum size: signature lettering 20 px tall. hs files from 32 px; below that use the favicon set.
- Signature for headers, covers and slides; hs for favicons, avatars and small spaces. Use the files, never retype the name in a font.
- Generator: `node ~/auto-seo/tools/logo/brandkit.mjs <halit.org checkout>`. It also writes `public/og-brand.png` and `utils/brand-kit.json`,
  which a unit test checks the files against.

## Icons

- Draw icons as inline SVG with `stroke="currentColor"`, stroke 1.25-1.6, round caps and joins, `aria-hidden="true"`. Reason: they inherit colour and stay sharp.
- Never use text glyphs or emoji as icons (no ✕, ●, →, ✓, a lone "…" as a loader). Reason: they render differently per font and read as cheap.
- Sizes: 12-14px next to text, 16px in inputs, 18px in the menu toggle, 44px hit area for icon-only buttons.
- Prefer a text link over an icon row. Footers and contact blocks spell out GitHub, LinkedIn and Email.
- Typographic punctuation inside text ("·" between facts, "…" ending "Loading…") is fine.

## Motion

- One calm entrance on the first screen: `opacity 0` and `translateY(6px)` to rest, 0.5s `cubic-bezier(0.25, 0.1, 0.25, 1)`, staggered by 80ms over at most four steps (`data-intro="1".."4"`). Reason: it settles the page without performing.
- Glass moves only when touched: a button swells under the pointer, grows when pressed and follows a drag a little way; the tabs lens travels to the new choice; the menu grows out of its button; a tile opens on a spring. The kit's springs and timings are used as shipped.
- Other hover and state changes: 0.15s ease on colour, border and background. The arrow moves 2px.
- Nothing loops, parallaxes, auto-plays or animates on scroll. The signature is the only signature moment.
- Wrap every animation in `@media (prefers-reduced-motion: no-preference)` and turn transitions off under `reduce`. Smooth scrolling follows the same rule. Under `reduce` the kit holds its springs still: the lens jumps, the menu and the tiles open at once and a drag does not pull.

## Imagery

- Use real screenshots, real logos and real photos. Reason: the work is the proof.
- Images sit square-cornered inside a rounded container: the card clips them with `overflow: hidden`, or a padded card shows them with a 1px `--border` outline at `-1px` offset. Do not round the image itself.
- Post thumbnails are 16:9 with a bottom hairline; project cards use 2:1. Empty art shows the initials in muted 700 text on `--muted`.
- The avatar is a 72px circle with a 1px border. Logos that need a tile get 8px padding, a border and the background fill.
- No stacked, fanned or overlapping card collages, no fake window chrome, no device mockups with glare.
- No AI-generated cards or illustrations, no gradients, glows, accent bars or tech-label footers. Reason: the owner rejected them as generic.
- Social images: 1200 x 630 (Open Graph) or 1280 x 640 (GitHub). Personal pages use this monochrome look with real content. A product card uses that product's own colour and real logo, with a real screenshot or code. Reuse an image the owner already made.

## Content

- Plain, factual, product-led. Say what was built, for whom, and what it does. Reason: the sites are a product portfolio.
- Sentence case for headings, buttons and labels.
- Every number is real and sourced, with a footnote giving the source and the date it was read. If there is no usage number, describe the product instead. Reason: invented traction is easy to spot.
- Never show GitHub star counts as proof. Use users, downloads, store ratings or shipped releases. Reason: the owner finds star counts cringe.
- Title: **Full-stack developer** (Turkish: Full stack developer, Yazılım Geliştirici). Founder wording fits Deepfeld. Never "Engineer" or "Mühendis". Reason: in Turkey mühendis is a protected title and there is no engineering degree.
- Name features with words users already know ("Arkadaş ekle", "Oda", "Davet"), not coined metaphors. Reason: plain terms need no explanation.
- No emoji anywhere: copy, UI, commits, PRs, docs. User-written content is the exception.
- No em dashes in body copy or code comments; split with a period, comma or colon. Page titles may end with a spaced em dash and the name.
- Code comments explain why in one short line, never history or narration.
- Bilingual sites ship English and Turkish pages as pairs with `hreflang`, with the switch in the nav and the footer.

## Accessibility

- Focus: `:focus-visible` outline 2px `--ring`, 2px offset, 4px radius. Inputs use the border plus a 3px soft ring.
- Contrast: body text is at least 10:1, secondary text at least 4.5:1 on white. Grey 12-14px text stays on `--background`.
- Hit areas: 40px buttons, 44px icon-only buttons.
- Landmarks: `header` / `nav aria-label="Site"` / `main` / `footer`; sections use `aria-labelledby` on their heading.
- Decorative images use `alt=""`; icons and the signature are `aria-hidden` inside a labelled link.
- Live regions (`role="status"`) for search results; `aria-pressed` for filter chips and the tabs fallback; `aria-expanded` for the menu; Escape closes it.
- Glass controls keep the kit's behaviour from UI SDK: a real `<a>` or `<button>`, a radiogroup with arrow keys for tabs, the menu button pattern, and heading buttons with `aria-expanded` in the accordion. The glass canvas is `aria-hidden`.
- `scroll-padding-top` clears the sticky nav for anchor links.

## Known gaps on the live sites

Fix these toward the standard when touching the code nearby.

- halit.org has no dark theme. Add one from the dark column above, and put `class="dark"` on `<html>` in dark mode so the glass turns dark with it.
- The kit's focus ring is its own blue (`#3291FF`), not `--ring`.
- Lighthouse and PageSpeed Insights run Chrome without a GPU, so they measure the plain markup, not the glass. Check the glass on a real phone.
- projects.halit.org does not load the glass islands yet.

## Use in a new project

1. Copy [`tokens.css`](tokens.css) into the project and import it before any other stylesheet.
2. Load Geist:

   ```html
   <link rel="preconnect" href="https://fonts.googleapis.com" />
   <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
   <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&display=swap" />
   ```

   In Nuxt or Vite, `npm i @fontsource-variable/geist` and import `@fontsource-variable/geist` instead.

3. Add the theme colour and icons:

   ```html
   <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
   <meta name="theme-color" content="#09090b" media="(prefers-color-scheme: dark)" />
   <link rel="icon" href="/favicon.ico" sizes="32x32" />
   <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
   <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
   ```

4. Copy the nav, footer, button, card and arrow-link styles from halit.org (`assets/css/site.css`, `components/AppNav.vue`, `components/AppFooter.vue`) or projects.halit.org (`public/site.css`).
5. For glass controls, copy `public/glass/` from halit.org, add `[data-glass-island]{display:contents}` to the page CSS and
   `<script type="module" src="/glass/glass.js"></script>`, then mark controls as in "Glass islands" (`glass-islands/README.md` has the markup of each kind).
6. For a docs site (VitePress), map `--vp-c-bg`, `--vp-c-text-1`, `--vp-c-text-2`, `--vp-c-divider` and `--vp-c-brand-1` to the tokens above and set `--vp-font-family-base` to `--font-sans`.
7. A product that already has a brand colour (Watchbear) keeps it for its own surfaces and uses this standard for everything else: type, spacing, borders, motion and copy.
