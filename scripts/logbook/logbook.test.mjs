import test from "node:test"
import assert from "node:assert/strict"
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { execFileSync } from "node:child_process"

test("Logbook viser tom tilstand og publiserer artikler med forfatter og dato", () => {
  const root = mkdtempSync(join(tmpdir(), "logbook-test-"))
  const content = join(root, "content")
  const output = join(root, "public")
  const build = () => execFileSync("hugo", ["--contentDir", content, "--destination", output, "--minify"], { stdio: "pipe" })

  try {
    cpSync("content", content, { recursive: true })
    rmSync(join(content, "logbook"), { recursive: true, force: true })
    mkdirSync(join(content, "logbook"))
    const logbookIndex = join(content, "logbook/_index.md")
    cpSync("content/logbook/_index.md", logbookIndex)
    writeFileSync(logbookIndex, readFileSync(logbookIndex, "utf8")
      .replace("  title: Written by Captain Tor", "  title: Custom captain note")
      .replace("  text: Captain Tor is a fourth-generation local from the Sognefjord, an NCE Fjord Guide and STCW instructor, with more than 25 years at the nature school. His experiences have received the Varde Experience Quality award.", "  text: Custom note text.")
      .replace("  link_label: More about Captain Tor", "  link_label: Meet Captain Tor"))
    build()
    assert.match(readFileSync(join(output, "logbook/index.html"), "utf8"), /No stories written down yet/)

    const story = join(content, "logbook/test-story")
    mkdirSync(story)
    cpSync("assets/images/thumbnail_img_0243.jpg", join(story, "photo.jpg"))
    writeFileSync(join(story, "index.md"), `---
title: Test story
date: 2024-04-01T12:00:00Z
description: Test description
article: true
cms: true
images:
  - src: photo.jpg
    alt: Captain Tor and his boat
related_activities:
  - regular-bike-rental-the-authentic-balestrand-experience-5230/index
---

A story with a [tour](/activities/).
`)
    const globalStory = join(content, "logbook/global-story")
    mkdirSync(globalStory)
    writeFileSync(join(globalStory, "index.md"), `---
title: Global image story
date: 2024-04-01T12:00:00Z
description: Test description
article: true
images:
  - src: images/thumbnail_img_0243.jpg
    alt: Captain Tor and his boat
---

Another story.
`)
    const olderStory = join(content, "logbook/older-story")
    mkdirSync(olderStory)
    writeFileSync(join(olderStory, "index.md"), `---
title: Older story
date: 2023-05-01T12:00:00Z
description: Test description
cms: true
images:
  - src: images/thumbnail_img_0243.jpg
    alt: Captain Tor and his boat
---

An older story.
`)
    build()

    const listing = readFileSync(join(output, "logbook/index.html"), "utf8")
    const article = readFileSync(join(output, "logbook/test-story/index.html"), "utf8")
    const llms = readFileSync(join(output, "llms.txt"), "utf8")
    assert.match(listing, /Test story/)
    assert.match(listing, /Test description/)
    assert.match(listing, /id=logbook-intro\b/)
    assert.match(listing, /id=logbook-entries\b/)
    assert.match(listing, /<time datetime=2024-04-01>1 April 2024<\/time>/)
    assert.match(listing, /id=year-2024/)
    assert.match(listing, /id=year-2023/)
    assert.match(listing, /href=#year-2023/)
    assert.ok(listing.indexOf("year-2024") < listing.indexOf("id=year-2023"), "newest year comes first")
    assert.match(article, /id=logbook-story\b/)
    assert.match(article, /id=logbook-activity-links\b/)
    assert.match(article, /Custom captain note/)
    assert.match(article, /Custom note text\./)
    assert.match(article, />Meet Captain Tor<\/a>/)
    assert.match(article, /Published <time datetime=2024-04-01>/)
    assert.match(article, /"@type":"Article"/)
    assert.match(article, /alt="Captain Tor and his boat"/)
    assert.match(article, /property="og:image" content="[^"]*logbook\/test-story\/photo_hu_/)
    const articleSchema = JSON.parse(article.match(/<script type=application\/ld\+json>(.*?)<\/script>/s)[1])
    assert.match(articleSchema.image, /logbook\/test-story\/photo_hu_/)
    assert.match(listing, /logbook\/test-story\/photo_hu_/)
    assert.match(readFileSync(join(output, "logbook/global-story/index.html"), "utf8"), /thumbnail_img_0243_hu_/)
    assert.match(article, /href=\/activities\//)
    assert.match(article, /Related activities/)
    assert.ok(article.indexOf("Custom captain note") < article.indexOf("Related activities"))
    assert.ok(article.indexOf("Related activities") < article.indexOf("Explore all activities"))
    assert.match(article, /href=\/activities\/regular-bike-rental-the-authentic-balestrand-experience-5230\//)
    assert.match(llms, /\[Logbook\]/)
    execFileSync("node", ["scripts/seo-check.mjs", output], { stdio: "pipe" })
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
