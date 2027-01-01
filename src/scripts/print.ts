import { library, bindLibrary, collections, lastView, escape } from "./library";
import { connections } from "./reader";
import { reveal } from "./lettering";
import { achievements } from "../data/achievements";
import { siteConfig } from "../data/site";
import { curl } from "./curl";
import { artUrl, chapters, pages, years, type Page } from "../data/issue";
const book = document.querySelector<HTMLElement>("#book")!;
const prev = document.querySelector<HTMLButtonElement>("#prev")!;
const next = document.querySelector<HTMLButtonElement>("#next")!;
const guide = document.querySelector<HTMLElement>("#chapters")!;
const marks = document.querySelector<HTMLTemplateElement>("#marks")!.innerHTML;
const pad = (n: number) => String(n).padStart(2, "0");
const frame = (art?: string, alt = "") => {
  const url = artUrl(art);
  return url
    ? `<div class="picture"><img draggable="false" src="${escape(url)}" alt="${escape(alt)}"></div>`
    : "";
};
const label = (text: string) => '<span class="tag">' + escape(text) + "</span>";
const sectionName = (section: string) =>
  chapters.find(([path]) => path === section)?.[1] || pages[section].title;
const codeClashPath = "/events/code-clash-2026";
const coverStories = [
  [
    codeClashPath,
    "Events",
    "SyntaX Code Clash",
    "Inside the team rounds of SyntaX Code Clash",
    pages["/events"].entries?.find(({ path }) => path === codeClashPath)?.art,
  ],
  [
    "/blogs/practical-rag-pipelines-vnit-documents",
    "Journal",
    "AI and the VNIT syllabus",
    "How AI finds answers in the VNIT syllabus",
  ],
  [
    "/council",
    "Council",
    "Meet the club council",
    "Meet the students leading SyntaX",
  ],
  [
    "/achievements",
    "Achievements",
    "The club’s trophy shelf",
    "From ICPC to Google Summer of Code",
    achievements.find(({ title }) => title === "Flipkart GRiD 7.0 Semifinalist")?.art,
  ],
] as const;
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
 <a class="lead" href="/about">${frame(pages["/"].art, pages["/"].artAlt)}
 <div class="leadtext">${label("Cover story")}<h2>Inside the coding club of VNIT Nagpur</h2>
 <p>Meet the students building campus software, solving problems together and experimenting with AI.</p></div></a>
 <a class="hackCover" href="/synhack" target="_blank" rel="noopener" aria-label="Explore SynHack ’27, the flagship hackathon (opens in a new tab)">
   ${frame(pages["/events/synhack-2027"].art)}
   <div class="hackType"><small>Flagship hackathon</small>
   <h2>SynHack <i>’27</i></h2>
   <div class="hackAction">Explore SynHack <span>↗</span></div></div>
 </a>
 <div class="features">${coverStories.map(([url, tag, title, full, art]) => `<a href="${url}">${frame(art ?? pages[url].art)}<div>${label(tag)}<h3><span class="short">${title}</span><span class="full">${full}</span></h3></div></a>`).join("")}</div>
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
const head = (name: string, extra = "") =>
  `<div class="heading"><h1>${name}</h1>${extra}</div>`;
function contents() {
  return (
    head("Contents") +
    `<div class="tiles contents">${pages["/contents"].entries!.map(({ path, title, art }, i) => `<a href="${path}">${frame(art)}<h2><small>[${i}]</small>${title}</h2></a>`).join("")}<a class="special" href="/synhack" target="_blank" rel="noopener"><h2><small>[${chapters.length}] ↗</small>SynHack ’27</h2></a></div>`
  );
}
const contactIcons: Record<string, string> = {
  Email: '<path d="M3 5h18v14H3zM3 6l9 7 9-7"/>',
  GitHub: '<path fill="currentColor" stroke="none" d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>',
  LinkedIn: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7.5 10.5v6.5m0-10v.2M12 17v-6.5m0 2.4c0-3.2 5-3.2 5 0V17"/>',
  Instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.1"/>',
};

