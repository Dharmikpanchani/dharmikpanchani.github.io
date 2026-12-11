export const techItems = [
    {
        name: "React.js",
        symbol: "Re",
        color: "#61DAFB",
        logo: "https://cdn.simpleicons.org/react/61DAFB",
        doc: "https://react.dev"
    },
    {
        name: "Node.js",
        symbol: "No",
        color: "#68A063",
        logo: "https://cdn.simpleicons.org/nodedotjs/68A063",
        doc: "https://nodejs.org/en/docs"
    },
    {
        name: "Express.js",
        symbol: "Ex",
        color: "#68A063",
        logo: "https://cdn.simpleicons.org/express",
        doc: "https://expressjs.com/"
    },
    {
        name: "MongoDB",
        symbol: "Mg",
        color: "#4DB33D",
        logo: "https://cdn.simpleicons.org/mongodb/4DB33D",
        doc: "https://www.mongodb.com/docs"
    },
    {
        name: "Next.js",
        symbol: "Nx",
        color: "#000000",
        logo: "https://cdn.simpleicons.org/nextdotjs",
        doc: "https://nextjs.org/docs"
    },
    {
        name: "TypeScript",
        symbol: "TS",
        color: "#3178C6",
        logo: "https://cdn.simpleicons.org/typescript/3178C6",
        doc: "https://www.typescriptlang.org/docs"
    },
    {
        name: "JavaScript",
        symbol: "JS",
        color: "#F7DF1E",
        logo: "https://cdn.simpleicons.org/javascript/F7DF1E",
        doc: "https://javascript.info/"
    },
    {
        name: "Redux Toolkit",
        symbol: "Rx",
        color: "#9c6dff",
        logo: "https://cdn.simpleicons.org/redux/9c6dff",
        doc: "https://redux-toolkit.js.org/"
    },
    {
        name: "Material UI",
        symbol: "MU",
        color: "#007FFF",
        logo: "https://cdn.simpleicons.org/mui/007FFF",
        doc: "https://mui.com/material-ui/getting-started/overview"
    },
    {
        name: "Firebase",
        symbol: "Fb",
        color: "#FFCA28",
        logo: "https://cdn.simpleicons.org/firebase/FFCA28",
        doc: "https://firebase.google.com/docs"
    },
    {
        name: "Keycloak",
        symbol: "Kc",
        color: "#AA0000",
        logo: "https://cdn.simpleicons.org/keycloak/AA0000",
        doc: "https://www.keycloak.org/documentation"
    },
    {
        name: "JWT",
        symbol: "Jw",
        color: "#E34F26",
        logo: "https://cdn.simpleicons.org/jsonwebtokens/E34F26",
        doc: "https://jwt.io/introduction"
    },
    {
        name: "Vite",
        symbol: "Vi",
        color: "#a78bfa",
        logo: "https://cdn.simpleicons.org/vite/a78bfa",
        doc: "https://vitejs.dev/guide"
    },
    {
        name: "Formik",
        symbol: "Fk",
        color: "#5b8def",
        logo: "https://cdn.simpleicons.org/formik/5b8def",
        doc: "https://formik.org/docs/overview"
    },
    {
        name: "Bootstrap",
        symbol: "Bs",
        color: "#563d7c",
        logo: "https://cdn.simpleicons.org/bootstrap/563d7c",
        doc: "https://getbootstrap.com/docs"
    },
    {
        name: "HTML5",
        symbol: "Ht",
        color: "#E34F26",
        logo: "https://cdn.simpleicons.org/html5/E34F26",
        doc: "https://developer.mozilla.org/en-US/docs/Web/HTML"
    },
    {
        name: "CSS3",
        symbol: "Cs",
        color: "#2965f1",
        logo: "https://cdn.simpleicons.org/css/2965f1",
        doc: "https://developer.mozilla.org/en-US/docs/Web/CSS"
    },
    {
        name: "Git",
        symbol: "Gi",
        color: "#F05032",
        logo: "https://cdn.simpleicons.org/git/F05032",
        doc: "https://git-scm.com/doc"
    },
    {
        name: "React Native",
        symbol: "RN",
        color: "#61DAFB",
        logo: "https://cdn.simpleicons.org/react/61DAFB",
        doc: "https://reactnative.dev/docs/getting-started"
    },
    {
        name: "Redis",
        symbol: "Rd",
        color: "#FF4438",
        logo: "https://cdn.simpleicons.org/redis/FF4438",
        doc: "https://redis.io/docs/"
    },
    {
        name: "Socket.IO",
        symbol: "SO",
        color: "#010101",
        logo: "https://cdn.simpleicons.org/socketdotio",
        doc: "https://socket.io/docs/v4/"
    },
    {
        name: "FastAPI",
        symbol: "FA",
        color: "#009688",
        logo: "https://cdn.simpleicons.org/fastapi/009688",
        doc: "https://fastapi.tiangolo.com/"
    },
    {
        name: "PostgreSQL",
        symbol: "PG",
        color: "#4169E1",
        logo: "https://cdn.simpleicons.org/postgresql/4169E1",
        doc: "https://www.postgresql.org/docs/"
    },
    {
        name: "Prisma",
        symbol: "PR",
        color: "#2D3748",
        logo: "https://cdn.simpleicons.org/prisma/2D3748",
        doc: "https://www.prisma.io/docs"
    }
];

