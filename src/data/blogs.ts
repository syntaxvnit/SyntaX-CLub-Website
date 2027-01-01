import type { MarkdownInstance } from "astro";

const files = import.meta.glob<MarkdownInstance<Record<string, unknown>>>(
  "../journal/*.md",
  { eager: true },
);
const covers = import.meta.glob("/public/print/*.webp", { query: "?url" });

function coverArt(file: unknown) {
  if (
    typeof file === "string" &&
    /^[\w-]+\.webp$/.test(file) &&
    "/public/print/" + file in covers
  )
    return file.slice(0, -5);
}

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
      cardCover,
      coverAlt,
      coverCredit,
      coverSource,
      coverLicense,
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
      art: coverArt(cover),
      cardArt: coverArt(cardCover),
      coverAlt: typeof coverAlt === "string" ? coverAlt : undefined,
      coverCredit: typeof coverCredit === "string" ? coverCredit : undefined,
      coverSource:
        typeof coverSource === "string" && coverSource.startsWith("https://")
          ? coverSource
          : undefined,
      coverLicense:
        typeof coverLicense === "string" && coverLicense.startsWith("https://")
          ? coverLicense
          : undefined,
    };
  })
  .sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
