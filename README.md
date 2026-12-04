# Balestrand Fjord Angling

## Prerequisites

- Git
- Node.js with npm
- Hugo extended 0.160.1 (matches `HUGO_VERSION` in `netlify.toml`)

## Setup

Run the setup script from the repository root:

```sh
./get-started.sh
```

It initializes the theme submodule (`git submodule update --init --recursive`)
and installs the dependencies with `npm install` from the root. The theme has no
separate install step.

## Local development

```sh
hugo server --disableFastRender -D
```

Open <http://localhost:1313/>. The `-D` flag includes drafts.

## Impeccable Live (local only)

With Hugo running, start `/skill:impeccable live` in Pi and include the local
page or template. Open the page at <http://localhost:1313/> and use Pick on the
block you want to change. The shared Hugo base template loads Live only in
development, so generated `public/` pages do not need to be added to the
injection config. Exit Live before committing changes.

- **New content:** New Logbook stories, activities and inspirations inherit their
  templates. Editors do not need to add IDs or configure Live in Decap.
- **New layouts:** When a page block is hard to select by its rendered text,
  add a descriptive, unique HTML ID to its existing wrapper in the Hugo template.
  Reuse existing IDs and avoid fixed IDs inside repeated cards or loops. The
  Logbook overview has `#logbook-intro` and `#logbook-entries`; its story pages
  have `#logbook-story` and `#logbook-activity-links`.
- **If automatic matching fails:** Use the picked ID and the actual Hugo file
  (`live-wrap --element-id … --file …`). If that still cannot map the block,
  use Live's manual Hugo fallback: preview against local rendered HTML and
  apply only the accepted change to `layouts/` or `assets/`. Keep Hugo loops,
  partials and CMS fields; never treat `public/` as source.
- **Variant count:** Set the count in the toolbar before pressing Go. For five
  variants, ask Pi to use `live-generate --count 5`; typing “five” in the prompt
  does not change the toolbar count.

## Technical SEO check

Build the production output, then run the SEO check against it:

```sh
hugo --gc --minify
npm run seo:check
```

The check reads `public/` only and never writes to the source or output. See
[SEO.md](SEO.md) for what it covers, Google Search Console follow-up, and how to
point it at another output directory.

The same check verifies the files written for AI agents: `/llms.txt` must cover
every page in the sitemap, must not link to pages that do not exist, and must
not name products that have no page of their own. It also verifies that the page
count in `/index.json` and `/index.txt` matches the sitemap. Activity names,
durations and prices in `llms.txt` are generated from the activity front matter,
so the file follows the content instead of drifting from it.

This check is advisory. It is not part of the Netlify build command, so an editor
publishing from Decap CMS can never be blocked by it. Run it before merging
changes to templates or content.

`llms.txt` has no hand-written copy to keep in sync. It is generated from the
activity and inspiration pages, and editors do not edit it in Decap CMS.

## Visual regression (manual)

One command builds the site with a production base URL, serves `public/`, and
compares every page against the live site:

```sh
npm run visual          # build, generate scenarios, reference, test, print deviations
npm run visual:audit    # re-print only the deviations from the last run
npm run visual:open     # open the full HTML report in a browser
npm test                # unit tests for the scripts (no browser)
```

The scenario list is generated from `public/sitemap.xml`, so a new activity or
inspiration is covered automatically. Pages that are not in the sitemap
(`/404.html`, `/request_confirmation/`, the Decap admin) and interactive states
(booking dialog, mobile menu) are listed explicitly in
`scripts/backstop/scenarios.mjs`; `/admin/` is deliberately excluded.

The output is a deviation list, not a page-by-page log. The run verifies that
every scenario answers 200 with a real body and that every click target exists
before any screenshot is taken, so a missing page or a broken selector fails
loudly instead of being approved as a valid reference. Review only the `✗` lines.

After an intentional change, accept the new look with
`npx backstop approve --configPath=backstop.pages.json`, then re-run
`npm run visual` to confirm the list is empty.
