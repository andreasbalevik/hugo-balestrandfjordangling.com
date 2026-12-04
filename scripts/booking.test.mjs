import test from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { execFileSync } from "node:child_process"

test("Booking only offers positive group sizes and computes guest limits from their values", () => {
  const output = mkdtempSync(join(tmpdir(), "booking-test-"))

  try {
    execFileSync("hugo", ["build", "--gc", "--minify", "--destination", output], { stdio: "pipe" })
    const hiking = readFileSync(join(output, "activities/premium-escape-limited-mountain-valley-hiking-with-captain-tor-1811/index.html"), "utf8")
    const rental = readFileSync(join(output, "activities/electra-townie-e-bike-rental-balestrand-sognefjord-tours-2112/index.html"), "utf8")
    const booking = readFileSync("layouts/partials/activity/booking.html", "utf8")
    const activity = readFileSync("layouts/activities/single.html", "utf8")

    assert.match(hiking, /Group size:<\/span>\s*1-4 guests/)
    assert.doesNotMatch(hiking, /<option value=0\b/)
    assert.match(hiking, /Private guided experience/)
    assert.match(hiking, /Send a request — it is not confirmed until Captain Tor replies by email within 24 hours\./)
    assert.match(hiking, /Card on arrival\.\s*<span class="font-semibold text-gray-900">Cancellation:<\/span> Email us at least 2 working days before\./)
    assert.match(rental, /Self-guided bike rental/)
    assert.doesNotMatch(rental, />What's Included<\/h3>/)
    assert.match(hiking, />What's Included<\/h3>/)
    assert.match(hiking, /Ready to request your preferred date\?/)
    assert.match(activity, /\$hasPracticalInfo := or \$hasPractical \$hasIncluded/)
    assert.equal((activity.match(/if \$hasPracticalInfo/g) || []).length, 2)
    assert.match(booking, /dateInput\.min = today\.toISOString\(\)\.slice\(0, 10\)/)
  } finally {
    rmSync(output, { recursive: true, force: true })
  }
})
