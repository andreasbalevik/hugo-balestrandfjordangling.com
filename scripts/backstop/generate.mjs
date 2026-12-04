// Genererer `backstop.pages.json` fra det bygde nettstedet.
//
// Kjøres etter et Hugo-bygg:
//   node scripts/backstop/generate.mjs
//
// Konfigurasjonen inneholder ett scenario per side i sitemap, pluss eksplisitte
// sider og interaktive tilstander fra `scenarios.mjs`. Filen er generert og skal
// ikke redigeres manuelt.

import { writeFileSync, existsSync } from "node:fs"
import { join, dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import {
  buildInteractionScenarios,
  buildPageScenarios,
  readSitemap,
  EXCLUDED
} from "./scenarios.mjs"

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..")
const publicDir = join(projectRoot, "public")
const outFile = join(projectRoot, "backstop.pages.json")

// Én felles base for alle scenarios. Serveren i `serve.mjs` svarer på 127.0.0.1.
export const LOCAL_ORIGIN = "http://127.0.0.1:1313"
export const PRODUCTION_ORIGIN = "https://balestrandfjordangling.com"

const VIEWPORTS = [
  { label: "mobile-small", width: 320, height: 900 },
  { label: "mobile", width: 390, height: 844 },
  { label: "tablet", width: 768, height: 1024 },
  { label: "desktop", width: 1440, height: 900 }
]

function toUrl(origin, path) {
  return `${origin}${path}`
}

function scenarioFor(entry, index) {
  const scenario = {
    label: `${entry.groupTitle} – ${entry.title || entry.path}`,
    url: toUrl(LOCAL_ORIGIN, entry.path),
    referenceUrl: toUrl(PRODUCTION_ORIGIN, entry.path),
    readyEvent: "",
    readySelector: "body",
    delay: 400,
    hideSelectors: [],
    removeSelectors: [],
    hoverSelector: "",
    clickSelector: "",
    postInteractionWait: 0,
    selectors: ["document"],
    selectorExpansion: false,
    // `expect` teller forventede bilder per scenario+viewport. Med 0 slipper
    // Backstop sammenligningen av antall, og sammenligner bare bildene den fant.
    expect: 0,
    misMatchThreshold: 0.1,
    requireSameDimensions: true,
    // Backstop leser ukjente nøkler uten å klage, så vi kan beholde sporingen
    // til sitemap-gruppen i konfigurasjonen.
    _order: index,
    _group: entry.groupId,
    _path: entry.path
  }

  if (entry.reason) scenario._reason = entry.reason
  if (entry.maxViewportWidth) scenario._maxViewportWidth = entry.maxViewportWidth
  return scenario
}

// Bygger og skriver konfigurasjonen. `publicDir` kan overstyres i tester.
export function generateConfig({ public: publicOverride, out } = {}) {
  const dir = publicOverride || publicDir
  const target = out || outFile

  const pages = buildPageScenarios(dir, readSitemap(dir))
  const interactions = buildInteractionScenarios()

  const entries = [...pages, ...interactions]
  const scenarios = entries.map(scenarioFor)

  // Interaksjonsscenariene skal bare åpne dialog/meny, ikke endre selectors.
  for (const [index, entry] of entries.entries()) {
    const scenario = scenarios[index]
    if (!entry.clickSelector) continue
    scenario.clickSelector = entry.clickSelector
    if (entry.postInteractionWait) scenario.postInteractionWait = entry.postInteractionWait
    // Viewports som er utelatt for dette scenarioet listes eksplisitt, slik at
    // en skjult knapp (f.eks. mobilmenyen over 1024px) ikke blir et falskt avvik.
    if (entry.maxViewportWidth) {
      scenario.viewports = VIEWPORTS.filter((viewport) => viewport.width <= entry.maxViewportWidth)
    }
  }

  const config = {
    id: "balestrandfjordangling_pages",
    viewports: VIEWPORTS,
    onReadyScript: "puppet/onReady.js",
    scenarios,
    paths: {
      bitmaps_reference: "backstop_data/bitmaps_reference_pages",
      bitmaps_test: "backstop_data/bitmaps_test_pages",
      engine_scripts: "backstop_data/engine_scripts",
      html_report: "backstop_data/html_report_pages",
      ci_report: "backstop_data/ci_report_pages",
      json_report: "backstop_data/json_report_pages"
    },
    report: ["browser", "json"],
    engine: "puppeteer",
    engineOptions: {
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
      // Uten waitUntil bruker Puppeteer "load", som kan returnere før fonter og
      // bilder er ferdig rendret. Da varierer sidehøyden mellom kjøringer og
      // hvert skjermbilde blir et falskt avvik. networkidle0 venter til nettet
      // har vært stille i 500 ms.
      gotoParameters: { waitUntil: "networkidle0" }
    },
    asyncCaptureLimit: 4,
    asyncCompareLimit: 40,
    debug: false,
    debugWindow: false
  }

  if (target) {
    writeFileSync(target, `${JSON.stringify(config, null, 2)}\n`)
  }

  return { config, entries, pages, interactions, excluded: EXCLUDED, target }
}

// Minimum dekning for at en generert konfigurasjon skal være troverdig. Et
// halvbygd `public/` (for eksempel fra `hugo server` eller et avbrutt bygg) gir
// en sitemap med noen få sider; da skal generatoren nekte i stedet for å skrive
// en konfigurasjon som ser komplett ut og stille hopper over nesten hele nettstedet.
const MIN_SITEMAP_PAGES = 10

function main() {
  if (!existsSync(join(publicDir, "sitemap.xml"))) {
    console.error(`Fant ikke ${join(publicDir, "sitemap.xml")}. Kjør "hugo" først.`)
    process.exit(1)
  }

  const { pages, interactions, target, entries } = generateConfig()
  const sitemapPages = pages.filter((page) => page.groupId !== "extra").length

  if (sitemapPages < MIN_SITEMAP_PAGES) {
    console.error(
      `Sitemap inneholder bare ${sitemapPages} side(r). ` +
        `Forventet minst ${MIN_SITEMAP_PAGES}. Bygg nettstedet på nytt med "hugo" og prøv igjen.`
    )
    process.exit(1)
  }

  console.log(`Skrev ${target}`)
  console.log(`  Sider fra sitemap:      ${sitemapPages}`)
  console.log(`  Sider utenfor sitemap:  ${pages.length - sitemapPages}`)
  console.log(`  Interaktive tilstander: ${interactions.length}`)
  console.log(`  Viewports:              ${VIEWPORTS.length}`)
  console.log(`  Bilder til sammen:      ${entries.length * VIEWPORTS.length}`)
  for (const excluded of EXCLUDED) {
    console.log(`  Utelatt: ${excluded.path} – ${excluded.reason}`)
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main()
}
