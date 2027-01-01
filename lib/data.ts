/** "website" or "ai": decides which half of the homepage a project appears in. */
export type ProjectKind = "website" | "ai";

export type Project = {
  id: number;
  kind: ProjectKind;
  slug: string;
  category: string;
  title: string;
  description: string;
  techStack: string[];
  imageUrl?: string;
  imageAlt: string;
  /** Width / height of the image. */
  imageAspect?: number;
  /** Layer in the WebGL tile texture (see TILE_IMAGES in lib/scenes.ts). */
  tileLayer?: number;
  /** Page colours while this project is on screen. */
  theme: { bg: string; ink: string };
  role?: string;
  liveSite?: string;
  timeline?: string;
  status?: string;
  challenge?: string;
  solution?: string;
  metrics?: { value: string; label: string; description: string }[];
};

export const projects: Project[] = [
  {
    id: 1,
    slug: "the-annex",
    kind: "website",
    category: "Fullstack Development",
    title: "The Annex",
    description:
      "Premium Training and Meeting Venue. Fullstack application built ensuring seamless booking and event management features.",
    techStack: ["NextJS", "Laravel", "Tailwind", "HTML"],
    imageUrl: "/projects/web/the-annex.webp",
    imageAlt: "Screenshot of The Annex website",
    imageAspect: 1.802,
    tileLayer: 0,
    theme: { bg: "#cfa95b", ink: "#14110a" },
    liveSite: "https://theannex.ng",
    timeline: "3 weeks",
    status: "Completed",
    role: "Solution Engineer",
    challenge:
      "The client required a premium, frictionless booking system for their training and meeting venue capable of dynamically managing complex room types, flexible pricing models, and real-time availability.",
    solution:
      "Engineered a robust fullstack platform leveraging NextJS and Laravel. The solution seamlessly orchestrates room reservations, secure payment processing, and inventory management, complemented by a powerful administrative dashboard.",
    metrics: [
      {
        value: "100%",
        label: "System Uptime",
        description:
          "Achieved flawless reliability with zero downtime since deployment.",
      },
      {
        value: "24/7",
        label: "Automated Booking",
        description:
          "Empowered round-the-clock automated reservations and customer self-service.",
      },
    ],
  },
  {
    id: 2,
    slug: "reach-agency",
    kind: "website",
    category: "Fullstack Development",
    title: "Reach Agency",
    description:
      "Fullstack development for a digital agency using modern architecture for high performance and engaging UX.",
    techStack: ["NextJS", "Tailwind", "HTML"],
    imageUrl: "/projects/web/reach-agency.webp",
    imageAlt: "Screenshot of Reach Agency website",
    imageAspect: 1.802,
    tileLayer: 1,
    theme: { bg: "#4b1064", ink: "#ffffff" },
    liveSite: "https://reachagency.ng",
    timeline: "3 weeks",
    status: "Completed",
    role: "Solution Engineer",
    challenge:
      "The agency needed a cutting-edge digital presence to effectively highlight their portfolio and attract high-value clients, demanding blazing-fast performance and a deeply engaging user experience.",
    solution:
      "Crafted a high-performance, fully responsive website utilizing NextJS and Tailwind CSS. The modernized architecture delivers rapid page loads, sleek interactions, and intuitive navigation.",
    metrics: [
      {
        value: "100%",
        label: "System Uptime",
        description:
          "Maintained continuous, highly-available service since launch.",
      },
      {
        value: "100%",
        label: "Client Satisfaction",
        description:
          "Exceeded all performance and design expectations, resulting in complete client approval.",
      },
    ],
  },
  {
    id: 3,
    slug: "turtle-uniforms",
    kind: "website",
    category: "E-Commerce",
    title: "Turtle Uniforms",
    description:
      "Fullstack ecommerce platform customized for a uniform manufacturing and retail business.",
    techStack: ["Laravel", "ReactJS", "Tailwind", "HTML"],
    imageUrl: "/projects/web/turtle.webp",
    imageAlt: "Screenshot of Turtle Uniforms website",
    imageAspect: 1.628,
    tileLayer: 2,
    theme: { bg: "#f58a07", ink: "#141008" },
    liveSite: "https://turtleuniforms.com.ng",
    timeline: "5 weeks",
    status: "Completed",
    role: "Solution Engineer",
    challenge:
      "The client envisioned a digital storefront to globally showcase their uniform manufacturing catalog while seamlessly processing a high volume of concurrent retail orders.",
    solution:
      "Developed a comprehensive, scalable e-commerce infrastructure using Laravel and ReactJS. The platform elegantly displays the product catalog, processes complex orders, and features an intuitive back-office dashboard for inventory and order management.",
    metrics: [
      {
        value: "Streamlined",
        label: "Operations",
        description:
          "Provided a powerful, automated administrative dashboard for effortless product management.",
      },
      {
        value: "100%",
        label: "System Uptime",
        description:
          "Delivered flawless, uninterrupted e-commerce service since going live.",
      },
    ],
  },
  {
    id: 4,
    slug: "farm-monitor",
    kind: "ai",
    category: "Backend Development",
    title: "Farm Monitor Africa",
    description:
      "Backend API design, development and testing. Real-time visibility into farm programmes/projects and AI-powered tool for farm yield optimization.",
    techStack: ["Laravel", "PHP", "API", "Postman", "MySQL"],
    imageUrl: "/projects/web/farm-monitor.webp",
    imageAlt: "Screenshot of Farm Monitor Africa website",
    imageAspect: 1.802,
    tileLayer: 7,
    theme: { bg: "#0c3a25", ink: "#f1f7ee" },
    liveSite: "https://farmmonitor.africa",
    timeline: "8 weeks",
    status: "Completed",
    role: "Backend Developer",
    challenge:
      "The client required a high-throughput backend API capable of aggregating and processing real-time agricultural data from diverse, distributed sources to power an AI-driven yield optimization tool.",
    solution:
      "Engineered a highly scalable REST API using Laravel and PHP, designed to instantly ingest and synchronize multi-source data streams while gracefully handling intense concurrent request loads.",
    metrics: [
      {
        value: "Real-Time",
        label: "Data Processing",
        description:
          "Successfully aggregates live telemetrics and data from highly distributed farm locations.",
      },
      {
        value: "Highly Scalable",
        label: "Architecture",
        description:
          "Resilient infrastructure built to consistently handle massive API request volumes without lag.",
      },
    ],
  },
  {
    id: 5,
    slug: "techhillcity-react",
    kind: "website",
    category: "Frontend Development",
    title: "Tech Hill City",
    description:
      "Modern, high-performance IT services and consulting web application built from a legacy static site migration. Features rich interactive sections, dynamic services filter, testimonial carousels, and fluid Framer Motion entrance animations.",
    techStack: [
      "React 19",
      "Chakra UI v3",
      "Vite",
      "React Router v6",
      "React Hook Form",
      "Framer Motion",
      "Swiper",
    ],
    imageUrl: "/projects/web/techhillcity.webp",
    imageAlt: "Screenshot of Tech Hill City React App website",
    imageAspect: 1.654,
    tileLayer: 3,
    theme: { bg: "#a9d8ee", ink: "#06182b" },
    liveSite: "https://techhillcity.com",
    timeline: "4 weeks",
    status: "Completed",
    role: "Frontend Developer",
    challenge:
      "Migrating a legacy multi-page static HTML website into a modern, single-page React application while improving performance, maintaining SEO readiness, enhancing responsiveness, and adding premium interactive micro-animations.",
    solution:
      "Rebuilt the interface using React 19 and Chakra UI v3, utilizing the createSystem API for custom design tokens. Implemented Framer Motion for premium entering transitions, React Hook Form for client-validated contact forms, and Swiper for touch-enabled carousels.",
    metrics: [
      {
        value: "50%+",
        label: "Load Time Reduction",
        description:
          "Drastically improved page load performance and asset delivery using Vite and React 19.",
      },
      {
        value: "100%",
        label: "Responsive UI",
        description:
          "Perfect fluid adaptation across mobile, tablet, and desktop breakpoints.",
      },
    ],
  },
  {
    id: 6,
    slug: "thc-rdi-portal",
    kind: "ai",
    category: "Fullstack Development",
    title: "THC RDI Portal",
    description:
      "Comprehensive Research, Development, and Innovation (RDI) management portal featuring course enrollment, automated interactive assessments, learning journeys, capstone projects tracking, attendance registers, and dynamic PDF certificate generation.",
    techStack: [
      "Laravel 12",
      "PHP",
      "Inertia.js v2",
      "Vue 3",
      "Tailwind CSS v4",
      "MySQL",
      "Laravel Fortify",
      "Pest",
    ],
    imageUrl: "/projects/web/thc-rdi-portal.webp",
    imageAlt: "Screenshot of THC RDI Portal website",
    imageAspect: 1.648,
    tileLayer: 8,
    theme: { bg: "#04264a", ink: "#eef6fb" },
    liveSite: "https://rdiportal.techhillcity.com",
    timeline: "8 weeks",
    status: "Completed",
    role: "Solution Engineer",
    challenge:
      "Managing multi-tenant user roles (students, facilitators, administrators) while providing seamless tracking for assignments, capstones, real-time quizzes, and issuing cryptographically verifiable PDF certificates with varying honors classifications.",
    solution:
      "Designed an elegant relational database structure with robust Laravel controllers and Inertia.js v2 Vue views. Implemented Laravel Fortify for secure authentication, and utilized a custom PDF rendering engine for certified student achievements coupled with unique verification UUIDs.",
    metrics: [
      {
        value: "Automated",
        label: "Certification",
        description:
          "Instantly generates and registers verified honors certificates upon course completion.",
      },
      {
        value: "Multi-Role",
        label: "Workflow",
        description:
          "Streamlined grading pipelines and attendance tracking for students, facilitators, and admins.",
      },
    ],
  },
  {
    id: 7,
    slug: "daniel-young-furniture",
    kind: "website",
    category: "E-Commerce",
    title: "Daniel Young Furniture",
    description:
      "Fullstack ecommerce platform providing an elegant online catalog and shopping experience for customized furniture.",
    techStack: ["Laravel", "ReactJS", "Tailwind", "HTML"],
    imageUrl: "/projects/web/daniel-young-furniture.webp",
    imageAlt: "Screenshot of Daniel Young Furniture website",
    imageAspect: 1.846,
    tileLayer: 5,
    theme: { bg: "#21186b", ink: "#ffffff" },
    liveSite: "https://danielyoungfurniture.com",
    timeline: "4 weeks",
    status: "Completed",
    role: "Solution Engineer",
    challenge:
      "The client wanted a refined online store to beautifully showcase customized furniture collections and provide a frictionless purchasing journey.",
    solution:
      "Designed and built a responsive e-commerce platform using ReactJS and Laravel, integrating an elegant product catalog, streamlined checkout, and secure payment processing.",
    metrics: [
      {
        value: "Seamless",
        label: "Shopping Experience",
        description:
          "Delivered an intuitive and premium interface for showcasing high-end furniture.",
      },
    ],
  },
  {
    id: 8,
    slug: "rideskut",
    kind: "website",
    category: "Fullstack Development",
    title: "SKUT",
    description:
      "Fullstack development for a transportation and mobility application platform.",
    techStack: ["ReactJS", "Tailwind", "HTML"],
    imageAlt: "Screenshot of Ride Skut website",
    theme: { bg: "#e4572e", ink: "#170a05" },
    liveSite: "https://rideskut.com",
    timeline: "6 weeks",
    status: "Completed",
    role: "Solution Engineer",
    challenge:
      "Building a reliable, high-performance mobility platform to ensure seamless transportation and intuitive ride-booking experiences for users.",
    solution:
      "Developed an engaging frontend using ReactJS that connects riders with transportation services, featuring a real-time tracking interface, instant feedback, and an optimized ride-booking flow.",
    metrics: [
      {
        value: "Optimized",
        label: "Booking Flow",
        description:
          "Created a smooth and exceptionally responsive experience for requesting rides.",
      },
    ],
  },
  {
    id: 9,
    slug: "sba-reads",
    kind: "website",
    category: "Backend Development",
    title: "SBA Reads",
    description:
      "Architected and developed a robust backend API for a mobile marketplace connecting readers and writers.",
    techStack: ["Laravel", "PHP", "API", "Postman", "MySQL"],
    imageUrl: "/projects/web/sba-reads.webp",
    imageAlt: "Screenshot of SBA Reads website",
    imageAspect: 0.512,
    tileLayer: 6,
    theme: { bg: "#f7d51d", ink: "#17130a" },
    timeline: "4 weeks",
    status: "Completed",
    role: "Backend Developer",
    challenge:
      "The client envisioned a vibrant mobile ecosystem where readers and writers could securely discover, purchase, and share literature, demanding a fast, highly available backend architecture.",
    solution:
      "Engineered a scalable RESTful API with Laravel and MySQL to manage user accounts, rapid content delivery, and secure transactions, ensuring minimal latency and robust data synchronization.",
    metrics: [
      {
        value: "High Speed",
        label: "Query Execution",
        description:
          "Structured highly relational data models for instantaneous content retrieval.",
      },
      {
        value: "Scalable",
        label: "API Architecture",
        description:
          "Built extensible endpoints resilient enough to support concurrent active users seamlessly.",
      },
    ],
  },
  {
    id: 10,
    slug: "carrygo",
    kind: "website",
    category: "Fullstack Development",
    title: "CarryGo",
    description:
      "Gamified reverse bidding and loyalty platform designed for users to place bids, complete task center activities, check-in daily, spin the wheel for rewards, and track real-time auction countdowns.",
    techStack: [
      "Laravel 13",
      "PHP",
      "Inertia.js v3",
      "Vue 3",
      "Tailwind CSS v4",
      "Vite",
      "TypeScript",
    ],
    imageUrl: "/projects/web/carrygo.webp",
    imageAlt: "Screenshot of CarryGo website",
    imageAspect: 1.627,
    tileLayer: 4,
    theme: { bg: "#c5de12", ink: "#0a1f14" },
    liveSite: "https://ngcarrygo.com",
    timeline: "6 weeks",
    status: "Completed",
    role: "Solution Engineer",
    challenge:
      "Developing a highly interactive, real-time gamified reverse auction platform that keeps users engaged through daily tasks, check-ins, and spin-the-wheel rewards, all while maintaining high performance and precise countdown synchronization for concurrent bidders.",
    solution:
      "Leveraged Laravel 13 on the backend for robust business logic, paired with Inertia.js v3 and Vue 3 for a fluid client-side SPA experience. Utilized Tailwind CSS v4 for a cutting-edge dark-themed UI and implemented atomic queue-based bid handling to prevent race conditions during last-second bids.",
    metrics: [
      {
        value: "100%",
        label: "Real-Time Sync",
        description:
          "Guaranteed instant countdown and leaderboard updates across all active bidders.",
      },
      {
        value: "50%+",
        label: "Engagement Boost",
        description:
          "Increased daily active users through the task center and check-in rewards loop.",
      },
    ],
  },
];

