---
name: Balestrand Fjord Angling
description: "Hjemme ved fjorden — a small family business that knows the fjord better than marketing."
binding: true
colors:
  # Values are the live tokens in assets/css/custom.css (@theme). The ratio in
  # each comment is measured against white — re-measure after any change.
  primary: "#1e6b80"          # 6.05:1 — accent text, links, icons (AA, not AAA)
  primary-dark: "#175a6c"     # 7.73:1 — filled button base (AAA with white text)
  primary-darker: "#0f4250"   # 10.96:1 — hover/pressed for filled buttons
  success: "#0b6519"          # 7.27:1 — submit and booking actions (AAA)
  success-darker: "#07460f"   # 11.10:1 — hover for submit/booking actions
  warning: "#e8b43a"          # 1.91:1 on white — never text on a light surface (9.31:1 on gray-900)
  fjord: "#1d3640"            # 12.70:1 — dark surface (quote band), text on light
  mist: "#769ba4"             # 3.00:1 — icons and graphics only, never text
  fjord-light: "#f0f7fb"
  fjord-pale: "#deeef7"
typography:
  # Roles use the shared theme's font and standard Tailwind scale.
  display:
    class: "text-4xl font-semibold text-balance"
  headline:
    class: "text-3xl font-semibold text-balance"
  title:
    class: "text-2xl font-semibold text-balance"
  subhead:
    class: "text-xl font-semibold text-balance"
  lead:
    class: "text-lg max-w-2xl"
    proseClass: "prose text-lg max-w-2xl"
  section-lead:
    class: "text-lg max-w-2xl"
  body:
    class: "text-base"
  metadata:
    class: "text-xs"
  control:
    class: "text-sm font-semibold"
  label:
    class: "text-sm font-semibold uppercase tracking-widest"
rounded:
  md: "6px (rounded-md)"
  lg: "8px (rounded-lg)"
  xl: "12px (rounded-xl — modal dialogs only)"
  full: "9999px (rounded-full — divider, dots, icon circles)"
components:
  button-primary:
    backgroundColor: "{colors.primary-dark}"
    textColor: "#ffffff"
    rounded: "{rounded.lg}"
    padding: "12px 24px (md: 16px 32px)"
  button-primary-hover:
    backgroundColor: "{colors.primary-darker}"
    textColor: "#ffffff"
  button-secondary:
    backgroundColor: "#ffffff"
    textColor: "#111827"
    rounded: "{rounded.lg}"
    padding: "12px 24px (md: 16px 32px)"
  button-secondary-hover:
    backgroundColor: "{colors.fjord-light}"
  button-submit:
    backgroundColor: "{colors.success}"
    textColor: "#ffffff"
    rounded: "{rounded.lg}"
    padding: "12px 24px (md: 16px 32px)"
  button-submit-hover:
    backgroundColor: "{colors.success-darker}"
    textColor: "#ffffff"
  card:
    class: "content-card"
    backgroundColor: "#ffffff"
    textColor: "{colors.fjord}"
    rounded: "{rounded.lg}"
    padding: "24px (md: 32px)"
---

# Design System: Balestrand Fjord Angling

The binding record for visual and interactive decisions; product truth lives in [PRODUCT.md](PRODUCT.md). Brand colours are defined once in `assets/css/custom.css` (`@theme`); typography comes from the shared theme's `assets/css/styles.css`. The theme (`themes/…`, a submodule) is **never edited from this repo**. Shared typography changes belong in the theme repository, not local overrides.

## Direction

**"Hjemme ved fjorden" (Home by the fjord).** Look like a small family business that knows the fjord better than marketing: tidy and usable, never so polished it could pass for a travel chain, a booking platform, or a generated template. Three words: **personal, simple, real** — the family runs the tours, show only what people need to understand the trip and get in touch, and use own photos, concrete words, and real experience, where a little roughness is a strength.

