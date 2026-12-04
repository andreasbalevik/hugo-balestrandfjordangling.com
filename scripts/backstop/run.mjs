// Kjører BackstopJS for hånd: bygger, genererer konfigurasjon, serverer og
// rapporterer. Skriptet er limet som gjør at `npm run visual` er ett steg.
//
// Robusthet mot falske positive:
//   1. Et bygg uten sider, eller en sitemap uten treff, stopper kjøringen.
//   2. Hvert scenario verifiseres mot serveren før referansebilder tas, slik at
//      en 404 eller en tom side feiler tydelig i stedet for å bli «godkjent».
//   3. `--audit` skriver bare avvikene til stdout, slik at en rask kjøring kan
//      leses uten å åpne HTML-rapporten.

import { spawn } from "node:child_process"
import { readdir, readFileSync } from "node:fs"
import { readdir as readdirAsync } from "node:fs/promises"
import { join, resolve, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { build, startServer, waitForServer } from "./serve.mjs"
import { generateConfig } from "./generate.mjs"

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..")
const configPath = join(projectRoot, "backstop.pages.json")
const LOCAL_ORIGIN = "http://127.0.0.1:1313"

function run(command, args, options = {}) {
  return new Promise((resolveRun, rejectRun) => {
    const child = spawn(command, args, { cwd: projectRoot, stdio: "inherit", ...options })
    child.on("error", rejectRun)
    child.on("close", (code) => {
      if (code === 0) resolveRun()
      else rejectRun(new Error(`${command} ${args.join(" ")} avsluttet med kode ${code}`))
    })
  })
}

// Sjekker at hvert scenario faktisk finnes på serveren før vi bruker tid på
// skjermbilder. En side som er borte skal gi én tydelig feil, ikke et bilde av 404-siden.
async function verifyScenarios(entries) {
  const failures = []
  for (const entry of entries) {
    const url = `${LOCAL_ORIGIN}${entry.path}`
    const response = await fetch(url, { redirect: "manual" })
    if (response.status !== 200) {
      failures.push(`${entry.path} – HTTP ${response.status}`)
      continue
    }
    const body = await response.text()
    if (!/<body[^>]*>[\s\S]*\S[\s\S]*<\/body>/i.test(body)) {
      failures.push(`${entry.path} – tom <body>`)
    }
  }
  if (failures.length) {
    throw new Error(`Sider mangler eller er tomme:\n  ${failures.join("\n  ")}`)
  }
  return entries.length
}

async function readLatestRun() {
  const dir = join(projectRoot, "backstop_data", "bitmaps_test_pages")
  let runs = []
  try {
    runs = await readdirAsync(dir)
  } catch {
    runs = []
  }
  const latest = runs.filter((name) => /^\d{8}-\d{6}$/.test(name)).sort().at(-1)
  if (!latest) throw new Error(`Fant ingen testkjøring i ${dir}. Kjør "npm run visual" først.`)
  return join(dir, latest)
}

function safeLabel(label) {
  return label.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "")
}

// Kort label -> visningsnavn, lest fra den genererte konfigurasjonen på disk, slik
// at audit-listen viser «Activity – Turnavn» i stedet for filnavnet. Vi leser
// filen i stedet for å generere på nytt: audit skal beskrive kjøringen som faktisk
// ble gjort, ikke et nytt bygg.
function labelIndex() {
  const config = JSON.parse(readFileSync(configPath, "utf8"))
  const names = new Map()
  for (const scenario of config.scenarios) {
    names.set(safeLabel(scenario.label), scenario.label)
  }
  return { config, names }
}

// Backstop avslutter `test` med feilkode straks den finner avvik, og hopper da
// over rapportskrivingen. Avvikene ligger derfor i testmappen som
// `failed_diff_*.png` – én fil per avvik. Vi leser dem direkte, slik at
// avvikslisten alltid finnes uten HTML-rapporten.
async function auditReport() {
  const runDir = await readLatestRun()
  const files = await readdirAsync(runDir)
  const failed = files.filter((file) => file.startsWith("failed_diff_")).sort()
  const { config, names } = labelIndex()
  const configId = config.id

  const total = files.filter((file) => file.endsWith(".png") && !file.startsWith("failed_diff_")).length
  console.log(`\nBackstop (${runDir.replace(`${projectRoot}/`, "")})`)
  console.log(`${total} tester kjørt, ${failed.length} avvik`)

  if (!failed.length) {
    console.log("Ingen avvik.")
    return
  }

  // Bare avvikene listes. Alt som er OK er summert i linjen over.
  for (const file of failed) {
    // Filnavn: <configId>_<safeLabel>_<selectorIndex>_document_<viewportIndex>_<viewport>.png
    const match = file.match(/_\d+_document_\d+_([a-z0-9-]+)\.png$/i)
    const viewport = match ? match[1] : "ukjent viewport"
    const key = file
      .replace(/^failed_diff_/, "")
      .replace(new RegExp(`^${configId}_`), "")
      .replace(/_\d+_document_\d+_[a-z0-9-]+\.png$/i, "")
    console.log(`  ✗ ${names.get(key) || key.replace(/_/g, " ")} [${viewport}]`)
    console.log(`      ${join(runDir, file)}`)
  }
  process.exitCode = 1
}

async function main() {
  const auditOnly = process.argv.includes("--audit")
  if (auditOnly) {
    await auditReport()
    return
  }

  build()
  const { entries } = generateConfig()

  const groups = new Set(entries.map((entry) => entry.groupId))
  if (entries.length < 2 || groups.size < 2) {
    throw new Error(
      `Konfigurasjonen dekker bare ${entries.length} sider i ${groups.size} gruppe(r). ` +
        "Sitemap eller bygg er sannsynligvis ødelagt."
    )
  }

  const server = await startServer()
  console.log(`Serverer ${LOCAL_ORIGIN}`)
  try {
    await waitForServer()
    const verified = await verifyScenarios(entries)
    console.log(`Verifiserte ${verified} sider mot serveren.`)

    await run("npx", ["backstop", "reference", `--configPath=${configPath}`])

    let comparisonFailed = false
    try {
      await run("npx", ["backstop", "test", `--configPath=${configPath}`])
    } catch {
      // Avvik er et gyldig resultat som rapporteres av auditReport, ikke en krasj.
      comparisonFailed = true
    }

    // Skriv rapporten eksplisitt: Backstop gjør det ikke når testen feiler, og
    // da ville avvikene bare vært synlige i HTML-rapporten.
    try {
      await writeReport()
    } catch (error) {
      if (!comparisonFailed) throw error
      console.error(`Kunne ikke skrive rapport: ${error.message}`)
    }
  } finally {
    server.close()
  }

  await auditReport()
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
