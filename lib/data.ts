export const siteConfig = {
  name: "Yasar Ameen H N",
  role: "AI Engineer Intern",
  company: "SaaviGenAI LLP",
  location: "Bengaluru, India",
  email: "yasarameenhnise2025@gmail.com",
  phone: "+91 7022388449",
  github: "https://github.com/yasarameenhn",
  linkedin: "https://www.linkedin.com/in/yasar-ameen-965385201",
  resumeUrl: "/resume.pdf",
};

export const navLinks = [
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Education", href: "#education" },
  { label: "Contact", href: "#contact" },
];

export const heroContent = {
  availability: "Open to AI / ML engineering roles",
  heading: "Yasar Ameen H N",
  roleLine: "AI Engineer Intern at SaaviGenAI LLP",
  description:
    "I build agentic AI systems and RAG pipelines with LangChain, LangGraph, FastAPI and React. OmniMind, my latest project, routes tools across agents, retrieves from Pinecone and ships behind a FastAPI backend with a React front end.",
  primaryCta: { label: "View Projects", href: "#projects" },
  secondaryCta: { label: "Download Resume", href: siteConfig.resumeUrl },
  facts: [
    { label: "Now", value: "SaaviGenAI LLP" },
    { label: "Based in", value: "Bengaluru, India" },
    { label: "Education", value: "B.E. Information Science, 2025" },
  ],
  scrollHint: "Scroll for experience",
};

export const aboutContent = {
  label: "05 / ABOUT",
  heading: "About",
  bio: "Information Science engineer (2025) based in Bengaluru. I build agentic AI systems, RAG pipelines and full-stack AI applications end to end: LangChain and LangGraph for orchestration, FastAPI and REST for the backend, React for the interface, Pinecone and other vector stores for retrieval. I am currently an AI Engineer Intern at SaaviGenAI LLP.",
  focusAreas: [
    "Agentic AI Systems",
    "RAG Pipelines",
    "Full-Stack AI Apps",
    "Prompt Engineering",
  ],
  certifications: [
    "Get Started with AI Agent Development on Azure - Microsoft Learn",
    "Introduction to Generative AI and Agents - Microsoft Learn",
    "Introduction to AI Concepts - Microsoft Learn",
    "Java Basic - HackerRank",
    "SQL Basic, Intermediate, Advanced - HackerRank",
  ],
};

export type SkillGroup = {
  category: string;
  items: string[];
};

export const skills: SkillGroup[] = [
  {
    category: "Languages & frameworks",
    items: [
      "Python",
      "Java",
      "SQL",
      "JavaScript (basic)",
      "LangChain",
      "LangGraph",
      "HuggingFace",
      "LlamaIndex",
      "Scikit-learn",
      "TensorFlow (introductory)",
    ],
  },
  {
    category: "Generative AI",
    items: [
      "LLMs",
      "RAG pipelines",
      "Multi-agent systems",
      "Prompt engineering",
      "Gemini API",
      "Gemini Vision API",
      "NLP",
      "Agent evaluation",
    ],
  },
  {
    category: "Backend & frontend",
    items: [
      "FastAPI",
      "REST APIs",
      "React 18",
      "Vite",
      "TailwindCSS",
      "Streamlit",
      "Pydantic",
    ],
  },
  {
    category: "Data & vector stores",
    items: ["Pandas", "MySQL", "Pinecone", "FAISS", "Chroma", "Qdrant (conceptual)"],
  },
  {
    category: "Cloud & DevOps",
    items: [
      "Microsoft Azure AI",
      "AWS Bedrock",
      "GCP (basic)",
      "Docker",
      "Git",
      "CI/CD",
      "Linux",
    ],
  },
  {
    category: "AI safety & engineering practice",
    items: [
      "PII filtering",
      "Guardrails",
      "Prompt versioning",
      "Decision-trace documentation",
      "ESP32 / IoT",
    ],
  },
];

export const skillsContent = {
  label: "03 / SKILLS",
  heading: "Tech Stack",
  subtitle:
    "What I have used in projects and internships. Where a skill is early-stage, I have marked it rather than listed it flat.",
};

export type Experience = {
  role: string;
  company: string;
  period: string;
  current?: boolean;
  summary?: string;
  technologies: string[];
  highlights: string[];
};

