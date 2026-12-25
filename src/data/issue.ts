import { events } from "./events";
import type { journal } from "./blogs";
import { achievements } from "./achievements";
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
  ["/alumni", "Alumni"],
];
export type Entry = { title: string; meta: string; path: string; art: string };
export type Page = {
  title: string;
  section: string;
  art: string;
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
  "/": { title: "Cover", section: "/", art: "cover" },
  "/about": {
    title: "The coding club of VNIT Nagpur",
    section: "/about",
    art: "ink0",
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
    art: "art0",
    intro: "Coding contests, hands-on workshops and long nights at SynHack.",
    entries: [],
  },
  "/blogs": {
    title: "Journal",
    section: "/blogs",
    art: "art1",
    intro:
      "Students explain the ideas behind their code, from segment trees to campus websites.",
    entries: [],
  },
  "/achievements": {
    title: "Achievements",
    section: "/achievements",
    art: "art3",
    intro:
      "Competition results, hackathon projects and open-source contributions.",
    entries: [],
  },
  "/alumni": {
    title: "Alumni",
    section: "/alumni",
    art: "07",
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
  art: string,
  text: string,
  links?: [string, string][],
) {
  pages[section].entries!.push({ title, meta, art, path });
  pages[path] = { title, section, meta, art, text, links };
}
const artwork: Record<string, string> = {
  "synhack-2027": "03",
  "code-clash-2026": "art0",
  "gemini-ai-session-2026": "art1",
  "web-development-workshop-2026": "ink2",
  "synhack-2025": "03",
  "competitive-programming-workshop-2025": "ink7",
  "sih-2023-finalists": "art3",
  "icpc-amritapuri-2023": "ink7",
  "gsoc-2023-selection": "ink1",
  "central-india-hackathon-2024": "pal11",
  "codeforces-candidate-masters": "pal4",
  "hacktoberfest-vnit-super-chapter": "ink8",
  "siddharth-rao": "ink6",
  "varun-gupta": "varun-gupta",
  "megha-bose": "ink1",
  "arjun-shukla": "ink8",
};
const photos = Object.keys(
  import.meta.glob("/public/images/events/*/photo-*.{jpg,png,webp}", {
    query: "?url",
  }),
);
events.forEach((e) => {
  const path = "/events/" + e.slug;
  story(
    "/events",
    path,
    e.title,
    e.category + " · " + e.date,
    artwork[e.slug] || "art0",
    join(
      e.venue,
      e.description,
      list("Highlights", e.highlights),
      list("Takeaways", e.takeaways),
      list("Prerequisites", e.prerequisites),
    ),
    e.instagramUrl ? [["Instagram", e.instagramUrl]] : [],
  );
  pages[path].summary = e.summary;
  const page = pages[path];
  page.event = e;
  if (e.slug === "synhack-2027") page.links = [["Explore SynHack ↗", "/synhack"]];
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
  const gallery = photos
    .filter((f) => f.startsWith("/public/images/events/" + e.slug + "/"))
    .map((f) => f.slice(7));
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
    post.art,
    join(post.published, post.summary),
  );
  const page = pages[path];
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
for (const a of achievements) {
  const path = "/achievements/" + a.id;
  story(
    "/achievements",
    path,
    a.title,
    a.category + " · " + a.date,
    artwork[a.id] || "art3",
    join(a.recipientOrTeam, a.description, a.impactMetrics, a.tags.join(" · ")),
    a.link ? [["Read more", a.link]] : [],
  );
  const page = pages[path];
  page.summary = a.award;
  page.date = Date.parse(a.date) || 0;
  page.facets = {
    Category: [a.category],
    Year: [a.date.match(/\d{4}/)?.[0] || a.date],
    Recipient: [a.recipientOrTeam],
    Competition: [a.competition],
  };
}
alumniStories.forEach((a, i) => {
  const path = "/alumni/" + a.id;
  const meta = a.currentRole + " · " + a.currentOrg;
  const art = artwork[a.id] || "ink6";
  pages["/alumni"].entries!.push({
    title: a.name,
    meta: "Class of " + a.graduationYear + " · " + a.currentRole,
    path,
    art,
  });
  pages[path] = {
    title: a.name,
    section: "/alumni",
    art,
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
  "Pratk-Nawale": "A closer look at artificial intelligence",
  "Shresth-Verma": "Setting a course for student code reviews",
  "Pratik-Jha": "How a team learns to review code",
  "Deepak-Jalan": "Balancing the books and the backend",
  "Bhupendra-Tiwari": "The architecture behind a shared codebase",
  "Yash-Goyal": "Bringing the coding community together",
  "Aryan-Dwivedi": "From shared repositories to distributed systems",
  "Smit-Gharat": "Keeping a student coding club running",
  "Om-Kharat": "Where code meets campus life",
  "Ansh-Dalal": "Behind the pages we browse",
  Vaidehi: "Learning to lead by making room for others",
  Harshada: "The backend in your pocket",
  Sakshi: "The work behind the scenes",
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
    art: pages[path].art,
  })),
  links: contacts,
};