The design need not be symmetrical — differences in text length, crops, and rhythm may stand when they come from the content, and nothing is added just to look "finished". Rejected looks: premium staging, luxury language, many identical cards and badges, uppercase labels over every heading, decorative dividers and icon circles, extra shadows or hover effects, dark bands that repeat the message, urgency, discounts, social proof, or anything suggesting large scale. The test for every element: **would a small family business need this to explain the trip?** If no, it normally goes. The system stays still: **depth on content is tonal layering**, and no element lifts, scales, or grows a shadow in response to a state — hover changes colour and may nudge the arrow — while focus is always visible (`focus-visible:outline-2 focus-visible:outline-offset-2` in `primary`, or white on dark).

**The Standing Still Rule.** No lift, scaling, shadow growth, or unnecessary movement on cards and buttons. A simple colour change on hover is enough; only the arrow may nudge.

Shadows are static, and only on what genuinely floats above the page — the booking `dialog`, the tag dropdown, the carousel controls and dots, and the back-to-top button — plus photography (`prose-img`, and hero text over a photo). Nothing gains a shadow on hover. Priority when something must yield: **understanding → trust → action → consistency → decor.**

## Tokens

Ratios are measured against white (WCAG 2.1: 4.5:1 AA, 7:1 AAA for normal text).

| Token | Value | On white | Use |
| --- | --- | --- | --- |
| `primary` | `#1e6b80` | 6.05:1 | Decoration and graphics only — dividers, icon washes, borders, focus ring. Never text on light. |
| `primary-dark` | `#175a6c` | 7.73:1 | Accent text/icons (links, eyebrows, badges, card hover, active nav) and the filled primary button. |
| `primary-darker` | `#0f4250` | 10.96:1 | Hover/pressed for filled buttons and accent text. |
| `success` | `#0b6519` | 7.27:1 | Submit and booking actions. |
| `success-darker` | `#07460f` | 11.10:1 | Hover for submit and booking actions. |
| `warning` | `#e8b43a` | 1.91:1 | Warnings/stars, unused; only on dark surfaces, never text on white. |
| `fjord` | `#1d3640` | 12.70:1 | Dark surface (quote band) and body text on light. |
| `mist` | `#769ba4` | 3.00:1 | Icons, rings, graphics only — exactly 3:1, so never text. |
| `fjord-light` | `#f0f7fb` | 1.08:1 | Alternating section surface; secondary button hover fill. |
| `fjord-pale` | `#deeef7` | 1.19:1 | 1px card borders. Not for form controls: see Accessibility. |

**The Still Water Rule.** White and `fjord-light` are the standard surfaces; the dark `fjord` surface is used for the footer and the personal quote.

**The One Accent Rule.** Teal marks what is clickable or worth noticing. If everything is teal, nothing is.

Text on a token surface must reach 7:1 where the palette allows: `primary` is decoration and never text, accent text/icons use `primary-dark`, filled buttons start at `primary-dark` so white labels are AAA, and `mist`/`warning` are never text on light. Chip and tag-band backgrounds come from content (`color` in `content/tags/*/_index.md`): `#3b5b44` 7.59:1, `#2f567c` 7.66:1, `#52526e` 7.52:1, default `#1d3640` 12.70:1. White text on a tag band is `text-xl` (large text), while the small category pills are `text-xs`–`text-sm` (normal text), so **every value must reach 7:1 with white** — the same colour sits behind the tag page's back link, title, and description.

## Typography, layout and shapes

**Font:** Inter is self-hosted by the shared theme. The root font size is 112.5% (18px at a 16px browser default). Body uses `text-base` and weight 400; headings use weight 600. The theme owns the standard Tailwind scale, HTML heading defaults, balanced headings, pretty paragraphs and prose styles. Do not duplicate font faces, role tokens or default sizes, weights and line heights locally.

Shared-theme hero introductions use `text-lg md:text-xl`; the home hero and other page and section introductions use `text-lg`. Body uses `text-base` or inherits; metadata uses `text-xs`; controls use `text-sm`. Headings use the theme defaults: `h1` is `text-4xl`, `h2` is `text-3xl`, and `h3` is `text-2xl`, including inside `.prose`. Prices retain their responsive shared utilities and `font-semibold`; short control labels may also retain explicit emphasis. Body on a tinted band stays solid `text-gray-800`. Prices are formatted by `components/format/price.html`, never inline.