export const experience: Experience[] = [
  {
    role: "AI Engineer Intern",
    company: "SaaviGenAI LLP · Bengaluru",
    period: "Aug 2026 – Present",
    current: true,
    summary:
      "AI-security startup. Its platform, SaaviAIDR (AI Detection and Response), discovers, monitors and secures AI agents, covering prompts, responses and tool calls across Claude, Codex, Gemini and n8n, with detections mapped to the OWASP LLM Top 10 and MITRE ATLAS.",
    technologies: ["LLM agents", "Python", "RAG", "Prompt engineering"],
    highlights: [],
  },
  {
    role: "Java Developer Intern",
    company: "Codegnan Destination",
    period: "Feb 2025 – May 2025",
    technologies: ["Java", "OOP"],
    highlights: [
      "Applied OOP principles including inheritance, encapsulation, and polymorphism to build modular Java applications.",
      "Built a quiz application with scoring logic, lifelines, edge-case handling, and clean code structure.",
    ],
  },
  {
    role: "Data Science Intern",
    company: "YHills · Bengaluru",
    period: "Feb 2024 – Mar 2024",
    technologies: ["Python", "Pandas", "SQL"],
    highlights: [
      "Collected, cleaned, and preprocessed datasets of over 100,000 rows for ML pipeline readiness.",
      "Automated repetitive data cleaning and feature engineering tasks.",
      "Applied statistical analysis and visualisation to pull actionable insights out of raw datasets.",
    ],
  },
];

export const experienceContent = {
  label: "01 / EXPERIENCE",
  heading: "Experience",
  subtitle: "Three internships: AI engineering now, software and data before that.",
};

export type Education = {
  degree: string;
  institution: string;
  period: string;
  detail?: string;
};

export const education: Education[] = [
  {
    degree: "B.E. Information Science & Engineering",
    institution: "The Oxford College of Engineering, Bengaluru",
    period: "2022 – 2025",
  },
  {
    degree: "Diploma in Computer Science & Engineering",
    institution: "APS Polytechnic, Bengaluru",
    period: "2019 – 2021",
  },
];

export const educationContent = {
  label: "04 / EDUCATION",
  heading: "Education",
  subtitle: "Bengaluru, both.",
};

export type Project = {
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  link?: string;
};

export const projects: Project[] = [
  {
    title: "OmniMind",
    subtitle: "Full-stack autonomous agentic AI system",
    description:
      "An autonomous agent system built on LangChain and LangGraph with ReAct-style reasoning. Multi-agent pipelines route each question to the right tool: NL-to-SQL, web search, Wikipedia, Arxiv. RAG runs on HuggingFace embeddings with Pinecone retrieval; a FastAPI backend adds rate limiting, PII filtering and error handling; the front end is React 18, Vite and TailwindCSS.",
    tags: [
      "Python",
      "LangChain",
      "LangGraph",
      "FastAPI",
      "Pinecone",
      "HuggingFace",
      "Gemini API",
      "React",
    ],
    link: "https://github.com/yasarameenhn/omnimind",
  },
  {
    title: "AI Credit Card Expense Optimizer",
    subtitle: "Multi-agent financial analysis",
    description:
      "A multi-agent pipeline that reads financial documents and recommends where to save. A three-agent LangChain workflow handles categorisation, validation and recommendation, while Gemini Vision extracts structured data from document images. Typed Pydantic models throughout, with a Streamlit UI, downloadable reports and JSON export.",
    tags: [
      "Python",
      "LangChain",
      "Gemini Vision API",
      "Streamlit",
      "Pandas",
      "Pydantic",
    ],
    link: "https://github.com/yasarameenhn/ai-powered-credit-card-expense-optimizer",
  },
  {
    title: "Wireless Charging Vehicle",
    subtitle: "IoT EV charging prototype",
    description:
      "Led a team building an IoT-enabled wireless EV charging system: inductive charging driven by an ESP32, real-time web monitoring, vehicle motion control, failure-safe fallback logic, and offline local Wi-Fi battery monitoring.",
    tags: ["ESP32", "IoT", "Python", "Web GUI"],
  },
];

export const projectsContent = {
  label: "02 / PROJECTS",
  heading: "Projects",
  subtitle: "Three builds I can walk through end to end.",
};

export const contactContent = {
  label: "06 / CONTACT",
  heading: "Let's talk.",
  subtitle:
    "Open to AI and ML engineering roles in Bengaluru, and to conversations about agentic systems.",
};

export const footerContent = {
  text: "Yasar Ameen H N · 2026",
};
