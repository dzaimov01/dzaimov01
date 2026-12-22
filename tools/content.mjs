// Every word that is drawn inside an image lives here.
// Edit, then run `npm run build` in this folder to redraw assets/.
// The README's alt texts repeat these lines: change both together.

// Headline, facts, services, career and skills follow the LinkedIn profile
// (linkedin.com/in/denislav-zaimov-74120719a). Change them there first, then here.

export const hero = {
  name: 'Denislav Zaimov',
  claim: ['I fix software that', 'was built fast and now', 'has real customers.'],
  facts: ['Founder of NexuVault, in Plovdiv, Bulgaria.', 'Formerly a Java engineer at VMware.'],
};

// The first is the main action and is drawn solid; `heart` adds GitHub's sponsor heart.
export const buttons = {
  book: { label: 'Book a call', solid: true },
  inquiry: { label: 'Send a project inquiry' },
  sponsor: { label: 'Sponsor on GitHub', heart: true },
  email: { label: 'Send an email' },
};

export const headings = {
  work: 'What I take on',
  career: 'Experience',
  builds: 'Reference builds',
  start: 'Start a project',
  sponsor: 'Open-source roadmap',
};

// The hero diagram: one workflow, the three tests from the LinkedIn summary, and the answer.
// `fails` lists [test, step] pairs; everything else passes.
export const review = {
  corner: 'one workflow',
  steps: ['sign-up', 'cart', 'payment', 'receipt'],
  tests: ['restricted access', 'interruption', 'concurrent use'],
  fails: [
    [0, 3],
    [2, 2],
  ],
  answerLabel: 'answer',
  answer: [
    { verdict: 'keep', text: 'sign-up and cart, as built', tone: 'ok' },
    { verdict: 'rework', text: 'payment and receipt', tone: 'deny' },
    { verdict: 'go live', text: 'once both are reworked', tone: 'accentText' },
  ],
  alt: 'One workflow of four steps, sign-up, cart, payment and receipt, is tested three ways: under restricted access, interruption and concurrent use. Receipt fails the access test and payment fails under concurrent use. The answer: keep sign-up and cart as built, rework payment and receipt, go live once both are reworked.',
};

export const services = [
  {
    slug: 'review',
    title: 'Review and repair',
    text: 'Products that were built quickly and are now in production, including prototypes written with AI tools.',
  },
  {
    slug: 'migrations',
    title: 'Migrations',
    text: 'Systems a business depends on and can\u2019t switch off: Spring upgrades, infrastructure moves and legacy platforms.',
  },
  {
    slug: 'architecture',
    title: 'Architecture for load',
    text: 'Backend architecture for heavy load, up to millions of requests per second.',
  },
  {
    slug: 'custom',
    title: 'Custom software and private AI',
    text: 'Custom business software, and private AI setups that define who can use the company\u2019s documents.',
  },
];

// Career chart. `from` and `to` are years with a decimal for the month; `to: null` runs to today.
export const career = {
  axis: { from: 2019, to: 2027, ticks: [2019, 2021, 2023, 2025, 2027] },
  rows: [
    { role: 'Founder and CEO, NexuVault', dates: '2024 \u2013 now', from: 2024.08, to: null, kind: 'accent' },
    { role: 'Java Software Engineer (MTS), VMware', dates: '2021 \u2013 2024', from: 2021.5, to: 2024.12, kind: 'solid' },
    { role: 'Open-source contributor, GitHub', dates: '2019 \u2013 now', from: 2019.17, to: null, kind: 'line' },
  ],
  alt: 'Career chart. Founder and CEO of NexuVault from 2024 to now. Java Software Engineer (MTS) at VMware from 2021 to 2024. Open-source contributor on GitHub from 2019 to now.',
};

