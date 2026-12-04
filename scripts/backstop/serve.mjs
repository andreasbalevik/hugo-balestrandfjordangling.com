// Bygger nettstedet med produksjons-baseURL og serverer `public/` på 127.0.0.1.
//
// Hvorfor ikke `hugo server`: utviklingsserveren bruker en tilfeldig port og
// skriver den inn i canonical og sitemap. Da ville `backstop reference` sammenlignet
// produksjonsbilder med lokale bilder der canonical, sitemap-lenken og alle
// absolutte URL-er peker på feil vert – altså støy, ikke avvik.
//
//   node scripts/backstop/serve.mjs              # serverer til Ctrl-C
//   node scripts/backstop/serve.mjs --once       # bygger, verifiserer og avslutter

import { createServer } from "node:http"
import { spawnSync } from "node:child_process"
import { readFile, stat } from "node:fs/promises"
import { join, extname, normalize, resolve, dirname } from "node:path"
import { fileURLToPath } from "node:url"

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..")
const publicDir = join(projectRoot, "public")
const HOST = "127.0.0.1"
const PORT = Number(process.env.BFA_BACKSTOP_PORT || 1313)
const ORIGIN = `http://${HOST}:${PORT}`

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4"
}

export function build(baseURL = `${ORIGIN}/`) {
  const result = spawnSync(
    "hugo",
    ["--gc", "--minify", "--baseURL", baseURL, "--cleanDestinationDir"],
    { cwd: projectRoot, stdio: "inherit" }
  )
  if (result.status !== 0) {
    throw new Error(`Hugo-bygget feilet med exitkode ${result.status}`)
  }
}

// Eksportert for testene: stioppslag uten HTTP-laget.
export async function resolveFile(urlPath, rootDir = publicDir) {
  const decoded = decodeURIComponent(urlPath.split("?")[0])
  // Hindre path-traversal: normaliser og krev at stien holder seg under public/.
  const relative = normalize(decoded).replace(/^(\.\.[/\\])+/, "").replace(/^[/\\]+/, "")
  const absolute = join(rootDir, relative)
  if (!absolute.startsWith(rootDir)) return null

  const candidates = []
  if (decoded.endsWith("/")) {
    candidates.push(join(absolute, "index.html"))
  } else {
    candidates.push(absolute)
    candidates.push(`${absolute}.html`)
    candidates.push(join(absolute, "index.html"))
  }

  for (const candidate of candidates) {
    try {
      const info = await stat(candidate)
      if (info.isFile()) return candidate
    } catch {
      // prøv neste kandidat
    }
  }
  return null
}

async function handler(request, response) {
  const requestUrl = new URL(request.url, ORIGIN)
  const file = await resolveFile(requestUrl.pathname)

  if (!file) {
    const notFound = join(publicDir, "404.html")
    try {
      const body = await readFile(notFound)
      response.writeHead(404, { "content-type": "text/html; charset=utf-8" })
      response.end(body)
    } catch {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" })
      response.end("Not found")
    }
    return
  }

  const body = await readFile(file)
  const type = MIME_TYPES[extname(file).toLowerCase()] || "application/octet-stream"
  response.writeHead(200, {
    "content-type": type,
    "cache-control": "no-store",
    "content-length": body.length
  })
  response.end(body)
}

// Bekrefter at serveren faktisk svarer før vi slipper Backstop løs, slik at en
// feilkonfigurert server gir én tydelig feilmelding i stedet for 224 døde bilder.
export async function waitForServer(origin = ORIGIN, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs
  let lastError = null
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${origin}/`, { redirect: "manual" })
      if (response.ok || response.status === 404) return true
      lastError = new Error(`Uventet status ${response.status} fra ${origin}/`)
    } catch (error) {
      lastError = error
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 250))
  }
  throw new Error(`Serveren på ${origin} svarte ikke innen ${timeoutMs} ms: ${lastError?.message}`)
}

export function startServer() {
  return new Promise((resolveServer, rejectServer) => {
    const server = createServer((request, response) => {
      handler(request, response).catch(() => {
        response.writeHead(500, { "content-type": "text/plain; charset=utf-8" })
        response.end("Internal error")
      })
    })
    // Uten dette blir en opptatt port en rå stacktrace i stedet for en beskjed
    // som sier hva som faktisk er galt.
    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        rejectServer(
          new Error(
            `Port ${PORT} er opptatt. Stopp det som lytter der (for eksempel en hugo server) og prøv igjen.`
          )
        )
        return
      }
      rejectServer(error)
    })
    server.listen(PORT, HOST, () => resolveServer(server))
  })
}

async function main() {
  const once = process.argv.includes("--once")
  build()
  const server = await startServer()
  console.log(`Serverer ${publicDir} på ${ORIGIN}`)

  if (once) {
    try {
      await waitForServer()
      const response = await fetch(`${ORIGIN}/sitemap.xml`)
      if (!response.ok) throw new Error(`sitemap.xml svarte ${response.status}`)
      console.log("Serveren svarer på / og /sitemap.xml.")
    } finally {
      server.close()
    }
    return
  }

  const shutdown = () => {
    server.close(() => process.exit(0))
  }
  process.on("SIGINT", shutdown)
  process.on("SIGTERM", shutdown)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}
