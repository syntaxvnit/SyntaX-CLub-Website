import { events } from "./events";
import type { journal } from "./blogs";
import { alumniStories } from "./alumni";
import { people } from "./people";
import { councilYears, getEnrichedCouncil } from "./council";
import { siteConfig } from "./site";

const blogPosts: typeof journal = import.meta.env.SSR
  ? (await import("./blogs")).journal
  : JSON.parse(document.getElementById("journal")!.textContent!);

export const chapters = [
  ["/", "Cover"],
  ["/about", "About"],
  ["/events", "Events"],
  ["/council", "Council"],
  ["/blogs", "Journal"],
  ["/achievements", "Achievements"],
];
export type Entry = { title: string; meta: string; path: string; art?: string };
export type Page = {
  title: string;
  section: string;
  art?: string;
  artAlt?: string;
  redirect?: string;
  intro?: string;
  summary?: string;
  meta?: string;
  entries?: Entry[];
  text?: string;
  links?: [string, string][];
  gallery?: string[];
  facets?: Record<string, string[]>;
  stamp?: string;
  date?: number;
  post?: (typeof blogPosts)[number];
  event?: (typeof events)[number];
  profile?: {
    number: number;
    year?: string;
    department?: string;
    bio: string;
    roles: string[];
    skills?: string[];
    achievements?: string[];
    headline?: string;
  };
};
export function artUrl(art?: string) {
  if (!art) return;
  return art.startsWith("/") ? art : "/print/" + art + ".webp";
}
const join = (...parts: (string | undefined)[]) =>
  parts.filter(Boolean).join("\n\n");
const list = (name: string, items?: string[]) =>
  items?.length
    ? "### " + name + "\n" + items.map((x) => "• " + x).join("\n")
    : "";