export const projects = [
    {
        name: 'VidyaSetu – Multi-Tenant School OS (SaaS ERP)',
        url: 'https://vidyasetudemo.in/',
        role: 'System Architect & Backend Developer',
        technologies: [
            'Next.js',
            'React.js',
            'React Native',
            'Node.js',
            'Express.js',
            'MongoDB',
            'Redis & BullMQ',
            'Socket.IO',
            'Python (FastAPI)',
            'TypeScript'
        ],
        points: [
            'Designed the system architecture and backend for a 6-app multi-tenant School OS ecosystem covering Developer & School Admin Panels (React/Vite), Teacher/Student/Parent Portal (Next.js 16), Offline-First Mobile App (React Native), and Python Edge CCTV/Face services.',
            'Engineered isolated per-school MongoDB tenant databases, Redis caching, BullMQ background workers/crons, Socket.IO real-time updates, and Razorpay subscription & fee billing.',
            'Integrated a multi-provider AI Copilot (OpenAI, Gemini, Claude) alongside Python FastAPI + InsightFace biometric liveness/attendance and FFmpeg RTSP-to-HLS live CCTV streaming.',
            'Implemented trilingual localization (English, Hindi, Gujarati), granular RBAC permissions, and backend security (JWT rotation, Helmet, Turnstile, audit logs).'
        ],
        features: [
            'Multi-tenant subdomain portals for School Admins, Teachers, Students, and Parents with dual-role switching.',
            '365-day academic & operations suite: Admissions, Fees/Challan/Tally export, Exams, Report Cards, Timetable, HR/Payroll, Library, Hostel, Inventory & Transport tracking.',
            'AI-powered CCTV face attendance & QR/Face Kiosk workflows with automated parent alerts (FCM, WhatsApp, SMS, Email).',
            'Offline-first React Native mobile app with SQLite sync engine and dynamic school theme branding.'
        ],
    },
    {
        name: 'Oelvora – Skincare E-Commerce Platform',
        url: 'https://oelvora.com/',
        role: 'System Architect & Full-Stack Developer',
        technologies: [
            'Next.js',
            'React.js',
            'TypeScript',
            'Node.js',
            'Express.js',
            'PostgreSQL',
            'Prisma',
            'Redis & BullMQ',
            'Material UI',
            'Redux Toolkit'
        ],
        points: [
            'Designed and developed a single-company skincare e-commerce platform (https://oelvora.com/) combining a public Next.js 16 storefront and a protected /admin management panel in one unified codebase.',
            'Architected the PostgreSQL + Prisma relational schema covering products, variants/SKUs, atomic stock reservations, carts, wishlists, orders, payments, shipments, coupons, and audit logs.',
            'Built an Express 5 + TypeScript REST API with Redis HMAC OTP authentication, BullMQ email workers, JWT + Google OAuth, Razorpay payment & webhook verification, and Swagger/OpenAPI docs.',
            'Implemented Sharp WebP image optimization, per-product & per-page SEO metadata, JSON-LD structured data, automatic 301 slug redirects, and on-demand ISR revalidation.'
        ],
        features: [
            'Full customer storefront with product catalog, variant selection, favorites, checkout, order tracking, and account address book.',
            'Comprehensive /admin panel for managing products, categories, orders, coupons, customers, transactions, reviews, hero slides, story reels, announcements, newsletter, and CMS pages.',
            'Atomic inventory reservation and movement tracking to prevent overselling during concurrent checkouts.',
            'Enterprise backend security with Helmet, Redis-backed rate limiting, Joi/Yup dual-side validation, XSS sanitization, Winston logging, Sentry, and Vitest integration tests.'
        ],
    },
    {
        name: 'News Capital (Digital OTT & News Platform)',
        url: 'https://newscapital.com/',
        role: 'MERN Stack Developer',
        technologies: ['Next.js', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'Firebase', 'Redux Toolkit'],
        points: [
            'Architected and developed high-traffic digital news & OTT platform frontend using Next.js with Server-Side Rendering (SSR) and SEO optimization.',
            'Integrated RESTful APIs and Firebase real-time services for live news broadcasting, breaking alerts, and video streaming workflows.',
            'Implemented centralized state management with Redux Toolkit, ensuring instant UI updates and seamless data synchronization across categories.',
            'Optimized Core Web Vitals, image lazy loading, and asset caching, reducing page load time by over 35%.',
            'Designed an intuitive Admin Content Management panel for seamless article publishing, category tagging, and media uploads.'
        ],
        features: [
            'Real-time news feed with dynamic SSR rendering and lightning-fast page loading.',
            'Personalized content feed & bookmarks with secure user authentication.',
            'Comprehensive Admin dashboard for managing news, categories, media, and analytics.',
            'Instant push notifications for breaking news via Firebase Cloud Messaging.',
            'Fully responsive multimedia video & article reader interface.'
        ],
    },
    {
        name: 'Real Estate Platform',
        url: 'https://vh25wmf071132.user.appworkdemo.com/',
        role: 'Full Stack MERN Developer',
        technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'TypeScript', 'JWT', 'Google Maps API'],
        points: [
            'Developed an end-to-end real estate portal enabling users to browse, filter, and inquire about residential & commercial properties.',
            'Implemented secure authentication and authorization using JSON Web Tokens (JWT) with refresh token rotation and rate limiting.',
            'Engineered interactive map-based search using Google Maps JavaScript API with custom geolocation pins and boundary clustering.',
            'Designed optimized MongoDB schemas and indexing for fast multi-criteria queries (price, location, property type, amenities).',
            'Built responsive, type-safe UI components with React & TypeScript for enhanced code maintainability and user conversion.'
        ],
        features: [
            'Advanced property search with dynamic multi-attribute filtering and sorting.',
            'Interactive location-based map discovery with Google Maps integration.',
            'Agent inquiry system with direct contact forms and automated email notifications.',
            'Comprehensive Admin & Agent portals for managing listings, leads, and approvals.',
            'Secure role-based dashboard for buyers, agents, and administrators.'
        ],
    },
    {
        name: 'Axi Digital (Decentralized & Enterprise Platform)',
        url: 'https://dev.axidigital.xyz',
        role: 'Frontend & UI Integration Developer',
        technologies: ['React.js', 'TypeScript', 'Keycloak (OAuth2/OIDC)', 'Redux Toolkit', 'Material UI', 'Java APIs'],
        points: [
            'Engineered modern, enterprise-grade web application interfaces using React 18, TypeScript, and Material UI.',
            'Integrated enterprise-grade SSO and Role-Based Access Control (RBAC) using Keycloak (OAuth2 / OpenID Connect).',
            'Developed real-time data visualization dashboards and analytics modules for blockchain transaction monitoring.',
            'Implemented resilient API integration with Axios interceptors for automated token refreshing and standardized error handling.',
            'Applied modular component architecture and code-splitting, boosting application speed and user experience.'
        ],
        features: [
            'Enterprise single sign-on (SSO) and role-based access management with Keycloak.',
            'Real-time data visualization and interactive metric dashboards.',
            'Secure API gateway integration with token-based session handling.',
            'Granular user role management and activity audit logs.',
            'High-performance, responsive UI optimized for desktop and tablet enterprise workflows.'
        ],
    },
    {
        name: 'Full Stack E-Commerce Application',
        url: null,
        role: 'MERN Stack Developer',
        technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Redux Toolkit', 'Bootstrap'],
        points: [
            'Developed a full-featured MERN stack e-commerce web application with product catalog, cart, and checkout workflows.',
            'Created RESTful backend APIs in Express.js with MongoDB & Mongoose for CRUD operations, inventory management, and user profiles.',
            'Managed global shopping cart, user auth state, and product filters using Redux Toolkit.',
            'Implemented form validations, error boundaries, and responsive mobile-first UI design.'
        ],
    },
];

export const skillBars = [
    { name: 'React.js & Next.js', level: 92 },
    { name: 'JavaScript (ES6+) & TypeScript', level: 90 },
    { name: 'Node.js & Express.js', level: 88 },
    { name: 'MongoDB & Database Design', level: 85 },
    { name: 'Redux Toolkit & State Management', level: 90 },
    { name: 'RESTful APIs & Firebase', level: 88 },
    { name: 'Material UI & Responsive CSS', level: 90 },
    { name: 'Keycloak & Auth Security (JWT)', level: 85 },
];
