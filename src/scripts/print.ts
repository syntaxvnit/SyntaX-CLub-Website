import { library, bindLibrary, collections, lastView, escape } from "./library";
import { readPost, postTools, connections } from "./reader";
import { reveal } from "./lettering";
import { siteConfig } from "../data/site";
import { curl } from "./curl";
import { chapters, pages, years, type Page } from "../data/issue";
const book = document.querySelector<HTMLElement>("#book")!;
const prev = document.querySelector<HTMLButtonElement>("#prev")!;
const next = document.querySelector<HTMLButtonElement>("#next")!;
const guide = document.querySelector<HTMLElement>("#chapters")!;
const marks = document.querySelector<HTMLTemplateElement>("#marks")!.innerHTML;
const pad = (n: number) => String(n).padStart(2, "0");
const art = (id: string) =>
  '<img draggable="false" src="/print/' + id + '.webp" alt="">';
const label = (text: string) => '<span class="tag">' + escape(text) + "</span>";
const sectionName = (section: string) =>
  chapters.find(([path]) => path === section)?.[1] || pages[section].title;
const coverStories = [
  [
    "/events/code-clash-2026",
    "Events",
    "SyntaX Code Clash",
    "art0",
    "Inside the team rounds of SyntaX Code Clash",
  ],
  [
    "/blogs/practical-rag-pipelines-vnit-documents",
    "Journal",
    "AI and the VNIT syllabus",
    "art1",
    "How AI finds answers in the VNIT syllabus",
  ],
  [
    "/council",
    "Council",
    "Meet the club council",
    "art2",
    "Meet the students leading SyntaX",
  ],
  [
    "/achievements",
    "Achievements",
    "The club’s trophy shelf",
    "art3",
    "From ICPC to Google Summer of Code",
  ],
];
// Each byte has eight bars. Tall bars are ones, short bars are zeroes.
const bytes = new TextEncoder().encode(siteConfig.shortName);
const barcode = Array.from(bytes, (byte) => {
  const bits = byte.toString(2).padStart(8, "0");
  const bars = Array.from(
    bits,
    (bit, x) =>
      `<rect x="${x * 2}" width="1.4" height="${bit === "1" ? 16 : 7}"/>`,
  ).join("");
  return `<svg viewBox="0 0 17 16" preserveAspectRatio="none">${bars}</svg>`;
}).join("");

function cover() {
  return `<div class="titleband">${marks}<h1>Synta<span>X</span></h1><a class="edition" href="/contents" aria-label="Open the index. The bars spell SyntaX in binary. Founded in ${siteConfig.establishedYear}."><div class="barcode" aria-hidden="true" data-name="${escape(siteConfig.shortName)}">${barcode}</div><b>Index <span>↗</span></b><strong>${bytes.length} BYTES · EST. ${siteConfig.establishedYear}</strong></a></div>
 <div class="front">
 <a class="lead" href="/about"><div class="picture">${art("cover")}</div>
 <div class="leadtext">${label("Cover story")}<h2>Inside the coding club of VNIT Nagpur</h2>
 <p>Meet the students building campus software, solving problems together and experimenting with AI.</p></div></a>
 <a class="hackCover" href="/synhack" target="_blank" rel="noopener" aria-label="Explore SynHack ’27, the flagship hackathon (opens in a new tab)">
   <img src="/synhack/hero.webp" alt="" draggable="false">
   <div class="hackType"><small>Flagship hackathon</small>
   <h2>SynHack <i>’27</i></h2>
   <div class="hackAction">Explore SynHack <span>↗</span></div></div>
 </a>
 <div class="features">${coverStories.map(([url, tag, title, img, full]) => `<a href="${url}"><div class="picture">${art(img)}</div><div>${label(tag)}<h3><span class="short">${title}</span><span class="full">${full}</span></h3></div></a>`).join("")}</div>
 </div>`;
}
const links = (p: Page) =>
  p.links?.length || connections(p)
    ? '<div class="links">' +
      (p.links || [])
        .map(
          ([name, url]) =>
            `<a href="${escape(url)}" ${url.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${escape(name)}</a>`,
        )
        .join("") +
      connections(p) +
      "</div>"
    : "";
