// Bygger scenario-listen for den visuelle regresjonstesten (BackstopJS).
//
// Kilden til sannhet er `public/sitemap.xml`, pluss en liten eksplisitt liste
// over sider som bevisst ikke står i sitemap (404, kvitteringssiden og de
// interaktive tilstandene). Nye aktiviteter og artikler fanges automatisk
// neste gang konfigurasjonen genereres.
//
// Modulen er ren: den leser filer og returnerer data. Skriving skjer i
// `generate.mjs`, slik at logikken kan testes uten filsystem-bivirkninger.

import { readFileSync, existsSync } from "node:fs"
import { join } from "node:path"

// Sider i sitemap deles i grupper slik at Backstop-rapporten kan leses gruppevis
// i stedet for som én liste på 56 oppføringer.
const GROUPS = [
  { id: "home", match: (path) => path === "/", title: "Home" },
  { id: "activities-listing", match: (path) => path === "/activities/", title: "Activities listing" },
  { id: "inspirations-listing", match: (path) => path === "/inspirations/", title: "Inspirations listing" },
  { id: "logbook-listing", match: (path) => path === "/logbook/", title: "Logbook listing" },
  { id: "about", match: (path) => path === "/about/", title: "About" },
  { id: "privacy", match: (path) => path === "/privacy/", title: "Privacy" },
  { id: "tags", match: (path) => path === "/tags/", title: "Tags" },
  { id: "tag", match: (path) => path.startsWith("/tags/"), title: "Tag" },
  { id: "activity", match: (path) => path.startsWith("/activities/"), title: "Activity" },
  { id: "inspiration", match: (path) => path.startsWith("/inspirations/"), title: "Inspiration" },
  { id: "logbook", match: (path) => path.startsWith("/logbook/"), title: "Logbook story" }
]

// Sider og tilstander som ikke kan hentes fra sitemap. Hver oppføring har en
// `reason` slik at dekningen kan etterprøves og begrunnes.
export const EXTRA_PAGES = [
  {
    path: "/404.html",
    title: "Not found",
    reason: "Hugo legger aldri 404.html i sitemap, men Netlify serverer den."
  },
  {
    path: "/request_confirmation/",
    title: "Booking request received",
    reason: "Kvitteringsside, satt til noindex i frontmatter og derfor utelatt fra sitemap."
  }
]

// Interaktive tilstander som ikke finnes som egen URL. Disse krever et klikk
// eller et anker, og fanger feil som først vises etter interaksjon.
export const INTERACTIONS = [
  {
    label: "Booking dialog",
    path: "/activities/balestrand-classic-tour-fjord-angling-or-scenic-boat-experience-1720/",
    clickSelector: "[data-modal-target]",
    postInteractionWait: 600,
    reason: "Booking-skjemaet rendres først når dialogen åpnes."
  },
  {
    label: "Mobile menu open",
    path: "/",
    // Knappen er `lg:hidden` og finnes bare under 1024px, så desktop må hoppes over.
    maxViewportWidth: 1023,
    clickSelector: "[data-collapse-toggle]",
    postInteractionWait: 400,
    reason: "Mobilmenyen er skjult over 1024px og finnes bare som interaktiv tilstand."
  }
]

// Sider som bevisst holdes utenfor, med begrunnelse. Brukes av dekningstesten
// til å skille «glemt» fra «valgt bort».
export const EXCLUDED = [
  { path: "/admin/", reason: "Decap CMS-admin, noindex og ikke en del av det offentlige nettstedet." }
]

export function sitemapPaths(xml) {
  const matches = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
  return matches.map((match) => {
    const url = new URL(match[1].trim())
    if (url.pathname.endsWith("/index.html")) return url.pathname.replace(/index\.html$/, "")
    return url.pathname || "/"
  })
}

export function classify(path) {
  const group = GROUPS.find((candidate) => candidate.match(path))
  if (!group) throw new Error(`Ingen gruppe for sitemap-sti: ${path}`)
  return group
}

function titleFromHtml(html) {
  const match = html.match(/<title[^>]*>([^<]*)<\/title>/i)
  if (!match) return null
  // Titler er "Sidetittel | Balestrand Fjord Angling"; stedsnavnet er støy i rapporten.
  const title = match[1].split("|")[0].trim()
  return decodeEntities(title) || null
}

// Titler kan inneholde HTML-entiteter (&amp;, &#8211;). Backstop viser dem rått i
// rapporten, så vi dekoder dem til lesbar tekst.
function decodeEntities(text) {
  return text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
}

function readTitle(publicDir, path) {
  const file = path.endsWith(".html")
    ? join(publicDir, path)
    : join(publicDir, path.replace(/^\//, ""), "index.html")
  if (!existsSync(file)) return null
  return titleFromHtml(readFileSync(file, "utf8"))
}

// Grupperte, sorterte scenario-oppføringer: først sitemap-sidene i gruppeorden,
// deretter de eksplisitte ekstrasidene, deretter interaksjonene.
export function buildPageScenarios(publicDir, sitemapXml) {
  const paths = sitemapPaths(sitemapXml)
  if (new Set(paths).size !== paths.length) {
    throw new Error("Sitemap inneholder dupliserte stier")
  }

  const groupOrder = GROUPS.map((group) => group.id)
  const representativePaths = new Map()
  for (const groupId of ["activity", "inspiration"]) {
    representativePaths.set(
      groupId,
      paths.filter((path) => classify(path).id === groupId).sort((a, b) => a.localeCompare(b, "en"))[0]
    )
  }
  const entries = paths.map((path) => {
    const group = classify(path)
    return { path, groupId: group.id, groupTitle: group.title, title: readTitle(publicDir, path) }
  }).filter((entry) =>
    (entry.groupId !== "activity" && entry.groupId !== "inspiration") ||
    entry.path === representativePaths.get(entry.groupId)
  )

  entries.sort((a, b) => {
    const byGroup = groupOrder.indexOf(a.groupId) - groupOrder.indexOf(b.groupId)
    if (byGroup !== 0) return byGroup
    return a.path.localeCompare(b.path, "en")
  })

  const extras = EXTRA_PAGES.map((extra) => ({
    path: extra.path,
    groupId: "extra",
    groupTitle: "Outside sitemap",
    title: extra.title,
    reason: extra.reason
  }))

  return [...entries, ...extras]
}

export function buildInteractionScenarios() {
  return INTERACTIONS.map((interaction) => ({
    ...interaction,
    groupId: "interaction",
    groupTitle: "Interactive states",
    title: interaction.label
  }))
}

export function readSitemap(publicDir) {
  const file = join(publicDir, "sitemap.xml")
  if (!existsSync(file)) {
    throw new Error(`Fant ikke ${file}. Kjør et Hugo-bygg før du genererer Backstop-konfigurasjonen.`)
  }
  return readFileSync(file, "utf8")
}
