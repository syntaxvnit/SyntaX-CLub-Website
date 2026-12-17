import { pages, type Page } from "../data/issue";
import { escape, saved, stored } from "./library";

type Post = NonNullable<Page["post"]>;
const notes = document.querySelector<HTMLDialogElement>("#notes")!;
const article = notes.querySelector("article")!;
const posts = pages["/blogs"].entries!;
const authorLink = (post: Post) =>
  `<button data-author="${post.slug}">${escape(post.author)} ↗</button>`;
const saveLabel = (path: string) => (saved(path) ? "Saved ✓" : "Bookmark");
export function postTools(post: Post) {
  const path = "/blogs/" + post.slug;
  return `<div class="actions">${authorLink(post)}
    <button data-save="${post.slug}" aria-pressed="${saved(path)}">${saveLabel(path)}</button></div>`;
}
export function connections(p: Page) {
  if (p.event) {
    const event = p.event;
    if (!event.startsAt) return "";
    const start = new Date(event.startsAt);
    if (isNaN(+start)) return "";
    const iso = (d: Date) =>
      d
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "");
    const when = (d: Date) =>
      event.startsAt!.length === 10
        ? ";VALUE=DATE:" + iso(d).slice(0, 8)
        : ":" + iso(d);
    const end = event.endsAt ? new Date(event.endsAt) : undefined;
    const data = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//SyntaX VNIT//Events//EN",
      "BEGIN:VEVENT",
      "UID:" + event.slug + "@syntaxvnit",
      "DTSTAMP:" + iso(new Date()),
      "DTSTART" + when(start),
      ...(end && end > start ? ["DTEND" + when(end)] : []),
      "SUMMARY:" + event.title.replace(/([,;\\])/g, "\\$1"),
      "LOCATION:" + event.venue.replace(/([,;\\])/g, "\\$1"),
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n");
    return `<a class="calendar" download="${event.slug}.ics" href="data:text/calendar;charset=utf-8,${encodeURIComponent(data)}">Add to calendar ↗</a>`;
  }
  if (p.section === "/achievements") {
    const name = p.facets!.Recipient[0];
    const alum = pages["/alumni"].entries!.find((a) => name.includes(a.title));
    return alum ? `<a href="${alum.path}">${escape(alum.title)} ↗</a>` : "";
  }
  if (p.section === "/alumni") {
    const awards = pages["/achievements"].entries!.filter((e) =>
      pages[e.path].facets!.Recipient[0].includes(p.title),
    );
    const stories = posts.filter(e => pages[e.path].post!.author === p.title);
    return [...awards, ...stories].map(e => `<a href="${e.path}">${escape(e.title)} ↗</a>`).join("");
  }
  return "";
}
let request: AbortController | undefined;
function reset() {
  request?.abort();
  article.onscroll = null;
  notes.querySelector("progress")?.remove();
}
notes.addEventListener("close", reset);
function openPanel(html: string) {
  reset();
  article.innerHTML = html;
  if (!notes.open) notes.showModal();
  article.scrollTop = 0;
}
export async function readPost(path: string) {
  const post = pages[path].post!;
  openPanel(`<div class="authorLine">${escape(post.category)} · ${escape(post.published)} · ${post.minutes} min read</div>
    <h2>${escape(post.title)}</h2>${postTools(post)}<main>Loading article…</main>`);
  const body = article.querySelector("main")!;
  request = new AbortController();
  try {
    const response = await fetch("/reading/" + post.slug + ".json", {
      signal: request.signal,
    });
    if (!response.ok) throw Error("Article unavailable");
    // Only locally authored Markdown compiled by Astro is rendered as HTML.
    body.innerHTML = await response.json();
  } catch {
    body.textContent = "Couldn’t load the article. Close it and try again.";
    body.style.whiteSpace = "pre-wrap";
  }
  if (!body.isConnected || !notes.open) return;
  for (const pre of body.querySelectorAll("pre")) {
    const copy = document.createElement("button");
    copy.className = "copyCode";
    copy.textContent = "Copy code";
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent || "");
        copy.textContent = "Copied ✓";
      } catch {
        copy.textContent = "Select code to copy";
      }
    };
    pre.before(copy);
  }
  const score = (p: Post) =>
    Number(p.category === post.category) +
    Number(p.author === post.author) +
    p.tags.filter((t) => post.tags.includes(t)).length;
  const related = posts
    .filter((e) => e.path !== path)
    .sort((a, b) => score(pages[b.path].post!) - score(pages[a.path].post!))
    .slice(0, 3);
  body.insertAdjacentHTML(
    "afterend",
    `<div class="readingLinks">${post.tags.map(t => "#" + escape(t)).join(" ")}
    ${related.length ? "<h3>Read next</h3>" : ""}${related.map((e) => `<a href="${e.path}">${escape(e.title)} ↗</a>`).join("<br>")}</div>`,
  );
  const progress = document.createElement("progress");
  progress.setAttribute("aria-label", "Reading progress");
  notes.prepend(progress);
  const key = "reading:" + post.slug;
  const distance = () => article.scrollHeight - article.clientHeight;
  const previous = Number(stored(key));
  article.scrollTop = previous >= 0.999 ? 0 : distance() * previous;
  article.onscroll = () => {
    progress.value = distance() ? article.scrollTop / distance() : 1;
    stored(key, String(progress.value));
  };
  progress.value = distance() ? article.scrollTop / distance() : 1;
}
document.addEventListener("click", (e) => {
  const button = (e.target as Element).closest("button");
  if (!button) return;
  if (button.dataset.save) {
    const path = "/blogs/" + button.dataset.save;
    stored("save:" + path, saved(path) ? "no" : "yes");
    document
      .querySelectorAll<HTMLButtonElement>(
        '[data-save="' + button.dataset.save + '"]',
      )
      .forEach((b) => {
        b.textContent = saveLabel(path);
        b.setAttribute("aria-pressed", String(saved(path)));
      });
  }
  if (button.dataset.author) {
    const post = pages["/blogs/" + button.dataset.author].post!;
    openPanel(`<small class="authorLine">Contributor</small><h2>${escape(post.author)}</h2><p>${escape(post.role)}</p>
      <div class="readingLinks"><h3>Published in the Journal</h3>${posts
        .filter((e) => pages[e.path].post!.author === post.author)
        .map((e) => `<a href="${e.path}">${escape(e.title)} ↗</a>`)
        .join("<br>")}</div>`);
  }
});
