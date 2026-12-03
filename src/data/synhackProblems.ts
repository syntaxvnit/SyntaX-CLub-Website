export interface SynHackProblemStatement {
  number: number;
  title: string;
  description: string;
  sponsor?: string;
}

export const synhackProblemStatements: SynHackProblemStatement[] = [
  {
    number: 1,
    title: "VNIT Girls' Safety App – Smart Campus Safety & Wellness System",
    description:
      'Build a discreet campus safety app with SOS alerts, live location sharing, QR-based check-ins, and direct coordination with wardens and security.',
  },
  {
    number: 2,
    title: 'VNIT Hostel Grievance Management System',
    description:
      'Give hostel residents one place to report issues and track progress while administrators assign work and maintenance staff submit resolution updates.',
  },
  {
    number: 3,
    title: 'VNIT Learning Management System',
    description:
      'Create a centralized VNIT portal where faculty manage course resources and students access materials, track progress, discuss doubts, and learn.',
  },
  {
    number: 4,
    title: 'VNIT Guest House Booking and Approval Management System',
    description:
      'Digitize room requests, faculty approvals, payments, availability, and booking updates across VNIT guest houses.',
  },
  {
    number: 5,
    title: 'VNIT E-Vehicle Ride App – Campus Ride-Sharing and Smart Mobility System',
    description:
      'Build a verified-user, campus-only EV ride platform with on-demand requests, live vehicle tracking, driver tools, and digital payments.',
  },
  {
    number: 6,
    title: 'Open Innovation Challenge',
    description:
      'Create a production-ready solution to a real-world problem of your choice. Focus on innovation, usability, and scalability across any suitable technology domain.',
    sponsor: 'Club Alumni',
  },
  {
    number: 7,
    title: 'Smart Profile Matching Engine',
    description:
      'Build a profile-matching engine where users assign weights to criteria such as location, experience, and technologies to rank profiles by a composite relevance score.',
    sponsor: 'RedString',
  },
];
