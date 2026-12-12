import test from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { execFileSync } from "node:child_process"

test("Theme index shows direct links and the footer offers SMS instead of a call", () => {
  const output = mkdtempSync(join(tmpdir(), "navigation-test-"))
  const page = path => readFileSync(join(output, path, "index.html"), "utf8")

  try {
    execFileSync("hugo", ["build", "--minify", "--destination", output], { stdio: "pipe" })
    const index = page("tags")
    const main = /<main\b[^>]*>(.*?)<\/main>/s
    const themes = index.match(main)[1]
    for (const slug of ["bike-and-hike", "business-and-pleasure", "family-and-friends"]) {
      assert.match(themes, new RegExp(`\\bhref=["']?/tags/${slug}/(?=["'\\s>])`))
    }
    assert.doesNotMatch(themes, /data-dropdown-toggle/)
    assert.match(page("tags/family-and-friends").match(main)[1], /data-dropdown-toggle/)

    const footer = index.match(/<footer\b[^>]*>(.*?)<\/footer>/s)[1]
    assert.match(footer, /\bhref=["']?sms:\+4790081939(?=["'\s>])/)
    assert.match(footer, /Send SMS to \+47 900 81 939/)
    assert.doesNotMatch(footer, /\bhref=["']?tel:/)
  } finally {
    rmSync(output, { recursive: true, force: true })
  }
})
