import { asset } from "../lib/asset";
import type { Education, TimelineEntry } from "./types";

export const experience: ReadonlyArray<TimelineEntry> = [
  {
    id: "apollo247",
    title: "Senior Software Engineer (Frontend)",
    organization: "Apollo 24/7",
    period: "Nov 2020 – Present",
    location: "India",
    logo: asset("images/orgs/apollo247.webp"),
    logoAlt: "Apollo 24/7 logo",
    summary:
      "Building and scaling user-facing features across the Apollo 24/7 digital-health web platform.",
    points: [
      "Developed and maintained user-facing features for the Apollo suite of web applications.",
      "Collaborated closely with UI/UX designers to ensure seamless user experiences.",
      "Optimized web applications for maximum speed and scalability.",
    ],
    tags: ["React", "TypeScript", "Performance", "Healthcare"],
  },
  {
    id: "aspiring-minds",
    title: "Software Engineer (Frontend)",
    organization: "Aspiring Minds / SHL",
    period: "Mar 2020 – Nov 2020",
    logo: asset("images/orgs/shl.webp"),
    logoAlt: "Aspiring Minds logo",
    summary: "Worked on AMCAT, an AI-powered talent-assessment product, within the SHL ecosystem.",
    points: [
      "Led the development of AMCAT web applications, focusing on scalability.",
      "Worked with backend engineers to integrate APIs seamlessly with the frontend.",
      "Contributed to projects that were used within the SHL ecosystem.",
    ],
    tags: ["React", "API Integration", "Assessments"],
  },
  {
    id: "info-edge",
    title: "Software Engineer (Frontend)",
    organization: "Info Edge",
    period: "Jun 2018 – Feb 2020",
    logo: asset("images/orgs/infoedge.webp"),
    logoAlt: "Info Edge logo",
    summary: "Built fast, mobile-friendly web applications integrated with Info Edge services.",
    points: [
      "Built fast web apps using React, integrating with Info Edge backend services.",
      "Improved web app performance and user experience through code optimization and testing.",
      "Coordinated with the product team to implement features based on feedback.",
    ],
    tags: ["React", "Mobile Web", "Testing"],
  },
];

export const education: ReadonlyArray<Education> = [
  {
    id: "dtu",
    degree: "B.Tech, Computer Science & Engineering",
    institution: "Delhi Technological University (formerly DCE)",
    period: "2014 – 2018",
    grade: "8.87 / 10 CGPA",
    logo: asset("images/orgs/dtu.webp"),
    logoAlt: "Delhi Technological University emblem",
    summary:
      "A rigorous computer science foundation spanning theory, systems and software engineering, with a focus on practical application.",
    coursework: [
      "Data Structures",
      "Algorithms",
      "Software Engineering",
      "Operating Systems",
      "Database Management Systems",
      "Computer Networks",
      "Theory of Computation",
      "Artificial Intelligence",
    ],
    highlights: [
      "Graduated with 8.87 CGPA.",
      "Participated in hackathons and competitive programming contests.",
      "Built multiple projects using a wide range of tools and technologies.",
    ],
    links: [
      { label: "SPOJ solutions (C++)", href: "https://github.com/mnarulabuilds/SPOJ-Problems" },
      { label: "LeetCode solutions (C++)", href: "https://github.com/mnarulabuilds/LeetPro" },
    ],
  },
];
