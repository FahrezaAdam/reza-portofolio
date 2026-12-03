export const navItems = [
  { id: "hero", label: "Home" },
  { id: "profile", label: "Profile" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export const coursework = [
  "Web & Mobile Programming",
  "API Interface",
  "Database Systems",
  "SQL",
  "Software Analysis & Design",
];

export const skillGroups = [
  {
    title: "Languages",
    items: [
      { name: "JavaScript", icon: "javascript" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Dart", icon: "dart" },
      { name: "C#", icon: "csharp" },
      { name: "PHP", icon: "php" },
      { name: "Python", icon: "python" },
    ],
  },
  {
    title: "Frameworks & Libraries",
    items: [
      { name: "Flutter", icon: "flutter" },
      { name: "Node.js", icon: "nodedotjs" },
      { name: "Express.js", icon: "express" },
      { name: "Laravel", icon: "laravel" },
      { name: "React", icon: "react" },
      { name: "Next.js", icon: "nextdotjs" },
    ],
  },
  {
    title: "Databases & Cloud",
    items: [
      { name: "MySQL", icon: "mysql" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "Firebase", icon: "firebase" },
      { name: "Supabase", icon: "supabase" },
      { name: "NeonDB", icon: "neon" },
    ],
  },
  {
    title: "Tools & Others",
    items: [
      { name: "Git", icon: "git" },
      { name: "REST API", icon: "api" },
      { name: "MQTT", icon: "mqtt" },
      { name: "ESP32/IoT", icon: "espressif" },
      { name: "Figma", icon: "figma" },
      { name: "Postman", icon: "postman" },
    ],
  },
];

export type ProjectItem = {
  id: string;
  slug?: string;
  title: string;
  image: string;
  alt: string;
  tags: string[];
  description: string;
  sizes: string;
  contain?: boolean;
  sort_order?: number;
};

export const defaultProjects: ProjectItem[] = [
  {
    id: "earthcare",
    slug: "earthcare",
    title: "EarthCare",
    image: "/images/EarthCare.webp",
    alt: "EarthCare App",
    tags: ["Mobile", "Cloud"],
    description:
      "Mobile application for environmental damage reporting. Architected the database, developed the backend utilizing modern cloud services, and implemented a robust real-time notification system.",
    sizes: "(max-width: 767px) 86vw, (max-width: 1240px) 50vw, 620px",
    sort_order: 1,
  },
  {
    id: "aquasync",
    slug: "aquasync",
    title: "AquaSync",
    image: "/images/AquaSync.webp",
    alt: "AquaSync Dashboard",
    tags: ["IoT", "Web"],
    description:
      "IoT & Web-based automated catfish pond monitoring system. Developed real-time data communications and water quality monitoring algorithms.",
    sizes: "(max-width: 767px) 86vw, (max-width: 1240px) 50vw, 620px",
    sort_order: 2,
  },
  {
    id: "berbagi",
    slug: "berbagi",
    title: "Berbagi",
    image: "/images/berbagi.webp",
    alt: "Berbagi Platform UI",
    tags: ["Web", "Laravel Blade"],
    description:
      "A comprehensive web system for the donation and distribution of used goods. Served as Frontend Developer utilizing Laravel Blade to create an accessible, responsive, and intuitive user interface for donors and administrators.",
    sizes: "(max-width: 767px) 86vw, (max-width: 1240px) 50vw, 620px",
    sort_order: 3,
  },
  {
    id: "sipakan",
    slug: "sipakan",
    title: "SiPakan",
    image: "/images/sipakan.webp",
    alt: "SiPakan Mobile App",
    tags: ["Mobile", "IoT"],
    description:
      "Optimalisasi Sistem Distribusi Pakan dan Monitoring Kesehatan Ternak Ayam Berbasis Digital. Developed a comprehensive mobile dashboard to streamline automated feed distribution and provide real-time digital monitoring for poultry livestock health, including temperature and humidity tracking.",
    sizes: "(max-width: 767px) 86vw, (max-width: 1240px) 50vw, 620px",
    sort_order: 4,
  },
];

export type ExperienceItem = {
  id?: string;
  title: string;
  org: string;
  period?: string;
  description?: string;
  highlights?: string[];
  sort_order?: number;
};

export const experiences: ExperienceItem[] = [
  {
    title: "Full Stack Developer (Internship)",
    org: "PT Sieto Utama (ERA KITA)",
    period: "Aug 2026 – Present · Surabaya, East Java (On-site)",
    highlights: [
      "Developed and maintained end-to-end web application features, building responsive front-end interfaces and scalable back-end services.",
      "Designed and integrated RESTful APIs, managed relational database operations, and optimized overall application performance.",
      "Collaborated with cross-functional teams to translate business requirements into clean, maintainable code and ensure reliable deployments.",
    ],
  },
  {
    title: "Teaching Assistant - Software Engineering Laboratory (Part-time)",
    org: "Universitas Jember",
    period: "Jul 2026 – Present · Jember, East Java (Hybrid)",
    highlights: [
      "Facilitated weekly laboratory sessions and provided hands-on technical mentoring for undergraduate students across core Software Engineering courses.",
      "Evaluated practicum assignments, software project deliverables, and lab reports, offering structured feedback to reinforce engineering best practices.",
      "Collaborated with fellow teaching assistants to standardize grading rubrics, coordinate lab schedules, and streamline final report verification.",
    ],
  },
  {
    title: "Technology Division – PPK ORMAWA BEM FKM UNEJ (Contract)",
    org: "Universitas Jember",
    period: "Feb 2026 – Present · Jember, East Java (Hybrid)",
    description:
      "Served in the Technology Division for the PPK ORMAWA (Program Penguatan Kapasitas Organisasi Kemahasiswaan) initiative by BEM FKM Universitas Jember, developing digital solutions for the Desa Tangguh Bencana (Destana) program in Desa Nogosari.",
    highlights: [
      "Designed intuitive user interfaces in Figma and built the responsive web platform to support village-level disaster preparedness.",
      "Integrated the web platform with an IoT-based flood monitoring system to track water conditions and support real-time early warning visibility.",
      "Developed a web-based data management feature to record and organize information on flood-affected residents and areas for faster emergency response.",
      "Collaborated with cross-functional student teams and local village stakeholders to align technical features with community disaster mitigation workflows.",
    ],
  },
];

export const CV_URL = "/CV_Fahreza_Adam_Nuardiansyah.pdf";