function about(p: Page) {
  return `<div class="about">
    <header class="bugle-masthead">
      <div class="bugle-logo"><img src="${escape(artUrl(p.art)!)}" alt="${escape(p.artAlt!)}" width="500" height="500" draggable="false"></div>
      <div class="bugle-name"><h1>The SyntaX Bugle</h1><p>VNIT Nagpur · Est. ${siteConfig.establishedYear}</p></div>
      <nav class="bugle-contacts" aria-label="Contact SyntaX">
        ${p.links!.map(([name, url]) => `<a href="${escape(url)}" aria-label="${escape(name)}" ${url.startsWith("https:") ? 'target="_blank" rel="noopener"' : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${contactIcons[name]}</svg><span>${escape(name)}</span></a>`).join("")}
      </nav>
    </header>
    <div class="bugle-desk">
      <section class="bugle-lead">
        <div class="bugle-lead-copy">
          <h2>The coding club for every branch</h2>
          <p>From CSE to Mining, we learn the tech we love from students who love teaching it. That was the reason SyntaX started—students from every department building together, breaking production at 3 AM, and giving VNIT something to be proud of.</p>
        </div>
        <div class="bugle-board" aria-label="Club moodboard">
          <figure class="bugle-polaroid p-sv">
            <img src="/print/about/sv-panic.gif" alt="Silicon Valley Dinesh panicking before a demo" width="200" height="200" draggable="false">
            <figcaption>30 mins to demo</figcaption>
          </figure>
          <figure class="bugle-polaroid p-3am">
            <img src="/print/about/debug-3am.gif" alt="Animated doodle of a VNIT student coding at 3 AM with steaming chai" width="220" height="136" draggable="false">
            <figcaption>works on my laptop</figcaption>
          </figure>
          <figure class="bugle-polaroid p-cosmos">
            <img src="/print/about/cosmos-mindblown.gif" alt="Mind blown reaction when a non-CSE freshie solves DP" width="200" height="200" draggable="false">
            <figcaption>Mining freshie vs DP</figcaption>
          </figure>
          <span class="bugle-sticker s-git" aria-hidden="true">GIT PUSH --FORCE</span>
          <span class="bugle-sticker s-chai" aria-hidden="true">CHAI &gt; SLEEP</span>
        </div>
      </section>
      <section class="bugle-workshops">
        <div class="bugle-copy">
          <h2>Workshops &amp; Building</h2>
          <p>We run hands-on Web, App, AI &amp; Systems sessions where first-years build browser Snake, tackle Gemini challenges, and ship real campus tools like the Smart Quiz App—learning by building, not just slides.</p>
        </div>
        <div class="bugle-doodle" aria-hidden="true">
          <svg viewBox="0 0 64 56" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="4" y="8" width="56" height="40" rx="4" fill="#fffdf6"/>
            <line x1="4" y1="18" x2="60" y2="18"/>
            <circle cx="11" cy="13" r="1.5" fill="#eb3825" stroke="none"/>
            <circle cx="17" cy="13" r="1.5" fill="#ffda50" stroke="none"/>
            <circle cx="23" cy="13" r="1.5" fill="#15803d" stroke="none"/>
            <path d="M18 28l-6 5 6 5M46 28l6 5-6 5M35 25l-6 16" stroke="#286ad8"/>
          </svg>
        </div>
      </section>
      <section class="bugle-contests">
        <div class="bugle-copy">
          <h2>Code Clash &amp; CP</h2>
          <p>Weekly algorithmic practice, peer code reviews, and ICPC prep lead into Code Clash—solo qualifiers followed by high-pressure team rounds where debugging together beats grinding alone.</p>
        </div>
        <figure class="bugle-polaroid bugle-polaroid-sm p-ac">
          <img src="/print/about/code-clash-ac.gif" alt="Animated judge screen cycling from WA and TLE to AC" width="180" height="112" draggable="false">
          <figcaption>WA #47 → AC!</figcaption>
        </figure>
      </section>
      <section class="bugle-campus">
        <div class="bugle-copy">
          <h2>Campus Software &amp; OSS</h2>
          <p>Beyond contests, we build real tools for VNIT—club portals, event platforms, and open-source utilities—giving students production experience, mentorship, and code reviews that last.</p>
        </div>
        <div class="bugle-stamp bugle-stamp-blue" aria-hidden="true">GIT<br>SHIPPED</div>
      </section>
      <section class="bugle-synhack">
        <div class="bugle-copy">
          <h2>SynHack &amp; Impact</h2>
          <p>Our flagship 30-hour hackathon pushes teams to turn chaotic 3 AM ideas into working prototypes—fostering open-source contributions and campus software built for VNIT.</p>
        </div>
        <div class="bugle-stamp" aria-hidden="true">30 HRS<br>0 SLEEP</div>
      </section>
      <section class="bugle-weekends">
        <div class="bugle-copy">
          <h2>Game Weekends</h2>
          <p>Low-pressure game nights and open hangouts let new joiners meet seniors, find teammates, and belong to the club before writing their first line of code.</p>
        </div>
        <figure class="bugle-polaroid bugle-polaroid-sm p-snake">
          <img src="/print/about/snake-weekend.gif" alt="Animated retro Snake game chasing a bug" width="180" height="112" draggable="false">
          <figcaption>GG · game night</figcaption>
        </figure>
      </section>
      <section class="bugle-alumni">
        <div class="bugle-note">
          <h2>What We Strive For</h2>
          <p>Turn curious students from every branch into confident builders—shipping real software, cracking GSoC &amp; ICPC, and keeping alumni plugged in to shape VNIT’s tech culture.</p>
          <svg class="bugle-note-doodle" viewBox="0 0 36 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 4L3 11l15 7 15-7-15-7z"/>
            <path d="M9 14v6c0 2.5 4 4.5 9 4.5s9-2 9-4.5v-6"/>
            <path d="M31 12v8"/>
          </svg>
        </div>
      </section>
    </div>
    <p class="bugle-history" aria-label="Club names over time: WAGs, IDS, SyntaX">WAGs <span aria-hidden="true">›</span> IDS <span aria-hidden="true">›</span> SyntaX</p>
  </div>`;
}
function achievementShelf(p: Page) {
  const cards = achievements.map((achievement) => {
    const byline = [achievement.recipient, achievement.year].filter(Boolean).join(" · ");
    return `<li>
      ${frame(achievement.art, achievement.artAlt)}
      <div class="achievementCaption">
        <h2>${escape(achievement.title)}</h2>
        ${byline ? `<p>${escape(byline)}</p>` : ""}
        ${achievement.detail ? `<p>${escape(achievement.detail)}</p>` : ""}
      </div>
    </li>`;
  });
  return head(p.title) + `<ul class="achievementList" role="list" aria-label="Achievements">${cards.join("")}</ul>`;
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
  const original = p === pages["/people/Omkar-More"];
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
      ${p.art ? `<div class="featureArt">${frame(p.art, p.title)}</div>` : ""}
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
  return `<div class="portraitPage tone${person.number % 4} graduate">
    <div class="pressLine"><a class="return" href="/alumni">‹ Alumni</a><small>People ✳ № ${pad(person.number)}</small></div>
    <div class="nameplate"><h1>${escape(p.title)}</h1>${person.year ? `<div class="yearStamp">Class of <strong>${escape(person.year)}</strong></div>` : ""}</div>
    <div class="portraitGrid">
      ${p.art ? `<div class="printPortrait">${frame(p.art, p.title)}${links(p)}</div>` : ""}
      <div class="life">
        <div class="byRole"><h2>${escape(p.meta || "")}</h2><p>${escape(person.department || "")}</p></div>
        <div class="biography">${prose(person.bio)}</div>
        <div class="record">
          <section class="timeline"><h2>Career path</h2><ul>${person.roles.map((t) => `<li>${escape(t)}</li>`).join("")}</ul></section>
        </div>
        ${p.art ? "" : links(p)}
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
  const firstPhoto = artUrl(p.art);
  const slides = firstPhoto && p.gallery?.length ? [firstPhoto, ...p.gallery] : [];
  const gallery =
    slides.length
      ? `<div class="strip">${slides
          .map(
            (url, i) =>
              `<button type="button" data-photo="${i}" data-alt="${escape((i === 0 && p.artAlt) || `Event photo ${i + 1}`)}" aria-pressed="${i === 0}" aria-label="Show event photo ${i + 1}"><img src="${escape(url)}" alt=""></button>`,
          )
          .join("")}</div>`
      : "";
  return `<div class="news layout${design % 5} ${p.section.slice(1)}Detail">
    <div class="dateline"><a class="return" href="${back}">‹ ${sectionName(p.section)}</a><small>${escape(p.meta || "")}</small></div>
    <h1>${escape(p.title)}</h1>
    ${p.art ? `<div class="visual"${gallery ? ' data-event-gallery role="group" aria-roledescription="carousel" aria-label="Event gallery"' : ""}>${frame(p.art, p.artAlt)}${gallery}</div>` : ""}
    <div class="copy">
      <div class="fullCopy">
        <b class="byline">${escape(byline)}</b>
        <div class="leadCopy">${prose(lead || "")}</div>
        ${facts.length ? '<div class="facts">' + facts.map((f) => "<div>" + prose(f) + "</div>").join("") + "</div>" : ""}
        ${links(p)}
      </div>
      <div class="brief"><b class="byline">${escape(byline)}</b><p>${escape(p.summary || lead || "")}</p><button class="read">Event details</button></div>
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
  if (path === "/achievements") return achievementShelf(p);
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
    const siblings =
      pages[source.startsWith(p.section) ? source : p.section]?.entries || [];
    const n = siblings.findIndex((entry) => entry.path === path);
    if (dir < 0)
      return (n > 0 ? siblings[n - 1]?.path : undefined) || source || p.section;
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
    const isProfile = p.section === "/council" || p.section === "/alumni";
    prev.querySelector("span")!.textContent =
      pages[destination(-1)].section === p.section &&
      !pages[destination(-1)].entries
        ? isProfile
          ? "Previous profile"
          : "Previous story"
        : "Back";
    if (pages[destination(1)].section === p.section)
      next.querySelector("span")!.textContent = isProfile
        ? "Next profile"
        : "Next story";
  }
}
type Curl = ReturnType<typeof curl>;
let active: Curl | undefined;
let stopGallery: (() => void) | undefined;
const turns = new Map<Curl, number>();
function bindGallery(sheet: HTMLElement) {
  const gallery = sheet.querySelector<HTMLElement>("[data-event-gallery]");
  if (!gallery) return;
  const image = gallery.querySelector<HTMLImageElement>(".picture img")!;
  const slides = [...gallery.querySelectorAll<HTMLButtonElement>("[data-photo]")];
  let index = 0;
  let timer: number | undefined;

  function show(next: number) {
    if (index === next) return;
    slides[index].setAttribute("aria-pressed", "false");
    index = next;
    const slide = slides[index];
    slide.setAttribute("aria-pressed", "true");
    image.src = slide.querySelector("img")!.src;
    image.alt = slide.dataset.alt!;
    if (!reduced.matches)
      image.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 220 });
  }

  const restart = () => {
    clearInterval(timer);
    if (!reduced.matches) {
      timer = window.setInterval(() => {
        if (
          !document.hidden &&
          !notes.open &&
          !drag &&
          !gallery.matches(":focus-within")
        )
          show((index + 1) % slides.length);
      }, 5000);
    }
  };

  slides.forEach((slide, i) => {
    slide.onclick = () => {
      show(i);
      restart();
    };
  });
  const resumeOnBlur = (event: FocusEvent) => {
    if (!(event.relatedTarget instanceof Node) || !gallery.contains(event.relatedTarget))
      restart();
  };
  gallery.addEventListener("focusout", resumeOnBlur);
  reduced.addEventListener("change", restart);
  restart();
  return () => {
    clearInterval(timer);
    gallery.removeEventListener("focusout", resumeOnBlur);
    reduced.removeEventListener("change", restart);
  };
}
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
  stopGallery?.();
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
  stopGallery = bindGallery(sheet);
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
  if (target.closest(".read")) {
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
    !pages[a.pathname] ||
    pages[a.pathname].post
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
  touch: boolean;
  target: Element | null;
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
  const target = e.target as Element | null;
  if (
    !e.isPrimary ||
    e.button !== 0 ||
    active ||
    notes.open ||
    target?.closest("input,select,button")
  )
    return;
  drag = {
    id: e.pointerId,
    touch: e.pointerType !== "mouse",
    target,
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
book.addEventListener(
  "touchmove",
  (e) => {
    const d = drag;
    if (!d || !d.touch || e.touches.length !== 1) return;
    if (d.dir) {
      e.preventDefault();
      return;
    }
    const dx = d.x - e.touches[0].clientX;
    const dy = d.y - e.touches[0].clientY;
    if (Math.abs(dx) >= 3 && Math.abs(dy) <= Math.abs(dx) * 1.15) {
      e.preventDefault();
    }
  },
  { passive: false },
);
book.addEventListener("pointermove", (e) => {
  const d = drag;
  if (!d || d.id !== e.pointerId) return;
  const dx = d.x - e.clientX,
    dy = d.y - e.clientY;
  if (!d.dir) {
    const minDx = d.touch ? 6 : 9;
    const maxSlope = d.touch ? 1.15 : 0.85;
    if (Math.abs(dx) < minDx) return;
    if (
      Math.abs(dy) > Math.abs(dx) * maxSlope ||
      (!d.touch && window.getSelection()?.toString())
    ) {
      drag = undefined;
      return;
    }
    const dir = Math.sign(dx);
    const lib = d.target?.closest(".shelf")?.closest<HTMLElement>(".library");
    if (
      lib &&
      ((dir > 0 && lib.dataset.canNext === "true") ||
        (dir < 0 && lib.dataset.canPrev === "true"))
    ) {
      drag = undefined;
      return;
    }
    if (d.touch) window.getSelection()?.removeAllRanges();
    d.dir = dir;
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
  const minProgress = d.touch ? 0.085 : 0.13;
  const flickProgress = d.touch ? 0.02 : 0.025;
  const flickVelocity = d.touch ? 0.25 : 0.42;
  const finish =
    e.type === "pointerup" &&
    velocity > -0.45 &&
    (d.progress > minProgress ||
      (d.progress > flickProgress && velocity > flickVelocity));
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