// Kept in step with the résumé. Update both together.
export const experience = [
  {
    id: "reach",
    role: "Chief Technology Officer",
    company: "Reach Agency",
    date: "May 2025 to now",
    description:
      "Architected and led the build of Tushe, an agricultural marketplace and traceability platform for Lutam Farms. It serves Nigerian smallholder farmers, extension agents, processors and buyers.",
    bullets: [
      "Built it as a Laravel 13 and PostgreSQL modular monolith with four role-gated surfaces: an admin dashboard, a buyer and processor portal, a public lot-verification site and an offline-first Vue app for field agents.",
      "Shipped it end to end in roughly three months, August to November 2026, through 200+ commits and 30+ pull requests.",
      "Delivered a 10-state order lifecycle, Paystack payments, QR-based lot traceability, OTP verification over two channels, and farming advice in English and Hausa with SMS campaigns.",
      "Put SMS, payment, storage and email services behind provider interfaces, so vendors can be swapped through configuration.",
      "Worked from a QA bug log, added automated tests with PHPUnit and Vitest, and set up AI-assisted development with versioned project rules.",
      "Led deployment on AWS Lightsail and produced the client handover pack, from architecture and API references to user manuals.",
    ],
  },
  {
    id: "nebula-solutions",
    role: "Solutions Engineer",
    company: "The Nebula Workspace",
    date: "July 2026 to now",
    description:
      "Turn client requirements into implementation plans, build the platforms, handle production deployment and write the user documentation.",
    bullets: [
      "Built a logistics operations platform that replaces manual workflows, covering CRM, shipment and container tracking, warehouse inventory, HR and payroll, and a full accounting module.",
      "Built an e-invoicing compliance platform with wallet-based billing, payment gateways and third-party API connections.",
      "Built an automated forex trading control system with a web dashboard, enforced risk limits and strategy backtesting.",
      "Fixed access-control gaps in an operations platform: closed unprotected endpoints, added a central permission manifest and audit, and ran regression tests across all roles.",
      "Delivered a marketing website with a built-in lead CRM and email notifications for an IoT agritech company.",
    ],
  },
  {
    id: "nebula-laravel",
    role: "Laravel Developer",
    company: "The Nebula Workspace",
    date: "March 2025 to July 2026",
    description: "Built Laravel backends and APIs for client platforms.",
    bullets: [
      "Built the backend and APIs for an agritech platform for farm monitoring and crop-risk visibility.",
      "Built the backend for a mobile app where users buy and read books.",
      "Contributed to an events and pageant management platform.",
    ],
  },
  {
    id: "tech-hill-city",
    role: "Full-Stack & DevOps Engineer",
    company: "Tech Hill City International",
    date: "October 2025 to September 2026",
    description: "Built Laravel APIs and ran the servers and deployments behind them.",
    bullets: [
      "Coordinated containerised deployments with Docker on managed Linux servers.",
      "Designed and scaled RESTful APIs in Laravel, and optimised MySQL, MariaDB and Redis for complex business workflows.",
      "Moved heavy work onto Laravel Queues to reduce server load and keep applications responsive.",
      "Introduced AI-assisted development and unit testing routines, cutting sprint delivery timelines by 50%.",
      "Set up live monitoring hooks and performance metrics across API integrations.",
    ],
  },
  {
    id: "ncair",
    role: "AI & Data Science Trainee",
    company: "NCAIR / NITDA",
    date: "August 2025 to July 2026",
    description: "NYSC placement covering Python, data science, machine learning and AI techniques.",
    bullets: [
      "Built a document RAG system in Python that turns unstructured technical documentation into an AI search tool, using vector embeddings and text chunking.",
      "Designed and built a fuel analytics dashboard that turns regional consumption data into interactive charts and automated insights.",
      "Developed a smart budgeting application in Python that reads transactions and automates how money is allocated.",
    ],
  },
  {
    id: "turtle",
    role: "Full-Stack Web Developer",
    company: "Turtle Consulting",
    date: "January 2023 to March 2025",
    description: "Contract role building and running client web applications alongside my engineering research.",
    bullets: [
      "Architected and deployed RESTful APIs for multiple client applications.",
      "Developed responsive user interfaces in React.",
      "Added Redis caching to cut API response times and server load.",
      "Managed deployment and server environments on GO54.",
      "Worked directly with stakeholders to gather requirements and plan sprints.",
    ],
  },
  {
    id: "net-access",
    role: "Network Support Engineer",
    company: "Net Access Communication",
    date: "September 2023 to January 2024",
    description: "IT internship keeping local and wide-area networks running.",
    bullets: [
      "Deployed, configured and maintained LAN and WAN infrastructure.",
      "Troubleshot routing and switching hardware to reduce latency and packet loss.",
      "Diagnosed and maintained the UPS and inverter systems powering network racks.",
      "Kept network maps and documentation up to date for the support team.",
    ],
  },
];