const contacts: [string, string][] = [
  ["Email", "mailto:" + siteConfig.socials.email],
  ["GitHub", siteConfig.socials.github!],
  ["Instagram", siteConfig.socials.instagram!],
  ["LinkedIn", siteConfig.socials.linkedin!],
];
export const pages: Record<string, Page> = {
  "/": {
    title: "Cover",
    section: "/",
    art: "/print/home-cover.jpeg",
    artAlt: "Sketch collage of VNIT Nagpur and students coding and learning together.",
  },
  "/about": {
    title: "The coding club of VNIT Nagpur",
    section: "/about",
    art: "09",
    artAlt: "Students working at computers in a VNIT lab.",
    meta: `About SyntaX · Est. ${siteConfig.establishedYear}`,
    text: join(
      "SyntaX brings together students from every department at VNIT Nagpur. We meet to write software for campus, practise for programming contests and explore artificial intelligence.",
      "### Building for campus",
      "An event portal for a student club is a good place to start. Members work together on everything from the first interface sketch to the code that handles registrations.",
      "### Competitive programming",
      "Solve problems against the clock, then compare approaches with teammates. Members practise on Codeforces and AtCoder and train for ICPC regionals.",
      "### Artificial intelligence",
      "Our workshops explore how language models work and what happens when you connect them to real information, like course material from VNIT.",
      "### Getting involved",
      "Come to a workshop or a coding contest. For recruitment dates or project ideas, get in touch with the council.",
    ),
    links: [["Browse events", "/events"], ...contacts],
  },
  "/events": {
    title: "Events",
    section: "/events",
    art: "03",
    intro: "Coding contests, hands-on workshops and long nights at SynHack.",
    entries: [],
  },
  "/blogs": {
    title: "Journal",
    section: "/blogs",
    intro:
      "Students explain the ideas behind their code, from segment trees to campus websites.",
    entries: [],
  },
  "/achievements": {
    title: "Achievements",
    section: "/achievements",
    intro:
      "Competitions, open-source contributions, and projects built for VNIT.",
    entries: [],
  },
  "/alumni": {
    title: "Alumni",
    section: "/alumni",
    intro:
      "Former members on the work they do today and the people they met at SyntaX.",
    entries: [],
    links: [
      [
        "Share your story",
        "mailto:syntax.vnit@gmail.com?subject=SyntaX%20Alumni%20Story",
      ],
    ],
  },
};
function story(
  section: string,
  path: string,
  title: string,
  meta: string,
  art: string | undefined,
  text: string,
  links?: [string, string][],
  cardArt = art,
) {
  pages[section].entries!.push({ title, meta, art: cardArt, path });
  pages[path] = { title, section, meta, art, text, links };
}
const eventImageAlt: Partial<Record<string, string>> = {
  "synhack-2027": "X-ray moth with violet and magenta scan windows.",
  "gemini-ai-session-2026": "Students watching a presentation in a VNIT lecture hall.",
  "web-development-workshop-2026": "A presenter speaking to students in a VNIT classroom.",
  "synhack-2025": "A group portrait from SynHack 2025.",
  "competitive-programming-workshop-2025": "Students seated in a VNIT lecture hall.",
};
const eventPhotos: Partial<Record<string, string[]>> = {
  "gemini-ai-session-2026": ["photo-4.jpg", "photo-2.jpg", "photo-3.png"],
  "web-development-workshop-2026": ["photo-4.jpg", "photo-1.jpg", "photo-2.jpg"],
  "synhack-2025": ["photo-2.jpg", "photo-1.jpg", "photo-3.jpg"],
  "competitive-programming-workshop-2025": ["photo-2.jpg", "photo-3.jpg", "photo-4.jpg"],
};
const eventCardArt: Partial<Record<string, string>> = {
  "code-clash-2026": "events/code-clash-2026-card",
  "gemini-ai-session-2026": "events/gemini-ai-session-2026-card",
  "web-development-workshop-2026": "events/web-development-workshop-2026-card",
  "synhack-2025": "events/synhack-2025-card",
  "competitive-programming-workshop-2025": "events/competitive-programming-workshop-2025-card",
};
events.forEach((e) => {
  const path = "/events/" + e.slug;
  const flagship = e.slug === "synhack-2027";
  const [coverPhoto, ...gallery] = (eventPhotos[e.slug] ?? []).map(
    (file) => `/images/events/${e.slug}/${file}`,
  );
  story(
    "/events",
    path,
    e.title,
    e.category + " · " + e.date,
    flagship ? "events/synhack-2027" : coverPhoto,
    join(
      e.venue,
      e.description,
      list("Highlights", e.highlights),
      list("Takeaways", e.takeaways),
      list("Prerequisites", e.prerequisites),
    ),
    e.instagramUrl ? [["Instagram", e.instagramUrl]] : [],
    eventCardArt[e.slug],
  );
  const page = pages[path];
  page.summary = e.summary;
  page.artAlt = eventImageAlt[e.slug];
  page.event = e;
  if (flagship) page.redirect = "/synhack";
  page.stamp = {
    upcoming: "Upcoming",
    open: "Registration open",
    closed: "Registration closed",
    completed: "Past",
  }[e.status];
  page.facets = {
    Status: [page.stamp],
    Category: [e.category],
    Year: [String(e.year)],
  };
  page.date =
    Date.parse(e.startsAt || e.date.split(" · ")[0].split("–").pop()!) ||
    Date.UTC(e.year, 0);
  if (gallery.length) page.gallery = gallery;
  if (e.status === "open" && e.registrationUrl)
    (page.links ??= []).unshift(["Register", e.registrationUrl]);
});
for (const post of blogPosts) {
  const path = "/blogs/" + post.slug;
  story(
    "/blogs",
    path,
    post.title,
    post.author + " · " + post.minutes + " min read",
    post.cardArt ?? post.art,
    join(post.published, post.summary),
  );
  const page = pages[path];
  page.artAlt = post.cardArt ? undefined : post.coverAlt;
  page.summary = post.summary;
  page.post = post;
  page.date = Date.parse(post.published);
  page.facets = {
    Topic: [post.category],
    Author: [post.author],
    Year: [String(new Date(page.date).getUTCFullYear())],
    Tag: post.tags,
  };
}
alumniStories.forEach((a, i) => {
  const path = "/alumni/" + a.id;
  const meta = a.currentRole + " · " + a.currentOrg;
  pages["/alumni"].entries!.push({
    title: a.name,
    meta: "Class of " + a.graduationYear + " · " + a.currentRole,
    path,
  });
  pages[path] = {
    title: a.name,
    section: "/alumni",
    meta,
    date: Date.UTC(Number(a.graduationYear), 0),
    summary: a.currentRole + " · " + a.currentOrg,
    facets: {
      Batch: [a.graduationYear],
      Company: [a.currentOrg],
      Department: [a.department],
      Role: [a.currentRole],
    },
    profile: {
      number: i + 1,
      year: a.graduationYear,
      department: [a.department, a.location].filter(Boolean).join(" · "),
      bio: "“" + a.quoteOrUpdate + "”",
      roles: a.careerPath,
    },
    links: Object.entries({
      LinkedIn: a.linkedinUrl,
      GitHub: a.githubUrl,
    }).filter(([, v]) => v) as [string, string][],
  };
});
export const years = councilYears.map((c) => c.academicYear);
// Editorial headlines are kept separate from members’ own words.
const headlines: Record<string, string> = {
  "Aritra-Sarkar": "The chemistry of learning together",
  Hrushikesh: "From real-time systems to everyday tools",
  "Ayush-Kumar": "Keeping it simple, even on the curves",
  Sangram: "What goes on behind a fast website?",
  "Aditya-Sahu": "How machines learn to see",
  "Harshit-Raj": "A little curiosity goes a long way",
  "bhanu-prakash": "Building for the web and teaching others how",
  "Swanand-Dhere": "From ICPC to two million Android users",
  Srikar: "Thinking several moves ahead",
  Vaidehi: "Learning to lead by making room for others",
  "Shivam-Raj": "How the pieces of a full stack fit together",
  "Dinkar-kumar": "Where software meets the circuit board",
  "Akash-Chincholkar": "The budget behind a campus hackathon",
  "Luv-Neekhra": "A coding community across departments",
  "Aryan-Gupta": "From expense splitting to campus scheduling",
};
const councilArt = (slug: string) =>
  slug === "Omkar-More"
    ? "curiosity"
    : headlines[slug]
      ? "people/" + slug
      : "art2";
