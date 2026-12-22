// Every word that is drawn inside an image lives here.
// Edit, then run `npm run build` in this folder to redraw assets/.
// The README's alt texts repeat these lines: change both together.

export const hero = {
  name: 'Denislav Zaimov',
  claim: ['Backend and', 'security engineer', 'for SaaS teams'],
  facts: ['Formerly a software engineer at VMware.', 'Open for one or two projects a month.'],
};

export const buttons = {
  book: 'Book a call',
  sponsor: 'Sponsor on GitHub',
  email: 'Send an email',
};

export const headings = {
  builds: 'Reference builds',
  process: 'How a project runs',
  sponsor: 'Open-source roadmap',
};

// The hero diagram: one request line, four checks, three outcomes.
export const trace = {
  nodes: ['client', 'IP', 'JWT', 'rate', 'schema', 'upstream'],
  logLabel: 'audit log',
  log: [
    { status: '200', request: 'POST /orders', by: 'passed', tone: 'ok' },
    { status: '403', request: 'GET /admin/users', by: 'jwt', tone: 'deny' },
    { status: '429', request: 'POST /login', by: 'rate', tone: 'warn' },
  ],
};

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
