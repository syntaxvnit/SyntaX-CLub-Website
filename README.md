# SyntaX VNIT — Official Club Website

> **Ideas into interfaces. Problems into possibilities.**  
> The official digital publication and home of **SyntaX**, the Web & App Development, Competitive Programming, and Artificial Intelligence club at **Visvesvaraya National Institute of Technology (VNIT), Nagpur, India**.

---

## 1. Architectural Philosophy

This website is designed as a **cutting-edge digital editorial publication** with a deep obsidian cyber canvas (`#07090E`), radiant electric neon cyan and purple accents (`#2ED3FE`, `#8B5CF6`), glassmorphism, interactive telemetry counters, and custom technology-universe SVG HUDs.

### Core Architecture Principles:
- **Static-First & Edge Native:** Powered by [Astro](https://astro.build) with TypeScript. All pages compile to clean, ultra-fast static HTML and CSS.
- **Zero Database & Zero Custom Backend:** Eliminates server maintenance, runtime security vulnerabilities, and database crash risks during peak traffic.
- **100% Git-Driven Content:** Every article, event, achievement, council member, and alumni record is version-controlled in Git.
- **External Form Integrations:** Event registration (SynHack) and alumni updates use external form providers (Google Forms / Tally) with responses exported to private Google Sheets for council review.
- **Authentic Brand Identity:** Features the official SyntaX VNIT logo mark and an opening video loading animation with instant skip and session storage memory.

---

## 2. Quickstart & Local Setup

### Prerequisites
- Node.js `v18.0.0` or later (tested on Node v24)
- npm `v9.0.0` or later

### Installation
```bash
# Clone the repository
git clone https://github.com/syntaxvnit/SyntaX-CLub-Website.git
cd SyntaX-CLub-Website

# Install dependencies
npm install

# Start the local development server (runs at http://localhost:4321)
npm run dev
```

### Production Build & Preview
```bash
# Validate TypeScript and compile production static bundle into /dist
npm run build

# Preview the production static output locally
npm run preview
```

---

## 3. Repository Structure

```text
SyntaX Website/
├── public/
│   ├── logo/                # Authentic SyntaX club logos (transparent & square)
│   ├── video/               # Trimmed intro animation (MP4 & WebM)
│   ├── illustrations/       # Vector references and illustrations
│   └── robots.txt           # Search engine crawler configuration
├── src/
│   ├── components/
│   │   ├── illustrations/   # Bespoke hand-drawn SVG doodles (Hero, Web, CP, AI, SynHack)
│   │   ├── layout/          # Footer and layout shell
│   │   ├── motion/          # VideoLoader with session caching & skip button
│   │   └── navigation/      # Sticky responsive Navbar with mobile drawer
│   ├── data/
│   │   ├── site.ts          # Global site metadata, navigation, socials
│   │   ├── people.ts        # Canonical member profiles & social links
│   │   ├── council.ts       # Council roles grouped by academic year
│   │   ├── synhack.ts       # SynHack hackathon configuration & editions archive
│   │   ├── events.ts        # Upcoming & completed workshops, contests
│   │   ├── achievements.ts  # Verified awards (SIH, ICPC, GSoC, Codeforces)
│   │   ├── blogs.ts         # Journal metadata and Markdown loading
│   │   └── alumni.ts        # Alumni directory & submission form configuration
│   ├── journal/            # Journal articles in Markdown
│   ├── layouts/
│   │   └── BaseLayout.astro # Base HTML layout with SEO & Open Graph tags
│   ├── pages/
│   │   ├── index.astro      # Editorial Homepage
│   │   ├── about.astro      # Club history, pillars, and thesis
│   │   ├── council/         # Council index & dynamic [year].astro pages
│   │   ├── people/          # Dynamic member profile pages [slug].astro
│   │   ├── synhack/         # SynHack flagship index & dynamic [year].astro
│   │   ├── events/          # Events directory & dynamic [slug].astro
│   │   ├── achievements.astro# Hall of Achievements
│   │   ├── blogs/           # Technical Journal & dynamic [slug].astro
│   │   ├── alumni.astro     # Alumni Network & submissions workflow
│   │   └── 404.astro        # Custom hand-drawn error page
│   └── styles/
│       ├── tokens.css       # Color variables, typography scales, shadows
│       └── global.css       # Typography, buttons, cards, responsive rules
├── astro.config.mjs         # Astro static output & sitemap configuration
├── package.json             # Scripts & dependencies
└── tsconfig.json            # Strict TypeScript configuration
```

---

## 4. Content Maintenance Guide (No Code Knowledge Required)

Most site content is maintained in `src/data/`. Journal articles are written in Markdown in `src/journal/`.

### 4.1. How to Add a Person / Council Member
Open `src/data/people.ts` and add a new entry to the `people` array:
```ts
{
  slug: "first-last",
  name: "First Last",
  department: "Computer Science & Engineering",
  batch: "2026",
  roleCurrent: "Technical Head", // Optional
  bio: "Brief approved bio written by the member...",
  socials: {
    github: "https://github.com/username", // Only include links that exist!
    linkedin: "https://linkedin.com/in/username"
  },
  skills: ["TypeScript", "Python", "Algorithms"],
  projects: [
    { title: "Project Name", description: "What it does..." }
  ],
  achievements: ["Optional award citation"]
}
```
*Note: A profile page will automatically generate at `/people/first-last`.*

### 4.2. How to Add a Council Academic Year
Open `src/data/council.ts`:
1. Add a new `CouncilYear` object to `councilYears`:
```ts
{
  academicYear: "2025-2026",
  isCurrent: true, // Mark previous year as false
  theme: "Autonomous Systems & Scale",
  tenure: "July 2025 – June 2026",
  summary: "Annual mission summary...",
  roles: [
    { personSlug: "first-last", role: "President", category: "Executive", order: 1 },
    { personSlug: "second-person", role: "Vice President", category: "Executive", order: 2 }
  ]
}
```

### 4.3. How to Configure SynHack Registration
Open `src/data/synhack.ts`:
```ts
export const synhackEditions: SynHackEdition[] = [
  {
    year: "2025",
    edition: "SynHack '25",
    // Toggle status: 'upcoming' | 'open' | 'closed' | 'completed'
    status: "open",
    // When status is 'open', paste your Google Form or Tally registration link:
    registrationUrl: "https://forms.gle/your-synhack-registration-form",
    ...
  }
];
```
- `upcoming`: Displays coming-soon badge. No active button.
- `open`: Activates the primary "Register Team Now" button directing to `registrationUrl`.
- `closed`: Informs hackers that registrations have ended.
- `completed`: Displays archived winners and results.

### 4.4. How to Configure Alumni Submissions
Open `src/data/alumni.ts`:
```ts
export const alumniConfig: AlumniFormConfig = {
  formUrl: "https://forms.gle/your-alumni-google-form",
  isFormConfigured: true, // Set to true once the form is live
  ...
};
```
#### Council Review & Publication Flow:
1. Alumnus submits the external Google Form / Tally.
2. Form responses land in a private Google Sheet accessible only to the executive council.
3. The council verifies graduation year and secures publication permission.
4. An authorized member copies the approved text into `alumniStories` in `src/data/alumni.ts`.
5. Commit and push to `main`; the site deploys automatically.

### 4.5. How to Add an Event
Open `src/data/events.ts` and append to the `events` array:
```ts
{
  slug: "my-workshop-slug",
  title: "Workshop Title",
  category: "Workshop", // 'Hackathon' | 'Workshop' | 'CP Contest' | 'AI Bootcamp'
  summary: "One-sentence summary...",
  description: "Comprehensive description...",
  date: "November 15, 2024",
  venue: "Department of CSE, VNIT",
  status: "upcoming", // or 'completed'
  highlights: ["Point 1", "Point 2"],
  takeaways: ["Skill 1", "Skill 2"],
  doodleType: "web"
}
```

### 4.6. How to Add a Journal Article

Create a `.md` file in `src/journal/`. Use a unique filename with lowercase letters, digits, and hyphens. For example, `understanding-binary-search.md` becomes `/blogs/understanding-binary-search`. The next site build adds it to the Journal automatically.

#### Write the article

Put YAML front matter between the two `---` lines at the top, then write the article in Markdown. The title, author, publication date, and article body are required. Keep the date in quotes. The site calculates reading time from the body and uses the publication date to order articles. The date does not schedule a release.

```markdown
---
title: "Understanding Binary Search"
author: "Author Name"
published: "2027-01-01"
category: Algorithms
summary: "How binary search narrows a sorted list."
tags: [Algorithms, Search]
cover: binary-search-cover.webp
cardCover: binary-search-card.webp
coverAlt: "A sorted array split at its midpoint."
---

## How it works

Binary search compares the target with the middle element of a sorted array.

![A sorted array with the midpoint and the right half highlighted](/print/journal/binary-search/midpoint.png)

*Figure 1. When the target is larger than the midpoint value, search the right half.*
```

To start from a form, open the [Journal editor](tools/journal.html) in a browser and choose **Export Markdown**. Move the exported file into `src/journal/`. Add `cardCover` and any cover credits in the exported file.

#### Add images

| Image | Where to save it | How to reference it |
| --- | --- | --- |
| Main cover below the article byline | `public/print/binary-search-cover.webp` | Set `cover: binary-search-cover.webp` and describe the image in `coverAlt`. |
| Journal card cover | `public/print/binary-search-card.webp` | Set `cardCover: binary-search-card.webp`. If omitted, the card uses `cover`. |
| Diagram or screenshot inside the article | `public/print/journal/binary-search/midpoint.png` | Insert `![Descriptive alt text](/print/journal/binary-search/midpoint.png)` where the image should appear. |

Both cover files are optional. Save covers directly in `public/print/` as WebP files and use filenames in the front matter. Card images fill their slots, so keep important details near the center. Wide or detailed diagrams work best in the article. For a sourced article cover, set `coverCredit` to the creator’s name, `coverSource` to the HTTPS source page, and `coverLicense` to the HTTPS license page when applicable.

Inline images can use PNG, JPEG, or WebP. Use a URL starting with `/print/` for images stored in `public/print/`. Describe what the image shows in its alt text. For a visible caption, add a separate italic paragraph below the image, as in the example.

#### Preview and publish

From the repository root, run `npm run dev` and open `http://localhost:4321/blogs`. Check the Journal card, the article cover, and every inline image. Then verify the production build.

```bash
npm run build
node tools/check-journal.mjs
```

Commit the Markdown file and its image assets together so the next deployment includes both.

### 4.7. How to Add an Achievement
Open `src/data/achievements.ts` and append to `achievements`:
```ts
{
  id: "sih-2024",
  title: "Smart India Hackathon 2024 Finalist",
  academicYear: "2024-2025",
  date: "December 2024",
  competition: "Smart India Hackathon",
  recipientOrTeam: "Team SyntaX",
  award: "National Finalist",
  category: "Hackathon",
  description: "What the team achieved...",
  tags: ["SIH", "Hackathon"]
}
```

---

## 5. Deployment Guide

### Deploying to Vercel (Recommended)
1. Push this repository to GitHub under the `syntaxvnit` organization.
2. Log into [Vercel](https://vercel.com) using the club GitHub account.
3. Click **Add New Project** and import `SyntaX-CLub-Website`.
4. Vercel automatically detects **Astro**:
   - Framework Preset: `Astro`
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Click **Deploy**. Any future commits to `main` will automatically build and publish!

### Deploying to GitHub Pages
If deploying via GitHub Pages:
1. In `astro.config.mjs`, update `site` to `https://syntaxvnit.github.io`.
2. Add a standard Astro GitHub Actions workflow `.github/workflows/deploy.yml`.

---

## 6. Handover & Council Account Transition Checklist

When transferring ownership to a new academic year council:
1. **GitHub Org Access:** Grant `Admin` rights on the `syntaxvnit/SyntaX-CLub-Website` repository to the incoming President and Technical Head.
2. **Form Ownership:** Transfer ownership of the SynHack Google Form and Alumni Google Form to the incoming council Gmail address (`syntax.vnit@gmail.com`).
3. **Response Spreadsheets:** Ensure the incoming council has editor permissions on the private Google Sheets storing form responses.
4. **Vercel / Hosting:** Add incoming leads as team members on the hosting provider dashboard.
5. **Update Current Council:** Edit `src/data/council.ts` to mark the new academic session as `isCurrent: true`.

---

## 7. License

Built with pride by the student engineers of **SyntaX VNIT**.  
Licensed under the [MIT License](LICENSE).
