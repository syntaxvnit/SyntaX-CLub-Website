export type SynHackStatus = 'upcoming' | 'open' | 'closed' | 'completed';

export interface SynHackWinner {
  rank: string;
  teamName: string;
  teamLeader: string;
  problemStatement?: string;
  problemDescription?: string;
}

export interface SynHackWinnerGroup {
  title: string;
  note?: string;
  winners: SynHackWinner[];
}

export interface SynHackPrizeAward {
  rank: string;
  amount: string;
  additionalRewards?: string[];
}

export interface SynHackPrizeCategory {
  title: string;
  total: string;
  awards: SynHackPrizeAward[];
}

export interface SynHackEdition {
  year: string;
  edition: string;
  theme: string;
  tagline: string;
  status: SynHackStatus;
  dates: string;
  venue: string;
  venueShort?: string;
  mode: 'In-person (VNIT Campus)' | 'Hybrid' | 'Online';
  durationHours: number;
  expectedHackerCount: number;
  prizePool: string;
  prizeCategories?: SynHackPrizeCategory[];
  registrationUrl?: string;
  registrationDeadline?: string;
  isCurrent: boolean;
  overview: string;
  tracks: Array<{
    title: string;
    description: string;
    doodleIcon: string;
    bounties?: string;
  }>;
  schedule: Array<{
    time: string;
    title: string;
    description: string;
    day: string;
  }>;
  prizes: Array<{
    rank: string;
    reward: string;
    perks: string;
  }>;
  sponsors?: Array<{
    name: string;
    tier: 'Title' | 'Gold' | 'Silver' | 'Community';
    category: string;
  }>;
  highlights?: Array<{
    metric: string;
    label: string;
  }>;
  winners?: Array<{
    track: string;
    teamName: string;
    projectTitle: string;
    description: string;
    members: string[];
  }>;
  galleryImages?: string[];
  winnerGroups?: SynHackWinnerGroup[];
}