function prose(text: string) {
  let code = false;
  return text
    .split("\n")
    .map((line) => {
      if (line.startsWith("```")) {
        code = !code;
        return "";
      }
      if (!line.trim()) return "";
      const content = escape(line)
        .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
        .replace(/\`([^\`]+)\`/g, "<code>$1</code>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>");
      if (code) return '<code class="block">' + content + "</code>";
      return line.startsWith("### ")
        ? "<h3>" + content.slice(4) + "</h3>"
        : "<p>" + content + "</p>";
    })
    .join("");
}
const notes = document.querySelector<HTMLDialogElement>("#notes")!;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let path = "",
  source = "";
const frame = (id: string) => '<div class="picture">' + art(id) + "</div>";
const head = (name: string, extra = "") =>
  `<div class="heading"><h1>${name}</h1>${extra}</div>`;
function contents() {
  const icons = ["cover", "ink0", "art0", "art2", "ink5", "art3", "ink6"];
  return (
    head("Contents") +
    `<div class="tiles contents">${chapters.map(([href, name], i) => `<a href="${href}">${frame(icons[i])}<h2><small>[${i}]</small>${name}</h2></a>`).join("")}<a class="special" href="/synhack" target="_blank" rel="noopener">${frame("ink1")}<h2><small>[${chapters.length}] ↗</small>SynHack ’27</h2></a></div>`
  );
}
function about(p: Page) {
  return `<div class="about"><div class="campus">${frame("ink0")}<span>EST.<br>${siteConfig.establishedYear}</span></div><div class="manifesto"><small>ABOUT THE CLUB</small><h1>The coding club of VNIT Nagpur</h1><p>Students from every branch meet here to build software for campus, train for contests and experiment with AI.</p><div class="subjects">${["Development", "Algorithms", "AI"].map((s, i) => `<a href="${["/blogs/building-static-first-web-systems", "/blogs/demystifying-segment-trees-and-lazy-propagation", "/blogs/practical-rag-pipelines-vnit-documents"][i]}">${frame(["ink2", "ink4", "art1"][i])}<b>${s}</b></a>`).join("")}</div>${links(p)}</div></div>`;
}
function directory(p: Page, path: string) {
  const year = path.split("/")[2] || years[0],
    key = p.section;
  const extra =
    key === "/council"
      ? '<div class="years">' +
        years
          .map(
            (y) =>
              `<a href="/council/${y}" ${year === y ? 'aria-current="true"' : ""}>${y.slice(0, 4)}–${y.slice(-2)}</a>`,
          )
          .join("") +
        "</div>"
      : key === "/alumni"
        ? links(p)
        : "";
  if (collections.includes(key)) return library(p, extra);
  const cards = p
    .entries!.map(
      (e) =>
        `<a href="${e.path}">${frame(e.art)}<div class="caption"><small>${escape(e.meta)}</small><h2>${escape(e.title)}</h2></div></a>`,
    )
    .join("");
  return (
    head(p.title, extra) + `<div class="tiles ${key.slice(1)}">${cards}</div>`
  );
}
function councilFeature(p: Page) {
  const person = p.profile!;
  const back = source.startsWith(p.section) ? source : p.section;
  const original = p.art === "curiosity";
  const split = original ? person.bio.lastIndexOf(". ") + 1 : person.bio.length;
  const headline = person.headline || person.bio.slice(split).trim() || p.title;
  const [first, ...rest] = headline.split(" ");
  const results = person.achievements || [];
  const skills = person.skills || [];
  const long =
    person.bio.length > 750 || results.some((line) => line.length > 90);
  const strip = results.length
    ? results
        .map((result, i) => {
          if (original) {
            const space = result.indexOf(" ");
            return `<div><b>${escape(result.slice(0, space))}</b><span>${escape(result.slice(space + 1))}</span></div>`;
          }
          return `<div><b>${pad(i + 1)}</b><span>${escape(result)}</span></div>`;
        })
        .join("")
    : skills.map((s) => `<span>${escape(s)}</span>`).join("");
  return `<div class="portraitPage specialIssue ${original ? "" : "member"} ${long ? "longForm" : ""} ${person.bio.length < 250 ? "shortForm" : ""}">
    <div class="pressLine"><a class="return" href="${back}">‹ Council</a><small>People ✳ № ${pad(person.number)}</small></div>
    <div class="featureStory">
      <div class="featureArt">${frame(p.art)}</div>
      <div class="identity">
        <div class="office"><b>${escape(p.meta || "")}</b><span>Class of ${escape(person.year || "")}</span></div>
        <h1>${escape(p.title)}</h1>
        <div class="degree">${escape(person.department || "")}</div>
      </div>
      <blockquote>${original ? "“" : ""}<em>${escape(first)}</em> ${escape(rest.join(" "))}${original ? "”" : ""}</blockquote>
      <div class="dispatch">${prose(person.bio.slice(0, split).replace(/^\u200b/, ""))}</div>
      ${results.length ? `<div class="toolsLine"><b>Skills</b> ${skills.map(escape).join(" <span>✳</span> ")}</div>` : ""}
      <div class="signature"><div>${person.roles.map((r) => "Former " + escape(r)).join(" · ")}</div>${links(p)}</div>
    </div>
    ${results.length ? `<div class="scoreline" aria-label="Achievements">${strip}</div>` : `<div class="skillStrip"><b>Skills</b>${strip}</div>`}
  </div>`;
}
function alumniProfile(p: Page) {
  const person = p.profile!;
  const spot = ["ink7", "ink3", "ink5", "ink2"][(person.number - 1) % 4];
  return `<div class="portraitPage tone${person.number % 4} graduate">
    <div class="pressLine"><a class="return" href="/alumni">‹ Alumni</a><small>People ✳ № ${pad(person.number)}</small></div>
    <div class="nameplate"><h1>${escape(p.title)}</h1>${person.year ? `<div class="yearStamp">Class of <strong>${escape(person.year)}</strong></div>` : ""}</div>
    <div class="portraitGrid">
      <div class="printPortrait">${frame(p.art)}${links(p)}</div>
      <div class="life">
        <div class="byRole"><h2>${escape(p.meta || "")}</h2><p>${escape(person.department || "")}</p></div>
        <div class="biography">${prose(person.bio)}</div>
        <div class="record">
          <section class="timeline"><h2>Career path</h2><ul>${person.roles.map((t) => `<li>${escape(t)}</li>`).join("")}</ul></section>
          ${frame(spot)}
        </div>
      </div>
    </div>
  </div>`;
}
function detail(p: Page) {
  const back = source.startsWith(p.section) ? source : p.section;
  const design = pages[p.section].entries!.findIndex(
    (entry) => pages[entry.path] === p,
  );
  const [byline, lead, ...facts] = (p.text || "").split("\n\n");
  const inset =
    facts.length === 1 && p.section === "/events"
      ? frame(["ink2", "ink5", "ink3", "ink8", "ink4"][design % 5])
      : "";
  const actions = p.post ? postTools(p.post) : "";
  const photos = p.gallery
    ? ["/print/" + p.art + ".webp", ...p.gallery]
        .map(
          (url, i) =>
            `<button data-photo="${i}" aria-pressed="${!i}" aria-label="${i ? "View photo " + i : "Show illustration"}"><img src="${escape(url)}" alt=""></button>`,
        )
        .join("")
    : "";
  const button =
    p.section === "/blogs"
      ? "Read the article"
      : p.section === "/events"
        ? "Event details"
        : "Award details";
  return `<div class="news layout${design % 5} ${p.section.slice(1)}Detail">
    <div class="dateline"><a class="return" href="${back}">‹ ${sectionName(p.section)}</a><small>${escape(p.meta || "")}</small></div>
    <h1>${escape(p.title)}</h1>
    <div class="visual">${frame(p.art)}${photos ? '<div class="strip">' + photos + "</div>" : ""}</div>
    <div class="copy">
      <div class="fullCopy">
        <b class="byline">${escape(byline)}</b>
        <div class="leadCopy">${prose(p.post ? p.post.summary : lead || "")}</div>
        ${facts.length && !p.post ? '<div class="facts">' + facts.map((f) => "<div>" + prose(f) + "</div>").join("") + inset + "</div>" : ""}
        ${links(p)}
      </div>
      <div class="brief"><b class="byline">${escape(byline)}</b><p>${escape(p.summary || lead || "")}</p>${actions}<button class="read">${button}</button></div>
    </div></div>`;
}
function fitCopy(sheet: HTMLElement) {
  const portrait = sheet.querySelector<HTMLElement>(".portraitPage");
  if (portrait) {
    portrait.classList.remove("compact", "fine");
    for (const size of ["compact", "fine"]) {
      if (portrait.scrollHeight <= portrait.clientHeight + 1) break;
      portrait.classList.add(size);
    }
    return;
  }
  const copy = sheet.querySelector<HTMLElement>(".copy");
  if (!copy) return;
  if (copy.closest(".blogsDetail")) {
    copy.classList.add("shortened");
    return;
  }
  copy.classList.remove("shortened", "dense");
  const full = copy.querySelector<HTMLElement>(".fullCopy")!;
  if (full.scrollHeight > copy.clientHeight + 1) copy.classList.add("dense");
  if (full.scrollHeight > copy.clientHeight + 1)
    copy.classList.add("shortened");
  const preview = copy.querySelector<HTMLElement>(".brief > p")!;
  if (preview.clientHeight) {
    preview.style.webkitLineClamp = "unset";
    const lines = Math.floor(
      (preview.clientHeight + 0.6) /
        parseFloat(getComputedStyle(preview).lineHeight),
    );
    preview.style.webkitLineClamp = String(Math.max(1, lines));
  }
}
function layout(p: Page, path: string) {
  if (path === "/") return cover();
  if (path === "/contents") return contents();
  if (path === "/about") return about(p);
  if (p.profile)
    return p.section === "/council" ? councilFeature(p) : alumniProfile(p);
  return p.entries ? directory(p, path) : detail(p);
}
const sequence = chapters.map(([url]) => url);
guide.innerHTML = sequence
  .map((url) => `<a href="${url}">${sectionName(url)}</a>`)
  .join("");
function chapter(url: string) {
  return sequence.indexOf(pages[url]?.section);
}
function destination(dir: number) {
  const p = pages[path];
  if (path === "/contents") return dir < 0 ? "/" : "/about";
  if (!p.entries && path !== "/" && path !== "/about") {
    if (dir < 0) return source || p.section;
    const siblings =
      pages[source.startsWith(p.section) ? source : p.section]?.entries || [];
    const n = siblings.findIndex((entry) => entry.path === path);
    return (
      siblings[n + 1]?.path ||
      sequence[(sequence.indexOf(p.section) + 1) % sequence.length]
    );
  }
  return sequence[
    (sequence.indexOf(p.section) + dir + sequence.length) % sequence.length
  ];
}
function controls() {
  const p = pages[path];
  const name = (url: string) =>
    url === "/"
      ? "Cover"
      : url === "/contents"
        ? "Contents"
        : sectionName(pages[url].section);
  prev.querySelector("span")!.textContent = name(destination(-1));
  next.querySelector("span")!.textContent = name(destination(1));
  guide.querySelectorAll("a").forEach((a, i) => {
    if (i === chapter(path)) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  if (!p.entries && path !== "/" && path !== "/about") {
    prev.querySelector("span")!.textContent = "Back";
    if (pages[destination(1)].section === p.section)
      next.querySelector("span")!.textContent =
        p.section === "/council" || p.section === "/alumni"
          ? "Next profile"
          : "Next story";
  }
}
type Curl = ReturnType<typeof curl>;
let active: Curl | undefined;
const turns = new Map<Curl, number>();
function renderSheet(url: string, search = lastView(url)) {
  const params = new URLSearchParams(search);
  const sheet = document.createElement("section");
  sheet.className = "sheet " + (url === "/" ? "cover" : "inner");
  sheet.innerHTML = layout(pages[url], url);
  bindLibrary(sheet, params);
  // Match the cover's two ink colours without changing the accessible title.
  const title = sheet.querySelector("h1");
  if (title && url !== "/") {
    const text = title.textContent!;
    const accent = document.createElement("span");
    accent.textContent = text.slice(-1);
    title.replaceChildren(text.slice(0, -1), accent);
  }
  return sheet;
}
function resetTurn() {
  turns.forEach((timer, leaf) => {
    clearTimeout(timer);
    leaf.remove();
  });
  turns.clear();
  active?.remove();
  active = undefined;
  book.classList.remove("dragging");
  if (drag?.preview) book.replaceChildren(drag.old);
  drag = undefined;
}
function go(
  url: string,
  dir = 1,
  push = true,
  prepared?: HTMLElement,
  adjacent = false,
  search = push ? lastView(url) : location.search,
) {
  resetTurn();
  const start = Math.max(0, chapter(path));
  const old = book.querySelector<HTMLElement>(".sheet");
  if (push) {
    const following =
      pages[path]?.section === pages[url]?.section &&
      !pages[path]?.entries &&
      !pages[url]?.entries;
    if (!following) source = path;
  }
  path = pages[url] ? url : "/alumni";
  const p = pages[path];
  const sheet = prepared || renderSheet(path, search);
  if (!prepared) book.replaceChildren(sheet);
  fitCopy(sheet);
  controls();
  if (push) history.pushState({ source }, "", path + search);
  sheet.querySelector(".library")?.dispatchEvent(new Event("rememberView"));
  document.title = p.title + " | SyntaX VNIT";
  if (reduced.matches || prepared) return;
  // The index sits inside the cover, outside the numbered chapter sequence.
  const distance = chapter(path) < 0 ? 0 : chapter(path) - start;
  const count = old && !adjacent ? Math.max(1, Math.abs(distance)) : 1;
  if (!adjacent && distance) dir = Math.sign(distance);
  const stagger = count > 4 ? 135 : 185;
  reveal(sheet, old ? (count - 1) * stagger + 240 : 0);
  // Stack the actual intervening spreads behind the outgoing sheet.
  if (old)
    for (let i = count - 1; i >= 0; i--) {
      const leaf = curl(
        book,
        i ? renderSheet(sequence[start + i * dir]) : old,
        dir,
      );
      const lift = i % 2 ? 0.55 : 0.86;
      leaf.draw(0, lift);
      active = leaf;
      turns.set(
        leaf,
        window.setTimeout(
          () =>
            leaf.settle(
              0,
              true,
              lift,
              () => {
                turns.delete(leaf);
                if (!turns.size) active = undefined;
              },
              count === 1 ? 780 : 400,
            ),
          i * stagger,
        ),
      );
    }
}
function step(dir: number) {
  go(destination(dir), dir, true, undefined, true);
}
prev.onclick = () => step(-1);
next.onclick = () => step(1);
document.addEventListener("click", (e) => {
  const target = e.target as Element;
  const photo = target.closest<HTMLButtonElement>("[data-photo]");
  if (photo) {
    const visual = photo.closest(".visual")!;
    const image = visual.querySelector<HTMLImageElement>(".picture img")!;
    image.src = photo.querySelector("img")!.src;
    image.alt = pages[path].title + " · " + photo.getAttribute("aria-label");
    image.classList.toggle("photograph", photo.dataset.photo !== "0");
    visual
      .querySelectorAll("button")
      .forEach((b) => b.setAttribute("aria-pressed", String(b === photo)));
    if (!reduced.matches)
      image.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 220 });
    return;
  }
  if (target.closest(".read")) {
    if (pages[path].post) {
      readPost(path);
      return;
    }
    const p = pages[path];
    notes.querySelector("article")!.innerHTML =
      `<h2>${escape(p.title)}</h2>${prose(p.text || "")}${links(p)}`;
    notes.showModal();
    notes.querySelector("article")!.scrollTop = 0;
    reveal(notes);
    return;
  }
  if (target === notes) {
    notes.close();
    return;
  }
  const a = target.closest("a");
  if (
    !a ||
    a.target ||
    a.hasAttribute("download") ||
    e.ctrlKey ||
    e.metaKey ||
    e.shiftKey ||
    e.altKey ||
    a.origin !== location.origin ||
    !pages[a.pathname]
  )
    return;
  e.preventDefault();
  if (path === a.pathname && !a.search) {
    notes.close();
    return;
  }
  notes.close();
  const reverse =
    a.classList.contains("return") ||
    a.pathname === "/" ||
    (sequence.indexOf(a.pathname) >= 0 &&
      sequence.indexOf(a.pathname) < sequence.indexOf(path));
  go(
    a.pathname,
    reverse ? -1 : 1,
    true,
    undefined,
    false,
    a.search || lastView(a.pathname),
  );
});
document.addEventListener("keydown", (e) => {
  if (notes.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  if (e.key === "Escape") {
    if (e.target instanceof HTMLInputElement) return;
    if (path !== "/") go("/", -1);
    return;
  }
  if (
    e.target instanceof HTMLInputElement ||
    e.target instanceof HTMLSelectElement
  )
    return;
  if (
    !e.shiftKey &&
    collections.includes(path) &&
    book.querySelector(":scope > .sheet .pagination:not([hidden])") &&
    ["ArrowRight", "ArrowLeft", "PageUp", "PageDown"].includes(e.key)
  ) {
    e.preventDefault();
    const back = e.key === "ArrowLeft" || e.key === "PageUp";
    book
      .querySelector<HTMLButtonElement>(
        back
          ? ".pagination button:first-of-type"
          : ".pagination button:last-of-type",
      )
      ?.click();
    return;
  }
  if (["ArrowRight", "PageDown", "ArrowLeft", "PageUp"].includes(e.key)) {
    e.preventDefault();
    step(["ArrowRight", "PageDown"].includes(e.key) ? 1 : -1);
  }
});
interface Drag {
  id: number;
  x: number;
  y: number;
  lastX: number;
  lastTime: number;
  speed: number;
  dir: number;
  progress: number;
  lift: number;
  old: HTMLElement;
  preview?: HTMLElement;
  url: string;
}
let drag: Drag | undefined;
let suppressClick = false;
book.addEventListener("dragstart", (event) => event.preventDefault());
book.addEventListener("pointerdown", (e) => {
  suppressClick = false;
  if (
    !e.isPrimary ||
    e.button !== 0 ||
    active ||
    notes.open ||
    (e.target as Element).closest("input,select,button,.library")
  )
    return;
  drag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    lastX: e.clientX,
    lastTime: e.timeStamp,
    speed: 0,
    dir: 0,
    progress: 0,
    lift: 0,
    old: book.querySelector<HTMLElement>(".sheet")!,
    url: "",
  };
});
book.addEventListener("pointermove", (e) => {
  const d = drag;
  if (!d || d.id !== e.pointerId) return;
  const dx = d.x - e.clientX,
    dy = d.y - e.clientY;
  if (!d.dir) {
    if (Math.abs(dx) < 9) return;
    if (
      Math.abs(dy) > Math.abs(dx) * 0.85 ||
      window.getSelection()?.toString()
    ) {
      drag = undefined;
      return;
    }
    d.dir = Math.sign(dx);
    d.url = destination(d.dir);
    book.setPointerCapture(e.pointerId);
    suppressClick = true;
    book.classList.add("dragging");
    if (!reduced.matches) {
      d.preview = renderSheet(d.url);
      d.preview.inert = true;
      book.prepend(d.preview);
      fitCopy(d.preview);
      reveal(d.preview);
      active = curl(book, d.old, d.dir);
    }
  }
  const dt = e.timeStamp - d.lastTime;
  if (dt > 0) d.speed = ((d.lastX - e.clientX) * d.dir) / dt;
  d.lastX = e.clientX;
  d.lastTime = e.timeStamp;
  const height = book.clientHeight;
  const grab = d.y / height;
  d.lift = Math.max(-1, Math.min(1, (grab - 0.5) * 1.9 + (dy / height) * 1.6));
  // The reflected edge travels roughly twice as far as the crease.
  d.progress = Math.min(
    0.62,
    Math.max(0, (dx * d.dir) / book.clientWidth) * 0.48,
  );
  active?.draw(d.progress, d.lift);
});
function release(e: PointerEvent) {
  const d = drag;
  if (!d || e.pointerId !== d.id) return;
  if (!d.dir) {
    drag = undefined;
    return;
  }
  book.classList.remove("dragging");
  const velocity = e.timeStamp - d.lastTime < 100 ? d.speed : 0;
  const finish =
    e.type === "pointerup" &&
    velocity > -0.45 &&
    (d.progress > 0.13 || (d.progress > 0.025 && velocity > 0.42));
  const done = () => {
    active = undefined;
    drag = undefined;
    if (finish) {
      if (d.preview) d.preview.inert = false;
      go(d.url, d.dir, true, d.preview);
    } else if (d.preview) book.replaceChildren(d.old);
  };
  d.id = -1;
  if (active && d.progress > 0) active.settle(d.progress, finish, d.lift, done);
  else {
    active?.remove();
    done();
  }
}
window.addEventListener("pointerup", release);
window.addEventListener("pointercancel", release);
book.addEventListener(
  "click",
  (e) => {
    if (suppressClick && e.detail) {
      e.stopPropagation();
      e.preventDefault();
      suppressClick = false;
    }
  },
  true,
);
function refit() {
  const current = book.querySelector<HTMLElement>(":scope > .sheet");
  if (current) fitCopy(current);
}
window.addEventListener("resize", () => {
  resetTurn();
  book.querySelector(".library")?.dispatchEvent(new Event("resizeShelf"));
  refit();
});
document.fonts.ready.then(refit);
document.fonts.addEventListener("loadingdone", refit);
function restore() {
  notes.close();
  source = history.state?.source || "";
  go(location.pathname.replace(/\/$/, "") || "/", -1, false);
}
window.onpopstate = restore;
restore();
