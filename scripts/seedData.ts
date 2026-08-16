export const skills = [
  {
    id: "skill-001",
    name: "Node.js",
    category: "Backend",
  },
  {
    id: "skill-002",
    name: "TypeScript",
    category: "Language",
  },
  {
    id: "skill-003",
    name: "JavaScript",
    category: "Language",
  },
  {
    id: "skill-004",
    name: "PostgreSQL",
    category: "Database",
  },
  {
    id: "skill-005",
    name: "MongoDB",
    category: "Database",
  },
  {
    id: "skill-006",
    name: "Redis",
    category: "Database",
  },
  {
    id: "skill-007",
    name: "AWS",
    category: "Cloud",
  },
  {
    id: "skill-008",
    name: "Docker",
    category: "DevOps",
  },
  {
    id: "skill-009",
    name: "Python",
    category: "Backend",
  },
  {
    id: "skill-010",
    name: "React",
    category: "Frontend",
  },
];

export const developers = [
  {
    id: "dev-001",
    name: "Alex",
    email: "alex@example.com",
    experienceYears: 3,
    skills: [
      "skill-001", // Node.js
      "skill-002", // TypeScript
      "skill-004", // PostgreSQL
      "skill-006", // Redis
      "skill-007", // AWS
    ],
  },
  {
    id: "dev-002",
    name: "Rahul",
    email: "rahul@example.com",
    experienceYears: 4,
    skills: [
      "skill-001", // Node.js
      "skill-004", // PostgreSQL
      "skill-007", // AWS
      "skill-008", // Docker
    ],
  },
  {
    id: "dev-003",
    name: "Priya",
    email: "priya@example.com",
    experienceYears: 3,
    skills: [
      "skill-004", // PostgreSQL
      "skill-005", // MongoDB
      "skill-007", // AWS
      "skill-009", // Python
    ],
  },
  {
    id: "dev-004",
    name: "Daniel",
    email: "daniel@example.com",
    experienceYears: 5,
    skills: [
      "skill-001", // Node.js
      "skill-002", // TypeScript
      "skill-004", // PostgreSQL
      "skill-007", // AWS
      "skill-008", // Docker
    ],
  },
  {
    id: "dev-005",
    name: "Sarah",
    email: "sarah@example.com",
    experienceYears: 2,
    skills: [
      "skill-002", // TypeScript
      "skill-003", // JavaScript
      "skill-010", // React
    ],
  },
];

export const companies = [
  {
    id: "company-001",
    name: "CloudScale",
    industry: "Cloud Software",
    location: "Bangalore",
  },
  {
    id: "company-002",
    name: "RideFlow",
    industry: "Mobility",
    location: "Bangalore",
  },
  {
    id: "company-003",
    name: "DataNest",
    industry: "Data Platform",
    location: "Hyderabad",
  },
  {
    id: "company-004",
    name: "ShopSphere",
    industry: "E-commerce",
    location: "Mumbai",
  },
  {
    id: "company-005",
    name: "FinEdge",
    industry: "FinTech",
    location: "Pune",
  },
];

