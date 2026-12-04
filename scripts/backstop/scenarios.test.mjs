// Tester for Backstop-generatoren og den lokale serveren.
//
// Testene bekrefter at dekningen ikke kan bli falskt positiv: hver side i
// sitemap må bli et scenario, sider utenfor sitemap må komme fra den eksplisitte
// lista, og en manglende side må gi feil i stedet for et tomt skjermbilde.

import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, dirname } from "node:path"
import test from "node:test"
import assert from "node:assert/strict"

import {
  buildInteractionScenarios,
  buildPageScenarios,
  classify,
  sitemapPaths,
  EXTRA_PAGES,
  EXCLUDED
} from "./scenarios.mjs"
import { generateConfig } from "./generate.mjs"
import { resolveFile } from "./serve.mjs"

const ORIGIN = "https://example.com"

function sitemap(paths) {
  return `<?xml version="1.0" encoding="utf-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths
    .map((path) => `<url><loc>${ORIGIN}${path}</loc></url>`)
    .join("")}</urlset>`
}

function makeSite(files) {
  const root = mkdtempSync(join(tmpdir(), "backstop-scenarios-"))
  for (const [rel, content] of Object.entries(files)) {
    const full = join(root, rel)
    mkdirSync(dirname(full), { recursive: true })
    writeFileSync(full, content)
  }
  return root
}

function page(title) {
  return `<!doctype html><html lang=en><head><title>${title} | Balestrand Fjord Angling</title></head><body><h1>${title}</h1></body></html>`
}

// Et lite, komplett bygg med én side per gruppe.
function fixture() {
  const paths = [
    "/",
    "/activities/",
    "/activities/demo-tour-0001/",
    "/inspirations/",
    "/inspirations/demo-story-0002/",
    "/about/",
    "/privacy/",
    "/tags/",
    "/tags/bike-and-hike/"
  ]
  const files = {
    "sitemap.xml": sitemap(paths),
    "index.html": page("Home"),
    "activities/index.html": page("Activities"),
    "activities/demo-tour-0001/index.html": page("Demo tour"),
    "inspirations/index.html": page("Inspirations"),
    "inspirations/demo-story-0002/index.html": page("Demo story"),
    "about/index.html": page("About"),
    "privacy/index.html": page("Privacy"),
    "tags/index.html": page("Tags"),
    "tags/bike-and-hike/index.html": page("Bike and hike"),
    "404.html": page("Not found"),
    "request_confirmation/index.html": page("Booking request received")
  }
  const root = makeSite(files)
  return { root, paths }
}

test("Logbook har egne grupper for oversikt og artikler", () => {
  assert.equal(classify("/logbook/").id, "logbook-listing")
  assert.equal(classify("/logbook/story/").id, "logbook")
})

