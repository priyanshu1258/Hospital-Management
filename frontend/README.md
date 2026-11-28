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
│   ├── landing/         # Interactive home page simulators & widgets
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

---

## System Architecture & Key Flowcharts

> [!NOTE]
> For the comprehensive, publication-grade technical report with 15+ full flowcharts, state transitions, sequence diagrams, and mathematical proofs, see the dedicated document:  
> **[SYSTEM_ARCHITECTURE_AND_FLOWCHARTS.md](SYSTEM_ARCHITECTURE_AND_FLOWCHARTS.md)**

### 1. High-Level System Architecture

MediQueue is engineered as a unified Next.js 16 App Router architecture with serverless API controllers and an asynchronous MongoDB data persistence layer:

```mermaid
flowchart TD
    subgraph ClientLayer["1. Presentation Tier (Next.js 16 + React 19 + Tailwind v4)"]
        Landing["Public Landing & Simulators\n(/, /login, /register)"]
        PatientUI["Patient Portal\n(/patient/dashboard, /queue)"]
        DoctorUI["Doctor Workstation\n(/doctor/dashboard, /consultation)"]
        AdminUI["Admin Operations Console\n(/admin/dashboard, /analytics)"]
    end

    subgraph SecurityLayer["2. Gateway & Security Tier"]
        MW["Route Guard Middleware\n(middleware.ts: Role Enforcement)"]
        RateLimit["Rate Limiter\n(Upstash Redis / Memory Fallback)"]
        ZodVal["Zod Schema Validator\n(XSS HTML Stripping & Boundary Checks)"]
        AuthSys["NextAuth v5 Auth\n(Bcrypt Cost-12, 24h JWT)"]
    end

    subgraph ServiceLayer["3. Core Domain Services Tier (lib/services)"]
        QE["Queue Engine\n(computeScore & aging fairness)"]
        DA["Doctor Assigner\n(Atomic CAS pullNext)"]
        WE["Wait Estimator\n(Parallel Capacity + 10% Buffer)"]
        TS["Token Service\n(Atomic Daily Counter Sequences)"]
        NSR["No-Show Reaper\n(5-Minute Inactivity Threshold)"]
        REP["Report Service\n(Validation & Cloudinary Dispatch)"]
        AUD["Audit Service\n(HIPAA/NABH Compliance Logger)"]
    end

    subgraph PersistenceLayer["4. Persistence & External Tier"]
        DB_Mongo[("MongoDB Database\n(9 Indexed Mongoose Collections)")]
        Cloudinary_Store[("Cloudinary Cloud Storage\n(Encrypted Lab PDFs & Scans)")]
        SimPy_Runner["SimPy 4.1 Discrete Simulator\n(30-Replication Monte Carlo)"]
    end

    Landing --> MW
    PatientUI --> MW
    DoctorUI --> MW
    AdminUI --> MW

    MW --> AuthSys
    MW --> RateLimit
    RateLimit --> ZodVal

    ZodVal --> QE
    ZodVal --> DA
    ZodVal --> WE
    ZodVal --> TS
    ZodVal --> REP
    ZodVal --> AUD

    QE --> NSR
    QE --> DB_Mongo
    DA --> DB_Mongo
    WE --> DB_Mongo
    TS --> DB_Mongo
    AUD --> DB_Mongo
    REP --> Cloudinary_Store
    SimPy_Runner -.-> QE
```

### 2. End-to-End Patient Flowchart

From physical arrival or online check-in to clinical examination, e-prescription, and discharge:

```mermaid
flowchart TD
    A["Patient Arrival / Portal Access"] --> B{"Appointment or Walk-in?"}
    B -- Walk-in --> C["Reception / Online Triage Desk"]
    B -- Pre-Booked --> D["Verify Pre-Booked Appointment"]
    
    C --> E["Assign Clinical Triage Level:\nP0 (STAT), P1 (Urgent), P2 (Std), P3 (Routine)"]
    D --> F["Assign P2 (Standard) with Appointment Edge (+5 pts)"]
    
    E --> G["Sequential Token Generation (e.g. CARD-104)"]
    F --> G
    
    G --> H["Create QueueEntry in MongoDB (status: 'waiting')"]
    H --> I["Real-Time Tracking on Patient Smartphone\n- Position ahead\n- Live wait countdown\n- Room & doctor assignment"]
    
    I --> J["Aging Accumulation (+2.05 pts/min)\nFairness engine prevents starvation"]
    
    J --> K["Doctor Calls Patient\n- PA announcement chime\n- SMS alert notification\n- Status becomes 'called'"]
    
    K --> L{"Patient Reports Within 5 Mins?"}
    L -- No --> M["No-Show Reaper Triggers:\nToken marked 'no_show'\nDoctor immediately freed"]
    L -- Yes --> N["Status becomes 'in_consult':\nPatient enters consultation chamber"]
    
    N --> O["Doctor Consultation:\nDiagnosis, multi-item prescriptions, lab requisitions"]
    O --> P["Consultation Complete:\nQueue marked 'done', Doctor freed, Visit saved to EMR"]
```

