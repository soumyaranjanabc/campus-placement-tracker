// Curated seed data for Phase 3 (Placement Tracker + Study Material).
//
// The company roster, packages, and eligibility figures are realistic
// approximations of common Indian campus-recruitment patterns — not scraped
// from a single source — since no Kaggle dataset publishes live company
// drive listings. The Kaggle "Factors Affecting Campus Placement" dataset
// (215 real student records) is imported separately into PlacementRecord
// for the analytics view; see seed.js.
//
// Study material URLs below were verified to be real, live pages (mostly
// GeeksforGeeks company-prep hubs + IndiaBix) at the time this was written.
// Admins can add/edit/remove resources any time from /admin/study-material.

const COMPANIES = [
  {
    name: "TCS",
    logoEmoji: "🔷",
    sector: "IT Services",
    website: "https://www.tcs.com",
    description: "India's largest IT services company, hiring through the TCS NQT across Ninja, Digital and Prime tracks.",
    minCgpa: 6.0,
    keywords: ["java", "sql", "data structures", "algorithms", "problem solving", "communication", "agile", "unit testing", "oop"],
    drives: [
      { role: "Ninja - Assistant System Engineer", ctcLpa: 3.6, eligibleBranches: ["CSE", "IT", "ECE", "EEE", "Mech"], offsetDays: 21, durationDays: 10 },
      { role: "Digital - Software Engineer", ctcLpa: 7.0, eligibleBranches: ["CSE", "IT"], offsetDays: -30, durationDays: 7, closed: true },
    ],
    studyMaterial: [
      { title: "TCS Placement Preparation (GeeksforGeeks)", type: "ARTICLE", url: "https://www.geeksforgeeks.org/interview-experiences/tcs-placement-preparation/", description: "Aptitude papers, coding questions and interview rounds specific to TCS NQT." },
      { title: "TCS NQT Prep Guide 2026", type: "ARTICLE", url: "https://www.geeksforgeeks.org/interview-prep/tcs-nqt-preparation-guide-2026-videos-mcqs-questions-bank/", description: "Structured coverage of aptitude, verbal and coding sections for the NQT." },
      { title: "IndiaBix Aptitude Practice", type: "PRACTICE", url: "https://www.indiabix.com/", description: "Free topic-wise aptitude and reasoning practice questions." },
    ],
  },
  {
    name: "Infosys",
    logoEmoji: "🔵",
    sector: "IT Services",
    website: "https://www.infosys.com",
    description: "Global IT services and consulting major, recruiting via InfyTQ and the Infosys Certification exam.",
    minCgpa: 6.0,
    keywords: ["java", "python", "sql", "aptitude", "communication", "teamwork", "software development lifecycle", "debugging"],
    drives: [
      { role: "Systems Engineer", ctcLpa: 3.6, eligibleBranches: ["CSE", "IT", "ECE", "EEE"], offsetDays: 14, durationDays: 7 },
    ],
    studyMaterial: [
      { title: "Company Wise Interview Preparation Hub", type: "ARTICLE", url: "https://www.geeksforgeeks.org/gfg-academy/company-preparation/", description: "GeeksforGeeks' roundup of prep articles, problems and videos across companies including Infosys." },
      { title: "IndiaBix Aptitude Practice", type: "PRACTICE", url: "https://www.indiabix.com/", description: "Free topic-wise aptitude and reasoning practice questions." },
    ],
  },
  {
    name: "Wipro",
    logoEmoji: "🟣",
    sector: "IT Services",
    website: "https://www.wipro.com",
    description: "IT services and consulting company hiring through WILP and Elite/Turbo hiring tracks.",
    minCgpa: 6.0,
    keywords: ["c++", "java", "cloud", "networking", "operating systems", "dbms", "communication", "problem solving"],
    drives: [
      { role: "Project Engineer", ctcLpa: 3.5, eligibleBranches: ["CSE", "IT", "ECE", "EEE", "Mech", "Civil"], offsetDays: 40, durationDays: 10 },
    ],
    studyMaterial: [
      { title: "Company Interview Corner", type: "ARTICLE", url: "https://www.geeksforgeeks.org/interview-experiences/company-interview-corner/", description: "Interview experiences and prep articles organized by company." },
      { title: "IndiaBix Aptitude Practice", type: "PRACTICE", url: "https://www.indiabix.com/", description: "Free topic-wise aptitude and reasoning practice questions." },
    ],
  },
  {
    name: "Accenture",
    logoEmoji: "🟢",
    sector: "IT Consulting",
    website: "https://www.accenture.com",
    description: "Global professional services company hiring for Associate Software Engineer and analyst roles.",
    minCgpa: 6.5,
    keywords: ["sql", "cloud", "javascript", "communication", "client management", "agile", "business analysis", "leadership"],
    drives: [
      { role: "Associate Software Engineer", ctcLpa: 4.5, eligibleBranches: ["CSE", "IT", "ECE"], offsetDays: 25, durationDays: 7 },
    ],
    studyMaterial: [
      { title: "Must-Do Coding Questions Company-Wise", type: "PRACTICE", url: "https://www.geeksforgeeks.org/blogs/must-coding-questions-company-wise/", description: "Curated coding questions frequently asked by top recruiters." },
    ],
  },
  {
    name: "Cognizant",
    logoEmoji: "🔶",
    sector: "IT Services",
    website: "https://www.cognizant.com",
    description: "IT services company hiring through GenC (Genesis) and GenC Next/Pro tracks.",
    minCgpa: 6.0,
    keywords: ["java", "sql", "testing", "automation", "selenium", "communication", "agile", "problem solving"],
    drives: [
      { role: "Programmer Analyst (GenC)", ctcLpa: 4.0, eligibleBranches: ["CSE", "IT", "ECE", "EEE"], offsetDays: -10, durationDays: 7, closed: true },
    ],
    studyMaterial: [
      { title: "Experienced Interview Experiences Company-Wise", type: "ARTICLE", url: "https://www.geeksforgeeks.org/experienced-interview-experiences-company-wise/", description: "Real candidate interview experiences organized by company." },
    ],
  },
  {
    name: "Capgemini",
    logoEmoji: "🟦",
    sector: "IT Consulting",
    website: "https://www.capgemini.com",
    description: "Consulting and technology services company hiring for Analyst and Senior Analyst roles.",
    minCgpa: 6.5,
    keywords: ["java", "python", "cloud", "devops", "sql", "communication", "teamwork", "agile"],
    drives: [
      { role: "Analyst - Software Engineer", ctcLpa: 4.5, eligibleBranches: ["CSE", "IT", "ECE"], offsetDays: 33, durationDays: 8 },
    ],
    studyMaterial: [
      { title: "Company Wise Interview Preparation Hub", type: "ARTICLE", url: "https://www.geeksforgeeks.org/gfg-academy/company-preparation/", description: "GeeksforGeeks' roundup of prep articles, problems and videos across companies." },
    ],
  },
  {
    name: "IBM",
    logoEmoji: "⬛",
    sector: "Technology & Consulting",
    website: "https://www.ibm.com",
    description: "Multinational technology company hiring for software developer and consulting roles.",
    minCgpa: 6.5,
    keywords: ["python", "cloud", "artificial intelligence", "machine learning", "sql", "data analysis", "linux", "apis"],
    drives: [
      { role: "Software Developer", ctcLpa: 6.0, eligibleBranches: ["CSE", "IT"], offsetDays: 18, durationDays: 7 },
    ],
    studyMaterial: [
      { title: "Must-Do Coding Questions Company-Wise", type: "PRACTICE", url: "https://www.geeksforgeeks.org/blogs/must-coding-questions-company-wise/", description: "Curated coding questions frequently asked by top recruiters." },
    ],
  },
  {
    name: "Amazon",
    logoEmoji: "🟠",
    sector: "E-commerce & Cloud",
    website: "https://www.amazon.jobs",
    description: "Hires SDE-1 interns and full-time engineers with a strong DSA + Leadership Principles interview bar.",
    minCgpa: 7.5,
    keywords: ["data structures", "algorithms", "system design", "scalability", "aws", "java", "python", "leadership principles", "distributed systems"],
    drives: [
      { role: "SDE-1 (Full Time)", ctcLpa: 12.0, eligibleBranches: ["CSE", "IT"], offsetDays: 45, durationDays: 14 },
      { role: "SDE Intern", ctcLpa: 10.0, eligibleBranches: ["CSE", "IT"], offsetDays: -45, durationDays: 10, closed: true },
    ],
    studyMaterial: [
      { title: "Amazon Interview Preparation (GeeksforGeeks)", type: "ARTICLE", url: "https://www.geeksforgeeks.org/interview-experiences/amazon-interview-preparation/", description: "Amazon's hiring process, difficulty level, and what to expect at each round — including the Leadership Principles." },
      { title: "Must-Do Coding Questions Company-Wise", type: "PRACTICE", url: "https://www.geeksforgeeks.org/blogs/must-coding-questions-company-wise/", description: "DSA questions frequently asked at Amazon and other top tech recruiters." },
    ],
  },
  {
    name: "Microsoft",
    logoEmoji: "🟦",
    sector: "Technology",
    website: "https://careers.microsoft.com",
    description: "Hires SWE and Explore intern roles with a focus on DSA, system design and CS fundamentals.",
    minCgpa: 7.5,
    keywords: ["c#", "azure", "data structures", "algorithms", "system design", ".net", "cloud", "distributed systems"],
    drives: [
      { role: "Software Engineer", ctcLpa: 18.0, eligibleBranches: ["CSE", "IT"], offsetDays: 60, durationDays: 14 },
    ],
    studyMaterial: [
      { title: "Company Wise Interview Preparation Hub", type: "ARTICLE", url: "https://www.geeksforgeeks.org/gfg-academy/company-preparation/", description: "GeeksforGeeks' roundup of prep articles, problems and videos across companies including Microsoft." },
    ],
  },
  {
    name: "Google",
    logoEmoji: "🔴",
    sector: "Technology",
    website: "https://careers.google.com",
    description: "Hires SWE interns and new grads through a rigorous DSA and system design interview process.",
    minCgpa: 7.5,
    keywords: ["algorithms", "data structures", "system design", "distributed systems", "scalability", "python", "c++", "apis", "problem solving"],
    drives: [
      { role: "Software Engineer (New Grad)", ctcLpa: 24.0, eligibleBranches: ["CSE", "IT"], offsetDays: 70, durationDays: 14 },
    ],
    studyMaterial: [
      { title: "Must-Do Coding Questions Company-Wise", type: "PRACTICE", url: "https://www.geeksforgeeks.org/blogs/must-coding-questions-company-wise/", description: "DSA questions frequently asked at Google and other top tech recruiters." },
    ],
  },
  {
    name: "Adobe",
    logoEmoji: "🟥",
    sector: "Software",
    website: "https://www.adobe.com/careers",
    description: "Hires for its Adobe University Programs — MTS and intern roles with a DSA-heavy interview bar.",
    minCgpa: 7.5,
    keywords: ["java", "c++", "data structures", "algorithms", "system design", "javascript", "ui", "problem solving"],
    drives: [
      { role: "Member of Technical Staff", ctcLpa: 16.0, eligibleBranches: ["CSE", "IT"], offsetDays: 50, durationDays: 10 },
    ],
    studyMaterial: [
      { title: "Company Interview Corner", type: "ARTICLE", url: "https://www.geeksforgeeks.org/interview-experiences/company-interview-corner/", description: "Interview experiences and prep articles organized by company, including Adobe." },
    ],
  },
  {
    name: "Goldman Sachs",
    logoEmoji: "🏦",
    sector: "Finance & Technology",
    website: "https://www.goldmansachs.com/careers",
    description: "Hires technology analysts combining strong CS fundamentals with financial-domain awareness.",
    minCgpa: 7.5,
    keywords: ["java", "python", "sql", "data structures", "algorithms", "finance", "analytical skills", "system design"],
    drives: [
      { role: "Technology Analyst", ctcLpa: 15.0, eligibleBranches: ["CSE", "IT", "ECE"], offsetDays: 55, durationDays: 10 },
    ],
    studyMaterial: [
      { title: "Experienced Interview Experiences Company-Wise", type: "ARTICLE", url: "https://www.geeksforgeeks.org/experienced-interview-experiences-company-wise/", description: "Real candidate interview experiences organized by company, including Goldman Sachs." },
    ],
  },
];

module.exports = COMPANIES;
