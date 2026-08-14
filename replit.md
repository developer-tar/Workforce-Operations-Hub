# Rudlyn Nexus

A premium Global MarTech MNC employee console — the internal HR, payroll, project, and people platform for Rudlyn Technology Pvt. Ltd. employees.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + wouter (routing) + TanStack Query + shadcn/ui + lucide-react
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/rudlyn-nexus/src/` — React frontend
- `artifacts/rudlyn-nexus/src/App.tsx` — all routes (employee / client / admin portals)
- `artifacts/rudlyn-nexus/src/pages/` — all page components
- `artifacts/rudlyn-nexus/src/components/` — shared layout and UI components
- `artifacts/rudlyn-nexus/src/components/ui/PageBanner.tsx` — design tokens (B palette), shared components
- `artifacts/rudlyn-nexus/src/lib/promiseData.ts` — Employee/Client Promise page data
- `artifacts/api-server/src/` — Express API server
- `lib/db/` — Drizzle ORM schema and migrations
- `lib/api-spec/` — OpenAPI specification (source of truth for API contract)

## Architecture decisions

- Employees onboard directly to client sites — no internal Rudlyn org/team structure is visible to employees.
- Three distinct portals with separate auth roles: employee (`/`), client (`/client`), admin (`/admin`).
- Images use Unsplash CDN URLs (never `@assets` for web-served images; `@assets` alias points to `attached_assets/` which is not web-served).
- Design tokens centralised in `B` object exported from `PageBanner.tsx` — use these everywhere, not raw hex strings.
- All route params use wouter's `:slug` / `:id` pattern; sub-routes handled within the same Switch block.

## Product

Three-portal platform:
- **Employee portal** — Dashboard, My Engagement (Projects), Timesheet, Payroll, Payslips, Reimbursements, Leave, Approvals, Learning Hub, Courses, Certifications, Performance, Reviews, HR Services, Helpdesk, AI Workspace, Wellness, Benefits, Compliance, Policies, Documents, Jobs, Announcements, Org Chart, Innovation, Ideas Lab, Nation Mentorship, Rudlyn Cares, Investments, Feedback, Workforce Analytics
- **Client portal** — Team visibility, billing, contracts, talent requests, compliance, CSR, referrals
- **Admin portal** — Employees, clients, recruitment, payroll, billing, compliance, policies, users

## User preferences

- Premium MNC MarTech aesthetic: deep navy (#0a579f), midnight (#061a3c), champagne gold (#f4b740), electric cyan (#22d3ee)
- All page banners use `PageBanner` component from `@/components/ui/PageBanner`
- Shared form layout uses `DetailScaffold`, `FormCard`, `Field` from `@/components/ui/DetailScaffold`
- Employee name: **Arjun Patra** (avatar: AP, ID: RUD-2024-0847, role: Sr. Marketing Manager)
- CEO: **Basanti Patra** (Founder & CEO)
- Rudlyn Manager: **Priya Menon** (Delivery Manager)
- HR Partner: **Neha Agarwal** | HR Manager: **Sunita Reddy**
- IT: Ext. 1100 | Payroll: **Rashmi Gupta** / Ext. 1200
- Client: **Horizon Foods** | Client Manager: **Sarah Mitchell**
- Project: **Project Nexus Alpha** (code: PNA-2024, client: Horizon Foods, UK)

## Gotchas

- Do NOT use `@assets` alias for web-served images — use Unsplash URLs instead
- Do NOT add leaf workspace packages (artifacts) to root `tsconfig.json` references
- `B.violet` exists in the palette — not a bug
- Admin pages in `AdminPages.tsx` use `buildAdminGeneric` factory (coming-soon shells) — intentional
- Route `/learning` → LearningHub, `/apps` → AppCenter, `/promise/:slug` → EmployeePromise
- Dashboard tiles use `EmpowerHome` component from `@/components/home/EmpowerHome`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