Content is simple text and image surfaces inside the standard `.container` (max 1280px, side gutters 1.25rem → 2rem), alternating white and `fjord-light`; cards are used only where they help scanning (grids `md:grid-cols-2` / `lg:grid-cols-3`), and an uneven last row is fine — never pad with decor for symmetry. Shared sections use the theme's `components/section.html`, normally with `md` spacing; compact calls to action can use `sm`. Its spacing replaces the container's block padding rather than adding to it. Custom sections and the shared frame retain the local container padding of 3.5rem → 5.5rem at `lg` → 6.5rem at `2xl`. The header comes from the shared theme: it is about 69px tall and sits in normal document flow, so page content starts directly below it without any extra top offset.

**Block widths.** Three widths, all centered on the page axis; every block uses one of them. The reading column is `max-w-3xl` (768px): prose, the intro lead, every page `h1` (left-aligned, so the cap changes the wrap measure only, never the left edge), FAQ, practical info, the in-page nav, the logbook's empty state. A framed card that wraps that column is `max-w-4xl` (896px), keeping 64px of frame on each side (the privacy card, the activity decision panel). Everything that scans as a set — card grids, browse bands — spans the full container (1216px). The photo carousel also sits at `max-w-4xl` because its fixed 600px height is measured for a 3:2 photo; widen the box and the photos letterbox.

**Rhythm.** Section headings with a divider use `mb-5 md:mb-6` after the divider or its description; headings without a divider use `mb-8 md:mb-10`. A card grid is `gap-8 md:gap-10`. `section-heading` is left-aligned by default so a heading always shares its content's left edge; pass `alignment "center"` only for a genuinely centered block.

**The One Heading Rule.** One clear heading per section. An eyebrow and a divider are exceptions, never a fixed recipe (the front-page "Why choose us" eyebrow is the one sanctioned use). Corners: `rounded-lg` (8px) on cards, buttons, inputs, dialogs; `rounded-md` (6px) on hero badges; `rounded-xl` (12px) on modal dialogs; `rounded-full` for pills. A 1px `fjord-pale` border defines cards; form controls use `border-gray-500` instead.

**Photos are the proof.** Real pictures of the fjord, boat, guests, and family, shown large and sharp, are the main attraction; a photo that carries content is never tinted, blurred, flattened, or hidden behind decoration (the sole exception is the blurred home hero backdrop). Alt text names what is in the frame, not what it means. **The Plain Speech Rule.** Ordinary sentences and normal letter casing, short and concrete, as Tor would explain it face to face; no glossy marketing words when a plain word says the same.

## Established exceptions

These are pinned on purpose; do not "clean them up" in passing.

- **Home hero** — a blurred photo background with a white framed content card.
- **Category buttons** and the **quote band** — the large colored category links and the dark `fjord` Captain Tor quote band.
- **USP eyebrow** — the front-page "Why choose us" block is the one sanctioned eyebrow.
- **Text over a photo** — the hero overlay and the card's bottom tag strip may place text on a themed scrim; see Accessibility.

## Accessibility

WCAG 2.1 AA is the floor (Norwegian regulation); AAA is the target wherever the palette and content allow it. The statement is measured, not assumed, and **does not claim AAA for every hero state** — the softened scrim below is the deliberate exception.