### 3. Queue Dynamic Scoring & Anti-Starvation Flowchart

```mermaid
flowchart TD
    Candidate["Patient Entry Evaluated at Timestamp t"] --> Attr["Extract Attributes:\n- priority (0..3)\n- enqueuedAt\n- type (walkin vs appointment)\n- estimatedServiceMin"]
    
    Attr --> Term1["1. Base Priority Term: 100 * (4 - priority)\nP0 = 400 | P1 = 300 | P2 = 200 | P3 = 100"]
    Term1 --> Term2["2. Elapsed Aging Term: 2.05 * waitingMinutes\nGuarantees P3 overtakes P1 at 97.56 min"]
    Term2 --> Term3["3. Appointment Edge: +5 pts if pre-booked"]
    Term3 --> Term4["4. Duration Regularizer: -2 * (estServiceMin / 60)"]
    
    Term4 --> ScoreSum["Total Score = Base + Aging + ApptEdge - DurationPenalty"]
    ScoreSum --> DispatchOrder["Sort Candidates DESC -> Highest Score Served First"]
```

### 4. Queue Token State Machine (FSM)

```mermaid
stateDiagram-v2
    [*] --> waiting : Enqueued (/api/queue/join)
    waiting --> called : Doctor calls patient (Atomic CAS pullNext)
    waiting --> abandoned : Patient cancels / leaves
    called --> in_consult : Patient enters room within 5m
    called --> no_show : Inactivity timeout (>5m)
    in_consult --> done : Doctor finalizes consultation & Rx
    no_show --> [*] : Station freed
    abandoned --> [*] : Token closed
    done --> [*] : Visit recorded in EMR
```

