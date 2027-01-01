import { artUrl, pages, type Page, type Entry } from "../data/issue";
import { reveal } from "./lettering";
import "../styles/library.css";

export const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const collections = ["/blogs", "/events", "/alumni"];
const last = new Map<string, string>();
export const lastView = (path: string) => last.get(path) || "";
const positions = new Map<string, number>();
const stamp = (p: Page) => {
  if (p.event) {
    const ms = Date.parse(p.event.startsAt || "") - Date.now();
    return (
      (p.event.featured && p.event.status !== "completed" ? "Flagship · Upcoming" : p.stamp) +
      (ms > 0 && p.event.status !== "completed"
        ? " · " + Math.ceil(ms / 86400000) + "d to go"
        : "")
    );
  }
  if (p.post) {
    const age = Date.now() - p.date!;
    return age >= 0 && age < 14 * 86400000
      ? "New"
      : p.post.featured
        ? "Editor’s pick"
        : p.post.category;
  }
  return "Class of " + p.profile!.year;
};

function card(e: Entry, archive: boolean) {
  const p = pages[e.path];
  const byline = p.post
    ? e.meta + " · " + p.post.published
    : p.event
      ? p.event.date
      : p.meta!;
  const image = e.art ? artUrl(e.art) : "";
  const imageAlt = e.art === p.art ? p.artAlt ?? "" : "";
  const posterSources = e.art === "events/synhack-2027"
    ? ` srcset="/print/${e.art}-card.webp 768w, ${image} 1536w" sizes="${archive ? "140px" : "(max-height: 509px) 50vw, 35vw"}"`
    : "";
  return `<a class="story${image ? "" : " textStory"}" href="${p.redirect ?? e.path}" title="${escape(e.title)}">
    ${image ? `<div class="picture"><img ${archive ? 'loading="lazy"' : ""} draggable="false" src="${escape(image)}"${posterSources} alt="${escape(imageAlt)}"></div>` : ""}
    <div class="legend"><small class="${stamp(p) === "New" ? "fresh" : ""}">${escape(stamp(p))}</small>
    <h2>${escape(e.title)}</h2><p>${escape(byline)}</p>
    ${!archive && (!image || !p.post) && p.summary && !p.profile ? `<div class="deck">${escape(p.summary)}</div>` : ""}</div></a>`;
}

export function library(p: Page, extra: string) {
  const section = p.section;
  return `<section class="library" data-section="${section}">
    <div class="mast"><div>${section === "/alumni" ? "<small>Where are they now?</small>" : ""}<h1>${p.title}</h1></div>${extra}
      <button class="mode" type="button"></button></div>
    <div class="shelf"></div>
    <div class="pagination"><div class="track"></div>
    <button aria-label="Previous spread">←</button><b aria-live="polite"></b><button aria-label="Next spread">→</button></div></section>`;
}

