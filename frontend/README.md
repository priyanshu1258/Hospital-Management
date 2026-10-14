# MediQueue — Intelligent Hospital Queue & Patient History System

## Overview
MediQueue is a full-stack intelligent hospital queue management system built as a final-year CSE project. It features priority-based queue scheduling with aging fairness, real-time tracking, comprehensive patient history, and analytics dashboards for three user roles: Patient, Doctor, and Admin.

## Tech Stack
- **Frontend**: Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: MongoDB (Mongoose ODM)
- **Auth**: NextAuth.js v5 (Credentials + JWT)
- **UI Design**: Stitch MCP generated designs
- **Charts**: Recharts
- **File Upload**: Cloudinary
- **Rate Limiting**: Upstash Redis
- **Testing**: Vitest
- **Simulation**: Python + SimPy

## Project Structure
```
frontend/
├── app/
│   ├── (auth)/          # Login, Register
│   ├── (patient)/       # Patient dashboard, queue, history, reports
│   ├── (doctor)/        # Doctor dashboard, patient detail, consultation
│   ├── (admin)/         # Admin dashboard, analytics, doctors, departments
│   └── api/             # REST API routes
├── components/
│   ├── ui/              # shadcn/ui components
│   ├── queue/           # Queue-specific components
│   ├── charts/          # Chart components
│   ├── layout/          # Sidebar, Topbar, PageHeader
│   └── common/          # KpiCard, EmptyState, LoadingSkeleton
├── lib/
│   ├── db/models/       # Mongoose models
│   ├── services/        # Business logic (queue engine, etc.)
│   ├── auth/            # NextAuth config + RBAC
│   ├── validators/      # Zod schemas
│   └── utils/           # Utilities (cn, fetcher, etc.)
├── design/stitch/       # Stitch MCP screen exports
├── scripts/             # Seed, utilities
├── simulator/           # Python SimPy simulator
└── tests/               # Vitest tests
```

## Setup
1. Clone the repo
2. Copy `.env.example` to `.env.local` and fill in values
3. `cd frontend && npm install`
4. `npm run seed` — populate demo data
5. `npm run dev` — start development server at http://localhost:3000

## Demo Credentials
| Role    | Email                   | Password    |
|---------|-------------------------|-------------|
| Admin   | admin@hospital.test     | Admin@123   |
| Doctor  | cardio@hospital.test    | Doctor@123  |
| Patient | patient1@hospital.test  | Patient@123 |

## Design Decisions
- **Monolithic fullstack**: Next.js API routes instead of separate Express backend — simpler deployment, shared types, better DX
- **Role-based App Router structure**: Segregated role paths into `app/patient/`, `app/doctor/`, and `app/admin/` to avoid parallel path collisions in Next.js App Router (each group had identical `/dashboard` and `/queue` URLs), matching middleware route protection and clear role separation.
- **Tailwind v4**: Using CSS-first config with `@tailwindcss/postcss` 
- **JWT sessions**: Stateless auth for scalability, 24h expiry
- **Optimistic concurrency**: Queue claims use version-based CAS to prevent double-assignment
- **Aging fairness**: P3 patients waiting 100+ minutes can outrank fresh P1 entries

## Phases
- [x] Phase 0: Project Setup
- [x] Phase 1: Stitch MCP UI Generation (Design system + 12 screen exports in design/stitch/)
- [x] Phase 2: Convert Stitch → Next.js Components (All 12 production screens + shared components + responsive layouts)
- [x] Phase 3: Database Layer (Mongoose connection cache, 9 indexed models, comprehensive seed dataset, integration tests)
- [x] Phase 4: Authentication & RBAC (NextAuth v5, Credentials provider, bcrypt-12, JWT 24h, route guard middleware, RBAC helpers)
- [x] Phase 5: Core Services (Queue engine scoring, aging fairness, no-show reaper, atomic claim CAS, wait estimator, token generator, audit logger, report manager)
- [x] Phase 6: API Routes (RESTful handlers, Zod boundary validation, Upstash/memory rate limiting, HIPAA audit trail, RBAC route protection)
- [x] Phase 7: Wire UI to Backend (SWR client polling 5s, real mutations, toast alerts, end-to-end clinical workflow wiring)
- [ ] Phase 8: Polish & Security
- [ ] Phase 9: Simulator & Evaluation
- [ ] Phase 10: Final Verification

## Frontend & Backend Integration (Phase 7)
- **Data Fetching Engine**: SWR client-side data fetching with automated polling (`refreshInterval: 5000` ms) for live queue progression and state synchronization.
- **Shared SWR Fetcher**: `lib/utils/fetcher.ts` providing typed error handling and throwing descriptive `FetchError` instances with response status and details.
- **Patient Portal Integration**:
  - `app/patient/dashboard/page.tsx`: Dynamically retrieves active queue entry (`myEntry`), live position rank, and department wait times via `/api/queue`; fetches patient identity and recent visits/reports via `/api/patients/me`; includes interactive "Join OPD Queue" dialog posting to `/api/queue/join`.
  - `app/patient/queue/page.tsx`: 5-stage responsive stepper (`Registered` $\rightarrow$ `Waiting` $\rightarrow$ `Called` $\rightarrow$ `In Consultation` $\rightarrow$ `Done`) dynamically reflecting live status; real-time queue table with "YOU" current user highlighting and priority indicators.
  - `app/patient/history/page.tsx`: Chronological timeline of clinical records from `/api/patients/me`; expandable visit cards surfacing physician observations, assessment, multi-item prescriptions, and diagnostic test orders.
  - `app/patient/reports/page.tsx`: Categorized diagnostic reports grid (All, Blood Work, ECG, X-Ray, MRI, Other) with secure Cloudinary asset view and download links.
