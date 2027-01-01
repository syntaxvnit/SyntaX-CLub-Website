// Run after astro build to catch missing routes, covers and article bodies.
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
const read = (file) => readFileSync("dist/" + file, "utf8");
assert(!existsSync("dist/journal-search.json"));
const posts = JSON.parse(
  read("blogs/index.html").match(
    /<script[^>]*id="journal"[^>]*>(.*?)<\/script>/s,
  )[1],
);
assert.equal(
  posts.length,
  readdirSync("src/journal").filter((f) => f.endsWith(".md")).length,
);
for (const { slug, art, cardArt, minutes } of posts) {
  assert(minutes > 0, slug);
  const article = read("blogs/" + slug + "/index.html");
  if (art) {
    const image = "/print/" + art + ".webp";
    assert(existsSync("dist" + image), art);
    const cover = article.match(/<figure class="journalCover"[^>]*>(.*?)<\/figure>/s);
    assert(cover?.[1].includes('src="' + image + '"'), slug);
    assert(cover.index < article.indexOf('class="articleBody"'), slug);
  }
  if (cardArt) {
    const image = "/print/" + cardArt + ".webp";
    assert(existsSync("dist" + image), cardArt);
    assert(!article.includes('src="' + image + '"'), slug);
  }
  const body = JSON.parse(read("reading/" + slug + ".json")).trim();
  assert(body && article.includes(body), slug);
  assert(article.includes('class="journalArticle"') && !article.includes("data-save"), slug);
}
console.log("Verified", posts.length, "Journal posts");