// Skills tile: two columns, each a list of groups. The stack and practice lines are LinkedIn
// skills and the two cloud lines are LinkedIn services; AWS is the owner's own addition.
export const stack = [
  [
    {
      label: 'stack',
      items: ['Java', 'Spring Boot', 'Spring MVC', 'PostgreSQL', 'TypeScript', 'JavaScript', 'Python', 'C#', 'ASP.NET Core'],
    },
  ],
  [
    { label: 'cloud', items: ['AWS', 'Cloud applications', 'Cloud management'] },
    { label: 'practice', items: ['Software architecture', 'Legacy modernization', 'Scalability', 'Code review'] },
  ],
];

export const builds = [
  {
    slug: 'gateway',
    glyph: 'gateway',
    title: 'API Security Gateway',
    text: 'Reverse proxy that checks each request before your services see it: rate limits, JWT validation, OpenAPI schema checks and an audit log.',
    tags: ['Java 21', 'Spring WebFlux', 'Redis 7', 'PostgreSQL 16'],
  },
  {
    slug: 'starter-kit',
    glyph: 'layers',
    title: 'Secure SaaS Starter Kit',
    text: 'API starter with JWT access and rotating refresh tokens, role-based access, audit logging and rate limiting. Tested with Testcontainers.',
    tags: ['Java 21', 'Spring Boot 3', 'PostgreSQL 16', 'Redis 7'],
  },
  {
    slug: 'csp-toolkit',
    glyph: 'score',
    title: 'Security Headers & CSP Toolkit',
    text: 'Scans a site\u2019s HTTP security headers, scores them out of 100 and writes a Content-Security-Policy. Runs as a web app or a CLI.',
    tags: ['Java 21', 'Web app', 'CLI', 'GraalVM native'],
  },
  {
    slug: 'triage',
    glyph: 'ranked',
    title: 'Vulnerability Triage Dashboard',
    text: 'Takes raw scanner findings, scores each on impact, likelihood and exploitability, and exports the ranked list as PDF or Markdown.',
    tags: ['Java 21', 'Spring Boot 3', 'Thymeleaf', 'PostgreSQL 16'],
  },
  {
    slug: 'admin',
    glyph: 'table',
    title: 'Internal Admin Dashboard Template',
    text: 'Customers, orders and tickets with fine-grained roles, an audit trail and metrics charts. A starting point for internal tools.',
    tags: ['Spring Boot 3', 'Next.js 14', 'TypeScript', 'PostgreSQL 16'],
  },
  {
    slug: 'events',
    glyph: 'events',
    title: 'Event-Driven Order/Invoice Microservice',
    text: 'Two services that trade events through a transactional outbox and idempotent consumers, so an event is never lost or handled twice.',
    tags: ['Java 21', 'Kafka', 'RabbitMQ', 'PostgreSQL 15'],
  },
  {
    slug: 'tenants',
    glyph: 'tenants',
    title: 'Multi-Tenant SaaS Demo',
    text: 'One shared schema with strict tenant guards, tenant-aware login and roles, per-tenant settings and safe migrations.',
    tags: ['Java 21', 'Spring Boot 3', 'Flyway', 'PostgreSQL 16'],
  },
  {
    slug: 'all',
    glyph: 'grid',
    title: 'See all repositories',
    text: 'Front-end demos, Python tools and university projects sit next to the reference builds.',
    tags: [],
  },
];

// Open-source projects that are announced and not started. They are drawn with a dashed
// outline; move one to `builds` (with a glyph) when its repository exists.
export const plannedTag = 'Planned';
export const planned = [
  {
    slug: 'delivery',
    title: 'Project Delivery Toolkit',
    text: 'Scope documents, a risk register, a sprint plan, a definition of done and a release checklist.',
  },
  {
    slug: 'observability',
    title: 'SLA and Observability Pack',
    text: 'Prometheus and Grafana, structured logs, health checks and SLO documents.',
  },
  {
    slug: 'review',
    title: 'Secure Code Review Playbook',
    text: 'Findings with their fixes: SQL injection, XSS and authentication bugs.',
  },
];

export const sponsorTile = {
  title: 'Sponsor on GitHub',
  text: 'Sponsorship pays for the hours these three projects take. Monthly or one-time, any amount.',
};