export function bindLibrary(sheet: HTMLElement, params: URLSearchParams) {
  const root = sheet.querySelector<HTMLElement>(".library");
  if (!root) return;
  const section = root.dataset.section!;
  const all = pages[section].entries!;
  const shelf = root.querySelector<HTMLElement>(".shelf")!;
  const mode = root.querySelector("button.mode")!;
  const pagination = root.querySelector<HTMLElement>(".pagination")!;
  const [prev, next] = pagination.querySelectorAll("button");
  let archive = params.get("view") === "archive";
  let page = Math.max(
    0,
    Number.parseInt(params.get("page") || "1", 10) - 1 || 0,
  );
  let url = "";
  function draw(direction = 0, first = false) {
    const state = new URLSearchParams();
    const list = all.slice();
    function rank(e: Entry) {
      const p = pages[e.path];
      const date = p.date || 0;
      if (p.event && ["open", "upcoming"].includes(p.event.status))
        return p.event.featured ? -Infinity : date - 1e14;
      return (!archive && p.post?.featured ? -1e14 : 0) - date;
    }
    list.sort((a, b) => rank(a) - rank(b));
    const size = archive
      ? 25
      : innerHeight < 510 || (innerWidth < 760 && innerHeight < 640)
        ? 2
        : innerWidth < 760
          ? 3
          : section !== "/alumni"
            ? 6
            : 5;
    const total = Math.max(1, Math.ceil(list.length / size));
    page = Math.min(total - 1, Math.max(0, page + direction));
    if (archive) state.set("view", "archive");
    if (page) state.set("page", String(page + 1));
    const search = state.size ? "?" + state : "";
    url = section + search;
    if (!first) {
      last.set(section, search);
      history.replaceState(history.state, "", url);
    }
    const items = list.slice(page * size, (page + 1) * size);
    mode.textContent = archive ? "▦ Magazine" : "☷ Archive";
    shelf.className =
      "shelf " +
      (archive
        ? "archive"
        : section === "/blogs" && innerWidth >= 760
          ? "spreadGrid journalGrid"
          : "spreadGrid n" + items.length + (page % 2 ? " reverse" : ""));
    let group = "";
    shelf.innerHTML = items.length
      ? items
          .map((e) => {
            const page = pages[e.path];
            const year = page.facets!.Year?.[0] || page.facets!.Batch?.[0];
            let label = "";
            if (archive && year && year !== group) {
              group = year;
              label = `<h3 class="archiveYear">${page.profile ? "Class of " : ""}${escape(year)}</h3>`;
            }
            return label + card(e, archive);
          })
          .join("")
      : '<div class="missing"><h2>Nothing in the archives yet.</h2></div>';
    shelf.scrollTop = first ? positions.get(url) || 0 : 0;
    pagination.hidden = total === 1;
    pagination.querySelector("b")!.textContent =
      page + 1 + " / " + total;
    pagination
      .querySelector<HTMLElement>(".track")!
      .style.setProperty("--progress", ((page + 1) / total) * 100 + "%");
    prev.disabled = !page;
    next.disabled = page === total - 1;
    root!.dataset.canPrev = String(!archive && !prev.disabled);
    root!.dataset.canNext = String(!archive && !next.disabled);
    if (!first && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (direction)
        shelf.animate(
          [
            { translate: direction * 10 + "% 0", opacity: 0.25 },
            { translate: "0 0", opacity: 1 },
          ],
          { duration: 320, easing: "ease-out" },
        );
      if (!archive) reveal(shelf);
    }
  }
  draw(0, true);
  shelf.onscroll = () => {
    positions.set(url, shelf.scrollTop);
  };
  mode.addEventListener("click", () => {
    archive = !archive;
    page = 0;
    draw();
  });
  const turn = (dir: number) => {
    if (!(dir < 0 ? prev : next).disabled) draw(dir);
  };
  prev.onclick = () => turn(-1);
  next.onclick = () => turn(1);
  let lastWheel = 0,
    delta = 0;
  shelf.onwheel = (e) => {
    if (archive || e.ctrlKey || (prev.disabled && next.disabled)) return;
    e.preventDefault();
    if (e.timeStamp - lastWheel > 170 || e.deltaMode === 1) delta = 0;
    lastWheel = e.timeStamp;
    if (Number.isNaN(delta)) return;
    delta +=
      (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) *
      (e.deltaMode ? 40 : 1);
    if (Math.abs(delta) >= 45) {
      turn(Math.sign(delta));
      delta = NaN;
    }
  };
  let start: { x: number; y: number; captured: boolean } | undefined;
  shelf.onpointerdown = (e) => {
    if (!archive && e.isPrimary && !e.button)
      start = { x: e.clientX, y: e.clientY, captured: false };
  };
  shelf.addEventListener(
    "touchmove",
    (e) => {
      if (!start || archive || e.touches.length !== 1) return;
      const dx = start.x - e.touches[0].clientX;
      const dy = start.y - e.touches[0].clientY;
      const dir = Math.sign(dx);
      const canTurn =
        dir !== 0 && !(dir < 0 ? prev : next).disabled;
      if (canTurn && Math.abs(dx) >= 3 && Math.abs(dy) <= Math.abs(dx) * 1.15) {
        e.preventDefault();
      }
    },
    { passive: false },
  );
  shelf.onpointermove = (e) => {
    if (!start || !e.buttons || !e.isPrimary) return;
    const dx = start.x - e.clientX;
    const dy = start.y - e.clientY;
    if (!start.captured) {
      if (Math.abs(dx) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        start = undefined;
        return;
      }
      const dir = Math.sign(dx);
      if ((dir < 0 ? prev : next).disabled) {
        start = undefined;
        return;
      }
      start.captured = true;
      shelf.setPointerCapture(e.pointerId);
    }
  };
  shelf.onlostpointercapture = (e) => {
    if (e.target === shelf) start = undefined;
  };
  shelf.onpointercancel = () => {
    start = undefined;
  };
  shelf.onpointerup = (e) => {
    if (start && Math.abs(start.x - e.clientX) > 38)
      turn(Math.sign(start.x - e.clientX));
    start = undefined;
  };
  root.addEventListener("resizeShelf", () => draw(0, true));
  root.addEventListener("rememberView", () => {
    last.set(section, location.search);
    shelf.scrollTop = positions.get(url) || 0;
  });
}