export const synhackEditions: SynHackEdition[] = [
  {
    year: '2027',
    edition: "SynHack '27",
    theme: 'Autonomous Agents, Resilient Infrastructure & Open Web',
    tagline: '30 hours of relentless engineering at VNIT Nagpur.',
    status: 'open',
    dates: 'January 2027 (Dates Announced Shortly)',
    venue: 'Department of Computer Science & Engineering, VNIT Nagpur',
    venueShort: 'VNIT Nagpur',
    mode: 'In-person (VNIT Campus)',
    durationHours: 36,
    expectedHackerCount: 500,
    prizePool: '₹75,000',
    registrationUrl: '/register',
    registrationDeadline: 'TBA with official announcement',
    isCurrent: true,
    overview:
      "SynHack is Central India's flagship student hackathon hosted annually by SyntaX at VNIT Nagpur. It brings together over 500 ambitious builders, developers, designers, and algorithmic thinkers for 36 hours of nonstop prototyping, mentorship sessions, and technical showmanship.",
    tracks: [
      {
        title: 'Autonomous AI & Intelligent Agents',
        description:
          'Multi-agent workflows, local SLM inference, computer vision for public safety, and domain-specialized LLM tools.',
        doodleIcon: 'ai',
        bounties: 'Best Agentic Workflow Award',
      },
      {
        title: 'Decentralized & Resilient Infrastructure',
        description:
          'P2P communication networks, offline-first architectures, encrypted peer sync, and distributed storage systems.',
        doodleIcon: 'network',
      },
      {
        title: 'EdTech & Campus Modernization',
        description:
          'Next-generation institutional software, interactive pedagogy, automated lab management, and student tools.',
        doodleIcon: 'code',
      },
      {
        title: 'Open Innovation & Algorithmic Tooling',
        description:
          'Developer tools, compiler plugins, performance profilers, and creative computing solutions with no boundary.',
        doodleIcon: 'terminal',
      },
    ],
    schedule: [
      { day: 'Day 1', time: '09:00 AM', title: 'Check-in & Kit Distribution', description: 'Badge pickup, campus verification, and swag kits distribution.' },
      { day: 'Day 1', time: '11:00 AM', title: 'Opening Ceremony', description: 'Keynote address, problem statement reveal, and judging criteria overview.' },
      { day: 'Day 1', time: '12:00 PM', title: 'Hacking Begins (T=0)', description: '36-hour countdown clock starts. Mentorship desk opens.' },
      { day: 'Day 1', time: '08:00 PM', title: 'Mentorship Round 1', description: 'One-on-one architecture review with industry mentors and alumni.' },
      { day: 'Day 2', time: '02:00 AM', title: 'Midnight Coding Sprints', description: 'Caffeine, snacks, and mini algorithmic challenges.' },
      { day: 'Day 2', time: '10:00 AM', title: 'Mentorship Round 2', description: 'Progress checkpoints and live product pitch coaching.' },
      { day: 'Day 2', time: '09:00 PM', title: 'Soft Freeze & Dry Runs', description: 'Deployment checks and presentation deck submission.' },
      { day: 'Day 3', time: '00:00 AM', title: 'Hacking Concludes', description: 'Code freeze on GitHub and judging queue assignment.' },
      { day: 'Day 3', time: '10:00 AM', title: 'Live Demos & Expo', description: 'Top 15 finalist live demonstrations in front of grand jury panel.' },
      { day: 'Day 3', time: '02:00 PM', title: 'Award Ceremony', description: 'Prize distribution, trophy handover, and closing remarks.' },
    ],
    prizes: [],
    prizeCategories: [
      {
        title: 'Software Track',
        total: '₹40,000',
        awards: [
          { rank: 'First Prize', amount: '₹20,000', additionalRewards: [] },
          { rank: 'Second Prize', amount: '₹12,500', additionalRewards: [] },
          { rank: 'Third Prize', amount: '₹7,500', additionalRewards: [] },
        ],
      },
      {
        title: 'Hardware Track',
        total: '₹20,000',
        awards: [
          { rank: 'First Prize', amount: '₹10,000', additionalRewards: [] },
          { rank: 'Second Prize', amount: '₹6,000', additionalRewards: [] },
          { rank: 'Third Prize', amount: '₹4,000', additionalRewards: [] },
        ],
      },
      {
        title: 'First-Year Special Category',
        total: '₹15,000',
        awards: [
          { rank: 'First Prize', amount: '₹7,500', additionalRewards: [] },
          { rank: 'Second Prize', amount: '₹5,000', additionalRewards: [] },
          { rank: 'Third Prize', amount: '₹2,500', additionalRewards: [] },
        ],
      },
    ],
    highlights: [
      { metric: '36 hrs', label: 'Hacking Duration' },
      { metric: '500+', label: 'Expected Hackers' },
      { metric: '₹75k', label: 'Prize Pool' },
      { metric: '10+', label: 'Industry Mentors' },
    ],
  },
  {
    year: '2025',
    edition: "SynHack '25",
    theme: '30-Hour On-Campus Hackathon',
    tagline: 'Building practical solutions for real challenges within the VNIT community.',
    status: 'completed',
    dates: '8–9 November 2025',
    venue: 'VNIT Nagpur Campus · CRC, 6th Floor',
    venueShort: 'VNIT Campus · CRC 6th Floor',
    mode: 'In-person (VNIT Campus)',
    durationHours: 30,
    expectedHackerCount: 395,
    prizePool: '₹40,000',
    isCurrent: false,
    overview:
      "Held on 8–9 November 2025 at VNIT Nagpur, SynHack '25 was a 30-hour offline hackathon organised by the SyntaX Club in collaboration with the VNIT Student Council. A total of 395 students across 124 teams registered or physically reported for the event. Teams worked on practical challenges from the VNIT community and open innovation problem statements.",
    tracks: [],
    schedule: [],
    prizes: [],
    highlights: [
      { metric: '395', label: 'Students' },
      { metric: '124', label: 'Teams' },
      { metric: '100', label: 'First-Year Students' },
      { metric: '30 hrs', label: 'Hackathon Duration' },
    ],
    galleryImages: [
      '/images/synhack/2025/gallery-11.jpg',
      '/images/synhack/2025/gallery-02.jpg',
      '/images/synhack/2025/gallery-03.jpg',
      '/images/synhack/2025/gallery-04.jpg',
      '/images/synhack/2025/gallery-05.jpg',
      '/images/synhack/2025/gallery-06.jpg',
      '/images/synhack/2025/gallery-07.jpg',
      '/images/synhack/2025/gallery-08.jpg',
      '/images/synhack/2025/gallery-09.jpg',
      '/images/synhack/2025/gallery-10.jpg',
    ],
    winnerGroups: [
      {
        title: 'Overall Winners',
        note: 'The challenge assignments below are cross-referenced from the recommended-teams table in the event report.',
        winners: [
          {
            rank: '1st Place',
            teamName: 'Helloworld(printf)',
            teamLeader: 'Mann Shah',
            problemStatement: 'VNIT Learning Management System',
            problemDescription:
              'A central academic portal for students and faculty to organise study materials, support course discussions, and make learning resources easier to access.',
          },
          {
            rank: '2nd Place',
            teamName: 'CoolCoders',
            teamLeader: 'Manas Jungade',
            problemStatement: 'VNIT Learning Management System',
            problemDescription:
              'A central academic portal for students and faculty to organise study materials, support course discussions, and make learning resources easier to access.',
          },
          {
            rank: '3rd Place',
            teamName: 'Codezilla',
            teamLeader: 'AYUSH KUMAR',
            problemStatement: 'VNIT Hostel Grievance Management System',
            problemDescription:
              'A digital complaint system where hostel residents can report maintenance issues, track progress, and coordinate with administrators and workers.',
          },
          {
            rank: 'Appreciation Prize',
            teamName: 'Invictus',
            teamLeader: 'Vaidehi Koparde',
            problemStatement: 'VNIT Hostel Grievance Management System',
            problemDescription:
              'A digital complaint system where hostel residents can report maintenance issues, track progress, and coordinate with administrators and workers.',
          },
        ],
      },
      {
        title: 'First-Year Winners',
        note: 'The results slides name the teams and their leaders, but do not specify the problem statement assigned to each team.',
        winners: [
          {
            rank: '1st Place',
            teamName: 'Meta Syntech',
            teamLeader: 'Nanda Kishor',
          },
          {
            rank: '2nd Place',
            teamName: 'NeuralStack',
            teamLeader: 'Kavin Amit Bavisi',
          },
          {
            rank: '3rd Place',
            teamName: 'CodeCatalyst',
            teamLeader: 'Ankur Kumar',
          },
        ],
      },
    ],
  },
  {
    year: '2024',
    edition: "SynHack '24",
    theme: 'Intelligence Everywhere: From Microcontrollers to Cloud',
    tagline: "Central India's biggest inter-collegiate hackathon.",
    status: 'completed',
    dates: 'March 15–17, 2024',
    venue: 'Assembly Hall & CSE Labs, VNIT Nagpur',
    venueShort: 'VNIT Nagpur',
    mode: 'In-person (VNIT Campus)',
    durationHours: 36,
    expectedHackerCount: 420,
    prizePool: '₹1,20,000 Cash',
    isCurrent: false,
    overview:
      'SynHack ’24 drew over 400 developers from 45 engineering colleges across Maharashtra, Madhya Pradesh, and Chhattisgarh. Teams engineered working solutions spanning IoT hardware integrations to generative AI copilots.',
    tracks: [
      { title: 'Generative AI & Agentic Systems', description: 'Domain assistants, code generation tools, and RAG architectures.', doodleIcon: 'ai' },
      { title: 'IoT & Smart Hardware', description: 'Campus sensor grids, low-power mesh networks, and telemetry dashboards.', doodleIcon: 'network' },
      { title: 'FinTech & Secure Transactions', description: 'Fraud detection pipelines, UPI analytics, and zero-knowledge proofs.', doodleIcon: 'code' },
    ],
    schedule: [],
    prizes: [
      { rank: '1st Prize', reward: '₹50,000', perks: 'SynHack Grand Trophy' },
      { rank: '2nd Prize', reward: '₹30,000', perks: 'Runner Up Trophy' },
      { rank: '3rd Prize', reward: '₹20,000', perks: 'Special Citation' },
    ],
    highlights: [
      { metric: '450+', label: 'Registered Hackers' },
      { metric: '84', label: 'Projects Submitted' },
      { metric: '14', label: 'States Represented' },
      { metric: '100%', label: 'Working Demos' },
    ],
    winners: [
      {
        track: 'Overall Champions',
        teamName: 'Team NeuralMesh',
        projectTitle: 'MeshGuard: Zero-Infrastructure Disaster Mesh Network',
        description: 'An ad-hoc LoRa + WebAssembly peer network providing real-time location telemetry during cellular power blackouts.',
        members: ['Rohan K.', 'Aditi P.', 'Suraj T.', 'Karan V.'],
      },
      {
        track: 'Best AI Innovation',
        teamName: 'Team CodeSight',
        projectTitle: 'DiffLens: High-Precision Bug Triaging Agent',
        description: 'Static analysis AST diffing combined with local open-weights code intelligence for automated regression warnings.',
        members: ['Harshit S.', 'Tanmay J.'],
      },
    ],
  },
  {
    year: '2023',
    edition: "SynHack '23",
    theme: 'Building Solutions for Real-World Friction',
    tagline: "The inaugural edition of VNIT's flagship hackathon.",
    status: 'completed',
    dates: 'April 7–9, 2023',
    venue: 'VNIT Nagpur Campus',
    venueShort: 'VNIT Nagpur',
    mode: 'In-person (VNIT Campus)',
    durationHours: 24,
    expectedHackerCount: 250,
    prizePool: '₹75,000 Cash',
    isCurrent: false,
    overview:
      'The inaugural edition brought together 250+ VNIT and regional college developers for 24 hours of focused product building.',
    tracks: [
      { title: 'Web & Mobile Utilities', description: 'Campus productivity, social impact, and open platforms.', doodleIcon: 'code' },
      { title: 'Algorithmic Challenges', description: 'Data optimization and computational efficiency.', doodleIcon: 'terminal' },
    ],
    schedule: [],
    prizes: [],
    highlights: [
      { metric: '250+', label: 'Participants' },
      { metric: '52', label: 'Working Prototypes' },
      { metric: '24 hrs', label: 'Sprint Duration' },
    ],
  },
];

export function getCurrentSynHack(): SynHackEdition {
  return synhackEditions.find((edition) => edition.isCurrent) || synhackEditions[0];
}

export function getSynHackByYear(year: string): SynHackEdition | undefined {
  return synhackEditions.find(
    (edition) => edition.year === year || edition.edition.toLowerCase().includes(year.toLowerCase()),
  );
}