### 5. Database Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    User ||--o| Patient : "authenticates as"
    User ||--o| Doctor : "authenticates as"
    Department ||--o{ Doctor : "employs"
    Department ||--o{ QueueEntry : "manages"
    Patient ||--o{ QueueEntry : "enqueues"
    Patient ||--o{ Visit : "has clinical"
    Doctor ||--o{ Visit : "conducts"
    QueueEntry ||--o| Visit : "resolves into"
    Patient ||--o{ Report : "owns"
    Visit ||--o{ Report : "triggers"
    User ||--o{ AuditLog : "initiates"

    User {
        ObjectId _id PK
        string email UK
        string passwordHash
        string name
        string role
        Date createdAt
    }

    Patient {
        ObjectId _id PK
        ObjectId userId FK
        string hospitalId UK
        string name
        string dob
        string gender
        string phone
        string bloodGroup
        string abhaRef
    }

    Doctor {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId departmentId FK
        string specialization
        string registrationNumber UK
        string status
        ObjectId currentQueueEntryId FK
        int avgConsultationMin
    }

    Department {
        ObjectId _id PK
        string name
        string code UK
        int avgConsultationMin
        string roomNumber
        boolean isActive
    }

    QueueEntry {
        ObjectId _id PK
        ObjectId patientId FK
        ObjectId departmentId FK
        ObjectId assignedDoctorId FK
        int tokenNumber
        string tokenCode
        int priority
        string status
        int version
        Date enqueuedAt
        Date calledAt
        Date startedAt
        Date completedAt
    }

    Visit {
        ObjectId _id PK
        ObjectId patientId FK
        ObjectId doctorId FK
        ObjectId departmentId FK
        ObjectId queueEntryId FK
        string chiefComplaint
        string diagnosis
        Array prescriptions
        Array requestedTests
        int durationMin
        Date startedAt
    }

    Report {
        ObjectId _id PK
        ObjectId patientId FK
        ObjectId doctorId FK
        ObjectId visitId FK
        string title
        string reportType
        string fileUrl
        string cloudinaryId
        Date uploadedAt
    }

    Counter {
        ObjectId _id PK
        string key UK
        int seq
    }

    AuditLog {
        ObjectId _id PK
        ObjectId userId FK
        string userRole
        string action
        string resource
        string resourceId
        string ipAddress
        Date timestamp
    }
```

---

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
- [x] Phase 8: Polish & Security (XSS HTML sanitization, HIPAA audit logging on visits/reports, session expiry auto-redirect, error boundaries and loading states, demo credentials banner, action confirmation dialogs)
- [x] Phase 9: Simulator & Evaluation (SimPy 30-replication discrete event simulation, real measured evaluation tables, sensitivity sweep, anti-starvation mathematical proof, comprehensive project report)
- [x] Phase 10: Final Verification (Full end-to-end database seed, 41/41 Vitest unit & integration tests passing, Next.js production build with 27 routes compiled, clinical workflows validated)

## Simulation & Empirical Evaluation (Phase 9)
A full Monte Carlo discrete-event simulation was developed using `SimPy 4.1` (`simulator/simulate.py`) to benchmark MediQueue against conventional FIFO queue dispatching across 30 independent 8-hour clinical shifts ($N=30$ replications).

### Measured Operational Results (Empirical Data)
| Performance Metric | Baseline FIFO | MediQueue Optimized | Clinical Impact |
|:---|:---:|:---:|:---:|
| **Overall Mean Wait Time** | $4.06 \pm 2.68\text{ min}$ | **$3.38 \pm 2.11\text{ min}$** | **$16.7\%$ overall wait reduction** |
| **Median Wait Time ($P_{50}$)** | $1.81\text{ min}$ | **$0.64\text{ min}$** | **$64.6\%$ faster median access** |
| **90th Percentile Wait ($P_{90}$)** | $11.49\text{ min}$ | **$10.74\text{ min}$** | **$6.5\%$ tail wait reduction** |
| **$P_0$ (STAT Emergency) Wait** | $4.54\text{ min}$ | **$1.50\text{ min}$** | **$67.0\%$ faster emergency resuscitation** |
| **$P_1$ (Urgent Case) Wait** | $3.94\text{ min}$ | **$1.59\text{ min}$** | **$59.5\%$ faster urgent treatment** |
| **$P_2$ (Scheduled Appointment) Wait**| $4.10\text{ min}$ | **$2.16\text{ min}$** | **$47.2\%$ faster scheduled consultation** |
| **$P_3$ (Routine Walk-in) Wait** | $4.09\text{ min}$ | $5.39\text{ min}$ | Safe, controlled triage holding |
| **Doctor Shift Utilization** | $72.21\%$ | $71.13\%$ | Maintained throughput ($\sim 82$ patients/shift) |
| **Gini Fairness Index** | $0.677$ | $0.747$ | Calibrated equity tradeoff |

- **Anti-Starvation Mathematical Proof**: Routine walk-in patients ($P_3$, initial score $100$) accumulate score at $\lambda_{\text{age}} = 2.05\text{ pts/min}$. At $t^* = 97.56\text{ min}$, an unserved $P_3$ patient reaches a score of $300$, mathematically surpassing fresh $P_1$ urgent arrivals and preventing queue starvation.
- **Simulation Artifacts**:
  - `simulator/results/results.csv`: Complete run-by-run metrics across all 30 replications.
  - `simulator/results/comparison.png`: Generated visual comparison chart of wait distributions and priority levels.
  - `simulator/results/sensitivity.png`: Sensitivity curves across arrival intensities $\lambda \in [6..20]\text{ patients/hr}$.
  - `PROJECT_REPORT.md`: Comprehensive academic evaluation and system design report.

## Polish & Production Security (Phase 8)
- **Input Sanitization**: `lib/utils/sanitize.ts` strips HTML tags, `<script>` injection, javascript URIs, and dangerous characters from clinical notes, chief complaints, diagnoses, and prescriptions before database persistence.
- **HIPAA / NABH Audit Trail**: Mandatory compliance audit entries created on `GET /api/visits` and `GET /api/reports`, logging the user ID, accessed resource, and timestamp.
- **Session Expiry Redirection**: SWR fetcher detects HTTP 401 Unauthorized responses and automatically redirects the browser to `/login?error=SessionExpired`.
- **Error Boundaries & Loading States**: Route-level Next.js `error.tsx` and `loading.tsx` implementations for `(patient)`, `(doctor)`, and `(admin)` portals, plus a global root `app/error.tsx` and `app/not-found.tsx` 404 page.
- **Viva Demo Credentials Banner**: `components/layout/DemoBanner.tsx` floating widget in dev mode allowing one-click copy of Patient, Doctor, and Admin credentials during project evaluations and vivas.
- **Action Confirmation Dialogs**: Interactive confirmation alerts prior to taking doctors offline (`DoctorOfflineDialog`) or finalizing consultations (`ConsultationConfirmDialog`).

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