- **Contrast and links** — tokens and ratios are in the table; `primary` is never text on light, accent text uses `primary-dark`, chips are ≥ 7:1 with white. Article links stay underlined at rest and darker on hover, because colour alone (2.43:1 against `gray-800`) fails 1.4.1; link text names its destination ("HERE" is not link text). Audit by computed style and real pixels, not class names.
- **Form controls** — the border of an input, select or textarea is `border-gray-500` (4.84:1 against white, 4.63:1 against the `gray-50` fill), because `fjord-pale` at 1.19:1 fails the 3:1 non-text contrast of 1.4.11. Never lighten it for looks.
- **Text size** — `body` carries `wrap-anywhere`, so a long word breaks instead of widening the page. At a 320px viewport with the root font at 200%, `document.scrollWidth === clientWidth` on every page; keep rows that mix a price, link or button `flex-wrap`.
- **Target size and focus** — every standalone control is at least 44px; only links inside a running sentence are exempt. Focus is always visible and never removed (`focus-visible:outline-2 focus-visible:outline-offset-2` in `primary`, white on dark); card links rely on the whole-card `focus-within:ring-2 focus-within:ring-primary`.
- **Motion and semantics** — under `prefers-reduced-motion: reduce` the carousel cross-fade, the loading spinners, smooth anchor scrolling (`motion-reduce:scroll-auto` on `html`) and the back-to-top scroll are all switched off. One `h1` per page, `main#main-content`, `aria-label` on icon-only controls, `aria-hidden` on decorative SVGs, `aria-current="page"` on the active nav link, a named `nav` for the in-page section nav, footer headings at `h2`/`h3`. Controls with visible text take their name from it (2.5.3).

**Text over a photo** sits on a scrim, not the photo. The gradient box is sized to the text (the panel plus 128px above it) and runs `from-fjord/90 via-fjord/65 to-transparent` by default — 90% at the foot, 65% in the middle, transparent at the top. The 90/65 compromise was weakened from the earlier flat-95% floor so the photo keeps more of the frame: the words sit low where the veil is strongest, and **the top of the panel is not AAA**. Where AAA behind the words is needed, use `from-fjord/95 via-fjord/95 via-65%`, which held 8.3:1 or better at every hero instance. Below `md` the scrim is hidden and the mobile panel uses a solid background. Do not stack a second scrim layer — one continuous gradient keeps the photo from showing an edge.

## Known irregularities

Found by measuring the rendered site. Each is a candidate for the next cleanup pass, not a sanctioned pattern.

- **Three sticky scroll offsets.** `scroll-mt-[90px]` (activity sections), `scroll-mt-[100px]` (logbook year), `prose-headings:scroll-mt-24` (96px).
- **Section-heading and grid rhythm.** Divider headings use `mb-5 md:mb-6` and headings without a divider use `mb-8 md:mb-10`; card grids use `gap-8 md:gap-10`. Every page `h1` is capped at the `max-w-3xl` reading column, and `section-heading` defaults to left so no heading floats off its content's left edge. Outside the card-grid and section-heading roles, left as they are: `gap-6` form rows in `booking.html`, `gap-12` in the footer, `gap-14` between the featured story's photo and its text.
- **Dead `justify-items-center`.** `home.html`, `activities/list.html`, `activities/single.html` and `capt-tor-recommended.html` pass it on grids whose children are `w-full`, so it never applies.
- **Heading levels are semantic.** Section, card and grouping headings use the theme's defaults for their level rather than changing the tag to obtain a font size.

## Change boundaries

- **Theme** — never edit `themes/`; change theme behavior through project overrides at the same path under `layouts/`, each with a Hugo comment. Deeper changes belong in the theme repository.
- **Tokens** — the brand tokens and the `--tw-prose-links` tone live only in `assets/css/custom.css`; re-measure the ratios here after any change. Font families and typography tokens stay in the shared theme; use its utilities and HTML defaults.
- **Tags** — `title`, `color`, and `aliases` in `content/tags/*/_index.md` are file-managed (the CMS tag collections do not expose them); keep every `color` at ≥ 7:1 with white, and check the chip, band, and heading after editing a tag page.
- **Empty overrides** — `layouts/partials/dns-prefetch.html` removes the theme's unconditional third-party preconnect so the page makes no unnecessary third-party contact, and `layouts/partials/seo/preload.html` does not re-introduce a raw LCP preload the page never displayed; both must stay empty.
- **Dormant FAQ** — `components/faq.html` is finished but no activity sets `faqItems`, so `#faq` never renders today; the missing piece is content. The FAQ questions that *are* visible live as markdown `h3` in the activity body, so they follow the prose overrides, not the component.
- **Logbook visibility** — the theme header always shows Logbook as a normal menu entry, including before the first story. Indexing remains publication-gated pending a separate decision: no `sitemap.xml` or `llms.txt` entry and the page itself is `noindex` until its first story is published. `layouts/partials/logbook-live.html` is the check used by the sitemap, home text output and SEO meta partial. Publishing the first story in the CMS enables those entries with no further edit. A story may link up to two `related_activities`; `activity/related-compact.html` renders them as a text-only list below the prose, never as promotional cards.
- **Sidecar** — `.impeccable/design.json` is the machine layer the live panel renders. Regenerate it in the same pass as this file; when it drifts, the panel shows values the site no longer uses (lightening button hovers, a shadow on cards, `20px` card padding).

