import type { MarkdownInstance } from "astro";

const files = import.meta.glob<MarkdownInstance<Record<string, unknown>>>(
  "../journal/*.md",
  { eager: true },
);
const covers = import.meta.glob("/public/print/*.webp", { query: "?url" });
export const manuscripts = Object.fromEntries(
  Object.entries(files).map(([file, post]) => {
    const slug = file.split("/").pop()!.slice(0, -3);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
      throw Error("Invalid journal filename: " + file);
    return [slug, post];
  }),
);

export const journal = Object.entries(manuscripts)
  .map(([slug, post]) => {
    const {
      title,
      author,
      published,
      role = "SyntaX contributor",
      category = "Journal",
      tags = [],
      featured = false,
      summary,
      cover,
    } = post.frontmatter;
    const content = post.rawContent().trim();
    if (
      ![title, author, published, role, category].every(
        (x) => typeof x === "string" && x.trim(),
      ) ||
      !Array.isArray(tags) ||
      tags.some((x) => typeof x !== "string") ||
      !content ||
      typeof featured !== "boolean" ||
      (summary != null && typeof summary !== "string") ||
      !Number.isFinite(Date.parse(String(published)))
    )
      throw Error("Invalid journal metadata: " + slug);
    return {
      slug,
      title: String(title),
      author: String(author),
      role: String(role),
      published: String(published),
      category: String(category),
      tags: tags as string[],
      featured,
      minutes: Math.ceil(content.split(/\s+/).length / 220),
      summary: String(
        summary || content.replace(/[#*`]/g, "").slice(0, 150) + "…",
      ),
      art:
        typeof cover === "string" &&
        /^[\w-]+\.webp$/.test(cover) &&
        "/public/print/" + cover in covers
          ? cover.slice(0, -5)
          : "art1",
    };
  })
  .sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
