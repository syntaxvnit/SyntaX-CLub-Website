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
for (const { slug, art, minutes } of posts) {
  assert(minutes > 0, slug);
  assert(existsSync("dist/print/" + art + ".webp"), art);
  assert(read("blogs/" + slug + "/index.html").includes('id="book"'), slug);
  assert(JSON.parse(read("reading/" + slug + ".json")).trim(), slug);
}
console.log("Verified", posts.length, "Journal posts");