export const projects = [
  {
    id: "project-001",
    name: "Ride Management Platform",
    description:
      "Backend platform for managing rides, drivers and bookings.",
    developerId: "dev-001",
    companyId: "company-002",
    skills: ["skill-001", "skill-004", "skill-006"],
  },
  {
    id: "project-002",
    name: "Payment Platform",
    description:
      "Payment processing platform for financial applications.",
    developerId: "dev-002",
    companyId: "company-005",
    skills: ["skill-001", "skill-004", "skill-007"],
  },
  {
    id: "project-003",
    name: "Analytics Platform",
    description:
      "Data analytics and reporting platform.",
    developerId: "dev-003",
    companyId: "company-003",
    skills: ["skill-009", "skill-005", "skill-007"],
  },
  {
    id: "project-004",
    name: "E-commerce API",
    description:
      "Scalable backend API for an online marketplace.",
    developerId: "dev-004",
    companyId: "company-004",
    skills: [
      "skill-001",
      "skill-002",
      "skill-004",
      "skill-008",
    ],
  },
  {
    id: "project-005",
    name: "Cloud Infrastructure Service",
    description:
      "Cloud infrastructure and deployment automation platform.",
    developerId: "dev-004",
    companyId: "company-001",
    skills: [
      "skill-007",
      "skill-008",
      "skill-001",
    ],
  },
  {
    id: "project-006",
    name: "Customer Dashboard",
    description:
      "Customer-facing dashboard for SaaS users.",
    developerId: "dev-005",
    companyId: "company-001",
    skills: [
      "skill-010",
      "skill-003",
      "skill-002",
    ],
  },
  {
    id: "project-007",
    name: "Notification Service",
    description:
      "Real-time notification and messaging backend.",
    developerId: "dev-001",
    companyId: "company-002",
    skills: [
      "skill-001",
      "skill-006",
      "skill-007",
    ],
  },
  {
    id: "project-008",
    name: "Fraud Detection Service",
    description:
      "Service for detecting suspicious financial transactions.",
    developerId: "dev-003",
    companyId: "company-005",
    skills: [
      "skill-009",
      "skill-004",
      "skill-007",
    ],
  },
];

export const jobs = [
  {
    id: "job-001",
    title: "Backend Engineer",
    description:
      "Build scalable backend services.",
    location: "Bangalore",
    employmentType: "Full-time",
    companyId: "company-002",
    skills: [
      "skill-001",
      "skill-004",
      "skill-006",
      "skill-007",
    ],
  },
  {
    id: "job-002",
    title: "Senior Node.js Developer",
    description:
      "Develop high-performance Node.js services.",
    location: "Bangalore",
    employmentType: "Full-time",
    companyId: "company-001",
    skills: [
      "skill-001",
      "skill-002",
      "skill-007",
    ],
  },
  {
    id: "job-003",
    title: "Platform Engineer",
    description:
      "Build cloud infrastructure and backend platforms.",
    location: "Bangalore",
    employmentType: "Full-time",
    companyId: "company-001",
    skills: [
      "skill-007",
      "skill-008",
      "skill-001",
    ],
  },
  {
    id: "job-004",
    title: "Full Stack Developer",
    description:
      "Build frontend and backend product features.",
    location: "Mumbai",
    employmentType: "Full-time",
    companyId: "company-004",
    skills: [
      "skill-001",
      "skill-002",
      "skill-010",
    ],
  },
  {
    id: "job-005",
    title: "Cloud Backend Engineer",
    description:
      "Develop cloud-native backend services.",
    location: "Pune",
    employmentType: "Full-time",
    companyId: "company-005",
    skills: [
      "skill-001",
      "skill-007",
      "skill-008",
    ],
  },
  {
    id: "job-006",
    title: "Data Engineer",
    description:
      "Build data processing and analytics systems.",
    location: "Hyderabad",
    employmentType: "Full-time",
    companyId: "company-003",
    skills: [
      "skill-009",
      "skill-005",
      "skill-007",
    ],
  },
  {
    id: "job-007",
    title: "Node.js Engineer",
    description:
      "Build APIs and distributed backend services.",
    location: "Bangalore",
    employmentType: "Full-time",
    companyId: "company-002",
    skills: [
      "skill-001",
      "skill-006",
      "skill-007",
    ],
  },
  {
    id: "job-008",
    title: "Software Engineer",
    description:
      "Develop scalable product features.",
    location: "Mumbai",
    employmentType: "Full-time",
    companyId: "company-004",
    skills: [
      "skill-001",
      "skill-002",
      "skill-004",
    ],
  },
  {
    id: "job-009",
    title: "AWS Backend Engineer",
    description:
      "Build and operate AWS-based backend services.",
    location: "Pune",
    employmentType: "Full-time",
    companyId: "company-005",
    skills: [
      "skill-001",
      "skill-007",
      "skill-004",
    ],
  },
  {
    id: "job-010",
    title: "API Engineer",
    description:
      "Design and develop production APIs.",
    location: "Bangalore",
    employmentType: "Full-time",
    companyId: "company-001",
    skills: [
      "skill-001",
      "skill-004",
      "skill-008",
    ],
  },
];