- **Doctor Workstation Integration**:
  - `app/doctor/dashboard/page.tsx`: Live queue monitor for doctor's department; "Call Next Patient" action calling `POST /api/queue/next`, updating doctor status to `busy`, and automatically routing to the consultation workstation.
  - `app/doctor/patient/[id]/page.tsx`: Complete electronic medical record (EMR) view with tabs for clinical timeline, prescriptions, diagnostic reports, and demographics.
  - `app/doctor/consultation/[visitId]/page.tsx`: Full clinical documentation workstation; dynamic prescription row builder and diagnostic test orders; submits to `POST /api/queue/[id]/complete`, transitions queue entry to `done`, frees doctor to `available`, and redirects to dashboard.
- **Hospital Administration Integration**:
  - `app/admin/dashboard/page.tsx`: Real-time KPI cards, hourly arrival distribution heatmap, department triage load, physician shift utilization, and live multi-department queue monitor.
  - `app/admin/analytics/page.tsx`: Empirical evaluation dashboard comparing FIFO vs. MediQueue Optimized scheduling across mean wait, P90 wait, abandonment rate, and Gini fairness index.
  - `app/admin/doctors/page.tsx`: Directory of hospital physicians with instant availability toggles via `PATCH /api/doctors`.
  - `app/admin/departments/page.tsx`: Department catalog with active queue depths and new department creation dialog posting to `POST /api/departments`.
  - `app/admin/queue/page.tsx`: Central queue dispatcher with multi-department filtering and triage scores.

## API Routes & Security Layer (Phase 6)
- **Rate Limiting**:
  - `/api/auth/register`: 5 requests per 15 minutes per IP address.
  - `/api/queue/join`: 10 requests per minute per authenticated user.
  - Dual-mode architecture: Uses Upstash Redis sliding window in production, with an in-memory sliding window fallback for local testing and offline execution.
- **RESTful Endpoints & RBAC Protection**:
  - `POST /api/queue/join`: Enforces patient authentication; strictly restricts $P_0$ (STAT) and $P_1$ (Urgent) priority assignment to administrative staff; atomically generates monotonic daily tokens and computes real-time wait estimates.
  - `GET /api/queue`: Evaluates dynamic queue snapshots, reaps idling no-shows, and surfaces patient-specific queue entries.
  - `POST /api/queue/next`: Doctor-only endpoint using atomic compare-and-swap (CAS) to pull the next top-scored patient, transition entry status to `called`, set doctor to `busy`, and return clinical history.
  - `POST /api/queue/[id]/complete`: Doctor-only endpoint verifying provider ownership; creates comprehensive clinical `Visit` document with prescriptions and diagnostic requisitions; transitions queue entry to `done` and frees doctor status to `available`.
  - `POST /api/patients`: Clinical staff endpoint generating unique atomic hospital IDs (`HSP-YYYY-NNNNNN`) and linked user profiles.
  - `GET /api/patients/[id]`: HIPAA-compliant patient record endpoint with chronological visits and diagnostic reports; strictly enforces patient isolation (403 Forbidden for cross-patient access) and records a mandatory `VIEW_RECORD` audit log entry on every read.
  - `POST /api/reports`: Doctor/admin diagnostic upload accepting PDF, JPEG, and PNG (<10MB), rejecting DICOM assets, and dispatching to Cloudinary with metadata logging.
  - `GET /api/analytics`: Admin aggregation pipeline calculating 24-hour peak arrivals, department workload distribution, doctor shift utilization rates, average wait times, consultation durations, abandonment percentages, and FIFO vs. Optimized fairness comparisons.
  - `GET`/`POST /api/departments` & `GET`/`PATCH /api/doctors` & `GET /api/visits`: CRUD endpoints powering administration and clinical staff operations.

## Core Algorithmic Architecture (Phase 5)
- **Scoring Function**:
  $$\text{Score} = 100 \times (4 - \text{priority}) + 2.05 \times \text{waitingMinutes} + 5 \times \mathbb{I}_{\text{appointment}} - 2 \times \frac{\text{estServiceMin}}{60}$$
  - **Priority Base**: $P_0=400$ (STAT/Emergency), $P_1=300$ (Urgent), $P_2=200$ (Priority), $P_3=100$ (Routine).
  - **Aging Fairness**: Ensures that long-waiting non-urgent patients ($P_3$ at 100+ minutes) organically advance past fresh higher-priority non-emergency arrivals ($P_1$ at 0 minutes), eliminating starvation.
  - **Appointment Edge**: $+5$ point boost respects pre-booked clinic appointments over unheralded walk-ins at identical clinical priority.
  - **Quick Consult Reward**: Marginal penalty on longer consultations rewards rapid throughput for shorter check-ups.
