import test from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { execFileSync } from "node:child_process"

test("Booking shows available guest options and only offers positive group sizes", () => {
  const output = mkdtempSync(join(tmpdir(), "booking-test-"))

  try {
    execFileSync("hugo", ["build", "--gc", "--minify", "--destination", output], { stdio: "pipe" })
    const hiking = readFileSync(join(output, "activities/premium-escape-limited-mountain-valley-hiking-with-captain-tor-1811/index.html"), "utf8")
    const rental = readFileSync(join(output, "activities/electra-townie-e-bike-rental-balestrand-sognefjord-tours-2112/index.html"), "utf8")
    const singleOption = readFileSync(join(output, "activities/regular-bike-rental-the-authentic-balestrand-experience-5230/index.html"), "utf8")
    const booking = readFileSync("layouts/partials/activity/booking.html", "utf8")
    const activity = readFileSync("layouts/activities/single.html", "utf8")
    const bookingScript = readFileSync("assets/js/activity-components.js", "utf8")

    assert.match(hiking, /Booking options:<\/span>\s*1–4 guests/)
    assert.match(singleOption, /Booking options:<\/span>\s*1 guest/)
    assert.doesNotMatch(hiking, /<option value=0\b/)
    assert.match(hiking, /Private guided experience/)
    assert.match(hiking, /Send a request — Captain Tor replies and confirms your booking by email within 24 hours\./)
    assert.match(hiking, /Card on arrival\.\s*<span class="font-semibold text-gray-900">Cancellation:<\/span> Email us at least 2 working days before\./)
    assert.match(rental, /Self-guided bike rental/)
    assert.doesNotMatch(rental, />What's Included<\/h3>/)
    assert.match(hiking, />What's Included<\/h3>/)
    assert.match(hiking, /Ready to request your preferred date\?/)
    assert.match(activity, /\$hasPracticalInfo := or \$hasPractical \$hasIncluded/)
    assert.equal((activity.match(/if \$hasPracticalInfo/g) || []).length, 2)
    assert.match(booking, /min="{{ now\.Format "2006-01-02" }}"/)
    assert.match(bookingScript, /dateInput\.min = localToday/)
  } finally {
    rmSync(output, { recursive: true, force: true })
  }
})