## Verification

```bash
hugo server -D                      # local pages and draft content
npm run seo:check                   # production-style build, template diagnostics
npm test                            # unit tests for scripts/ (no browser)
npm run visual                      # full visual regression: build, all pages, avvik
npm run visual:audit                # re-print only the deviations from the last run
```

`npm run visual` is manual only, never in a hook or CI. It builds with `--baseURL http://127.0.0.1:1313/`, serves `public/` itself, and generates `backstop.pages.json` from `public/sitemap.xml`, so every new activity or inspiration is covered without editing a list. The generated file is the config; `backstop.json` is only the short legacy preview and must not be extended. Pages outside the sitemap (`/404.html`, `/request_confirmation/`, the admin) are listed explicitly in `scripts/backstop/scenarios.mjs` with their reason.

The run is meant to be read as a deviation list, not as a page-by-page log: it verifies that every scenario answers 200 with a non-empty body before any screenshot is taken, fails loudly if a click target is missing, and prints only the `✗` lines. A missing page therefore stops the run instead of being approved as a picture of the 404 page.

- **Browser pass** — verify by looking at the result: 320/390/768/1280px and 200% text zoom on `/`, `/activities/`, one activity, one inspiration, `/privacy/`, one tag page, and `/404.html`; one `h1` and no skipped level, hover and focus states, dialog open/close (Escape, backdrop, focus return), tag filter, carousel and fullscreen gallery, mobile menu, and `document.scrollWidth === clientWidth`. Text and controls must remain visible and reachable.
- **Contrast** — re-measure on any token, chip, or scrim change against the ratio table; measure computed styles and each text node's real background, not class names, sampling photo pixels where text sits on one.

## Booking and no-tracking contracts

**Booking** is a request, not an instant or paid confirmation: the Netlify form posts `name="booking"` with the activity and quality hidden fields, the visitor is confirmed by email within 24 hours, and payment happens on arrival (card only). The trigger is a link whose `href` is a `mailto:` request to Captain Tor, so with JavaScript off the visitor can still book. The dialog is a native `<dialog id="crud-modal">` opened through `data-modal-target` (the script cancels the link); it focuses `#modal-title`, locks body scroll, closes on Escape or backdrop click, and returns focus to the trigger. The form asks only for the details needed to answer the request, and holds no marketing consent.

**Site-owned gallery** — `components/images/carousel.html` and `utils/carousel-controls.html` belong to this site, together with their native-dialog and carousel behavior in `assets/js/activity-components.js`. The shared theme owns the header and its JavaScript, not this gallery. Keep native dialog focus, Escape/backdrop closing, scroll restoration, synchronized slides and booking-date validation intact when changing script loading.

**No tracking** is the contract: the site loads no analytics, advertising, or third-party provenance script, sets no analytics or advertising cookies, and stores no consent or visitor state in `localStorage`. The only third-party contact is Netlify's page delivery and form handling; the Inter font is self-hosted from `static/fonts/inter/` (two Latin variable files, SIL OFL licence alongside). Manual checks: no analytics or advertising request in the network panel; no site JavaScript sets a cookie or writes visitor state; JavaScript off → reading and booking are unaffected.