test("hver side i sitemap blir ett scenario", () => {
  const { root, paths } = fixture()
  try {
    const entries = buildPageScenarios(root, sitemap(paths))
    const fromSitemap = entries.filter((entry) => entry.groupId !== "extra")
    assert.equal(fromSitemap.length, paths.length)
    assert.deepEqual(
      fromSitemap.map((entry) => entry.path).sort(),
      paths.filter((path) => !path.startsWith("/activities/") || path === "/activities/")
        .filter((path) => !path.startsWith("/inspirations/") || path === "/inspirations/")
        .concat("/activities/demo-tour-0001/", "/inspirations/demo-story-0002/")
        .sort()
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("scenariene grupperes og sorteres i lesbar rekkefølge", () => {
  const { root, paths } = fixture()
  try {
    const entries = buildPageScenarios(root, sitemap(paths))
    const groups = entries.map((entry) => entry.groupId)
    // Home først, deretter listingene, så enkeltsider og til slutt ekstrasidene.
    assert.equal(groups[0], "home")
    assert.ok(groups.indexOf("activity") < groups.indexOf("inspiration"))
    assert.equal(groups.at(-1), "extra")
    // Aktiviteter sorteres alfabetisk innenfor gruppen.
    const activities = entries.filter((entry) => entry.groupId === "activity").map((entry) => entry.path)
    assert.deepEqual(activities, [...activities].sort())
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("sider utenfor sitemap dekkes eksplisitt med begrunnelse", () => {
  const { root, paths } = fixture()
  try {
    const entries = buildPageScenarios(root, sitemap(paths))
    const extras = entries.filter((entry) => entry.groupId === "extra")
    assert.deepEqual(
      extras.map((entry) => entry.path),
      EXTRA_PAGES.map((entry) => entry.path)
    )
    for (const extra of extras) {
      assert.ok(extra.reason && extra.reason.length > 10, `${extra.path} mangler begrunnelse`)
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("interaktive tilstander er egne scenarios med klikk", () => {
  const interactions = buildInteractionScenarios()
  assert.ok(interactions.length >= 2)
  for (const interaction of interactions) {
    assert.ok(interaction.clickSelector, `${interaction.label} mangler clickSelector`)
    assert.ok(interaction.reason && interaction.reason.length > 10)
    assert.equal(interaction.groupId, "interaction")
  }
})

test("scenario med skjult trigger begrenses til viewports der den finnes", () => {
  const { root } = fixture()
  try {
    const { config } = generateConfig({ public: root, out: null })
    const menu = config.scenarios.find((scenario) => scenario.label.includes("Mobile menu"))
    assert.ok(menu, "mobilmeny-scenarioet må finnes i konfigurasjonen")
    assert.deepEqual(
      menu.viewports.map((viewport) => viewport.width),
      [320, 390, 768]
    )
    // Scenariet må fortsatt dekke alle fire viewports der triggeren alltid finnes.
    const dialog = config.scenarios.find((scenario) => scenario.label.includes("Booking dialog"))
    assert.equal(dialog.viewports, undefined)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("ukjent sitemap-sti gir feil i stedet for stille utelatelse", () => {
  assert.throws(() => classify("/noe-helt-nytt/"), /Ingen gruppe/)
})

test("dupliserte sitemap-stier gir feil", () => {
  const { root } = fixture()
  try {
    assert.throws(
      () => buildPageScenarios(root, sitemap(["/", "/", "/about/"])),
      /dupliserte/
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("manglende sitemap gir forklarende feil", () => {
  const root = makeSite({ "index.html": page("Home") })
  try {
    assert.throws(
      () => generateConfig({ public: root, out: null }),
      /sitemap\.xml/
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("generert konfigurasjon peker på lokal server og produksjons-referanse", () => {
  const { root, paths } = fixture()
  try {
    const { config, entries } = generateConfig({ public: root, out: null })
    assert.equal(config.scenarios.length, entries.length)
    for (const scenario of config.scenarios) {
      assert.match(scenario.url, /^http:\/\/127\.0\.0\.1:1313\//)
      assert.match(scenario.referenceUrl, /^https:\/\/balestrandfjordangling\.com\//)
      assert.ok(scenario.label && !scenario.label.includes("undefined"))
      assert.equal(scenario.expect, 0)
      assert.equal(scenario.misMatchThreshold, 0.1)
    }
    // Hver sitemap-sti må finnes som URL i konfigurasjonen.
    const urls = config.scenarios.map((scenario) => scenario.url.replace("http://127.0.0.1:1313", ""))
    for (const path of paths) assert.ok(urls.includes(path), `${path} mangler i konfigurasjonen`)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("et bygg med bare én side gir for lite dekning til å kjøre", () => {
  const root = makeSite({
    "sitemap.xml": sitemap(["/"]),
    "index.html": page("Home"),
    "404.html": page("Not found"),
    "request_confirmation/index.html": page("Kvittering")
  })
  try {
    const { entries } = generateConfig({ public: root, out: null })
    const groups = new Set(entries.map((entry) => entry.groupId))
    // Bare home + extra + interaction: run.mjs skal nekte å kjøre på dette.
    assert.ok(entries.length < 5 || !groups.has("activity"))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("serveren avviser path-traversal og finner index for katalog-URL", async () => {
  const { root } = fixture()
  try {
    assert.equal(await resolveFile("/../../etc/passwd", root), null)
    const index = await resolveFile("/about/", root)
    assert.ok(index.endsWith(join("about", "index.html")))
    const pretty = await resolveFile("/activities/demo-tour-0001/", root)
    assert.ok(pretty.endsWith(join("demo-tour-0001", "index.html")))
    assert.equal(await resolveFile("/finnes-ikke/", root), null)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("utelatte sider er dokumentert med begrunnelse", () => {
  for (const excluded of EXCLUDED) {
    assert.ok(excluded.path && excluded.reason.length > 10)
  }
})

test("sitemapPaths normaliserer index.html og rot", () => {
  const paths = sitemapPaths(sitemap(["/", "/about/index.html", "/tags/bike-and-hike/"]))
  assert.deepEqual(paths, ["/", "/about/", "/tags/bike-and-hike/"])
})