for (const council of councilYears) {
  const path = "/council/" + council.academicYear;
  pages[path] = {
    section: "/council",
    title: "Council",
    art: "art2",
    intro: "Meet the students behind SyntaX in " + council.academicYear + ".",
    entries: getEnrichedCouncil(council).map(({ person, role }) => {
      return {
        title: person.name,
        meta: role,
        path: "/people/" + person.slug,
        art: councilArt(person.slug),
      };
    }),
  };
  if (council.isCurrent) pages["/council"] = pages[path];
}
people.forEach((p, i) => {
  const roles = councilYears.flatMap((c) =>
    c.roles
      .filter((r) => r.personSlug === p.slug)
      .map((r) => r.role + " · " + c.academicYear),
  );
  pages["/people/" + p.slug] = {
    title: p.name.trim(),
    section: "/council",
    art: councilArt(p.slug),
    meta: roles[0] || p.roleCurrent,
    profile: {
      number: i + 1,
      year: p.batch,
      department: p.department,
      bio: p.bio,
      roles: roles.slice(1),
      headline: headlines[p.slug],
      skills: p.skills,
      achievements: p.achievements,
    },
    links: Object.entries(p.socials)
      .filter(([, url]) => url?.startsWith("https://"))
      .map(([name, url]) => [
        ({ github: "GitHub", linkedin: "LinkedIn" } as Record<string, string>)[
          name
        ] || name,
        url!.trim(),
      ]),
  };
});
pages["/contents"] = {
  title: "Contents",
  section: "/contents",
  art: "03",
  intro: `SyntaX · VNIT Nagpur · Est. ${siteConfig.establishedYear}`,
  entries: chapters.map(([path, title], i) => ({
    path,
    title,
    meta: `Section [${i}]`,
    art: path === "/" ? "ink0" : pages[path].art,
  })),
  links: contacts,
};