- **No-Show Reaper**: `reapNoShows(deptId)` automatically identifies called patients where $(\text{now} - \text{calledAt}) > 5\text{ mins}$, marks status `no_show`, and immediately frees their assigned doctors to prevent station idling.
- **Atomic Optimistic Concurrency Claims**: `doctorAssigner.pullNext(doctorId)` claims patients using Compare-And-Swap (CAS) on `version` and `status: 'waiting'`, throwing `ConflictError` on race condition collisions.
- **Rule-Based Dynamic Wait Estimator**:
  $$\text{Wait Estimate} = \left(\frac{\sum \text{serviceMin}_{\text{ahead}}}{\max(1, N_{\text{doctors}})} + \text{Remaining}_{\text{current}}\right) \times 1.1$$
  Applies clinical buffer (+10%) and dynamically responds to active doctor parallelism and queue depth.
- **Atomic Token Generation**: Generates non-colliding sequential department queue tokens under high concurrency (verified across 100 simultaneous requests).
- **Report Validation & Storage**: Rejects DICOM files and files $>10\text{MB}$; routes accepted PDF/JPEG/PNG assets to Cloudinary.

## Authentication & RBAC Architecture (Phase 4)
- **Engine**: NextAuth v5 (Auth.js) with custom Credentials provider and 24-hour stateless JWT session strategy.
- **Password Security**: Passwords salted and hashed with `bcryptjs` using work factor / cost 12.
- **Atomic Identification**: During patient registration, hospital identifiers (`HSP-YYYY-NNNNNN`) are atomically generated via the `Counter` collection using `$inc: { seq: 1 }` with `upsert: true`.
- **Route Guard Middleware**: `middleware.ts` enforces role separation:
  - `/patient/*` strictly restricted to `patient` role.
  - `/doctor/*` strictly restricted to `doctor` role.
  - `/admin/*` strictly restricted to `admin` role.
  - Unauthenticated requests are redirected to `/login?callbackUrl=...`. Cross-role violations are dynamically redirected to the respective authenticated role's dashboard.
- **API RBAC Protection**: `lib/auth/rbac.ts` provides `requireAuth()` and `requireRole(...roles)` utilities returning strongly-typed sessions and throwing `UnauthorizedError` (401) or `ForbiddenError` (403).
- **Client Dynamic UI**: `components/layout/Topbar.tsx` dynamically surfaces authenticated user identity, role pill badge, avatar initials, and sign-out handler across all portals.

## Database Architecture (Phase 3)
- **Connection**: Cached singleton pattern (`global.mongooseCache`) in `lib/db/connect.ts` preventing connection churn during Next.js Hot Module Replacement.
- **Models & Indexes**:
  - `User`: `{ email: 1 }` (unique), bcrypt password hash with cost 12, roles: `admin`, `doctor`, `patient`.
  - `Patient`: `{ hospitalId: 1 }` (unique, format: `HSP-YYYY-NNNNNN`), `userId` reference, optional ABHA reference.
  - `Doctor`: `{ departmentId: 1, status: 1 }`, specialization, registration number, average consultation time, active assignment tracking.
  - `Department`: `{ code: 1 }` (unique), code uppercase (e.g. `CARD`, `NEUR`, `ORTH`, `GENM`), consultation time parameters.
  - `QueueEntry`:
    - Indexes: `{ departmentId: 1, status: 1, priority: 1, enqueuedAt: 1 }`, `{ patientId: 1, createdAt: -1 }`, `{ tokenDate: 1, departmentId: 1 }`.
    - Version counter for atomic compare-and-swap claims.
    - Priority levels: `0` (STAT/Emergency), `1` (Urgent), `2` (Priority), `3` (Routine).
  - `Visit`: `{ patientId: 1, startedAt: -1 }`, clinical diagnosis, multi-item prescriptions (`drug`, `dose`, `frequency`, `duration`, `notes`), diagnostic test requisitions with urgency (`Routine`, `Urgent`, `STAT`).
  - `Report`: `{ patientId: 1, uploadedAt: -1 }`, diagnostic types (`blood`, `ecg`, `xray`, `mri`, `pdf`, `other`), Cloudinary ID, lab metadata.
  - `Counter`: Atomic sequence incrementor for daily tokens (`token_<DEPT>_<DATE>`) and hospital registration IDs (`hospital_id_<YEAR>`).
  - `AuditLog`: `{ resourceId: 1, timestamp: -1 }`, HIPAA-style audit trail for access tracking.
- **Seed Script**: `scripts/seed.ts` populating 1 Admin, 5 Doctors, 20 Patients, 10 completed visits with prescriptions, 6 diagnostic reports, 5 waiting entries across all 4 priority levels, and initial counters.

## License
Academic project — not licensed for production use.
