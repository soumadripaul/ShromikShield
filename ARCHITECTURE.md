# SHROMIKSHIELD — Frontend Architecture

## 1. Architecture goals

- Deliver a responsive, Bangla-first worker reporting experience and role-aware operational dashboards.
- Keep public, worker, officer/verifier, and management experiences logically separated.
- Preserve original report evidence and clearly distinguish AI-derived content.
- Make the complete report-to-verification workflow understandable in the UI.
- Keep AI processing and business rules behind backend services.
- Support an MVP implementation without introducing unsupported infrastructure or features.

## 2. Confirmed frontend stack

The confirmed frontend stack for the worker PWA and admin dashboard is **React + TypeScript + Vite + Tailwind CSS + shadcn/ui**.

| Layer | Technology / approach | Rationale / boundary |
|---|---|---|
| UI framework | React | Confirmed frontend stack |
| Language | TypeScript | Confirmed frontend stack; use for shared domain and API contracts |
| Build tooling | Vite | Confirmed frontend stack |
| Styling | Tailwind CSS | Confirmed frontend stack |
| Component system | shadcn/ui | Confirmed component foundation; components are added to and maintained in the project source |
| Routing | React Router or equivalent client router | Route separation is required; exact router is not specified |
| Server data | API client plus query/cache layer (e.g. TanStack Query) | Recommendation for request lifecycle and cache; choose one |
| Local UI state | React state/context or a small state library | Keep local interaction state separate from server data |
| Forms | React-controlled forms with schema validation | Supports reliable worker/report and action forms |
| Charts | A React chart library or accessible SVG charts | Use only for specified dashboard metrics |
| Floor map | SVG/CSS floor/department representation | Design reference supports simple floor map; no GPS/3D requirement |
| Testing | Vitest + React Testing Library; browser-level test runner if available | Recommended verification tooling |

Do not add a state-management library, chart library, component framework, or PWA/offline plugin without checking whether it is needed. Offline drafts are a stretch enhancement, not a baseline requirement.

## 3. Application route map

Exact URL strings are implementation choices; the logical route groups are required.

| Route group | Initial route | Page | Access |
|---|---|---|---|
| Public | `/public` | Landing | Public |
| Public | `/login` | Login | Public |
| Worker | `/worker/report` | Reporting portal | Worker / representative |
| Worker | `/worker/track` | Report tracking | Worker with valid private reference/session |
| Operations | `/operations` | Safety officer dashboard | Safety officer |
| Operations | `/operations/hazard-link` | HazardLink AI intelligence | Safety officer / authorized reviewer |
| Operations | `/operations/map` | Hazard Map | Authorized factory users |
| Operations | `/operations/cases/:caseId` | Case details and ShieldVerify | Safety officer, action owner, authorized verifier according to permissions |
| Management | `/management` | Management & Impact dashboard | Management |

The backend must define the exact permission matrix. Frontend route guards are a usability layer, not a substitute for API authorization.
The current frontend scaffold renders placeholders for unimplemented pages and does not provide authentication or authorization. The root route opens the public landing page; visitors can continue to login or use the visible demo entry points.

## 4. Component hierarchy

```text
App
├── PublicLayout
│   ├── LandingPage
│   └── LoginPage
├── WorkerLayout
│   ├── WorkerReportPage
│   │   ├── ReportTypeSelector
│   │   ├── VoiceRecorder
│   │   ├── TextReportEditor
│   │   ├── TranscriptReview
│   │   ├── EvidenceUploader
│   │   ├── FactoryLocationSelector
│   │   ├── ProtectedReportingNotice
│   │   └── SubmissionResult
│   └── ReportTrackingPage
├── OperationsLayout
│   ├── OfficerDashboard
│   │   ├── MetricCards
│   │   ├── PriorityQueue
│   │   ├── RecurringHazardsPanel
│   │   └── OverdueActionsPanel
│   ├── HazardLinkPage
│   │   ├── CandidateReportGroup
│   │   ├── RelationshipEvidence
│   │   ├── ContradictoryEvidence
│   │   └── HumanDecisionControls
│   ├── HazardMapPage
│   │   ├── FloorDepartmentMap
│   │   ├── MapLegend
│   │   └── MapFilters
│   └── CaseManagementPage
│       ├── CaseSummary
│       ├── SourceReportList
│       ├── CaseTimeline
│       ├── AssignmentPanel
│       ├── CorrectiveActionList
│       ├── RemediationEvidence
│       ├── VerificationPanel
│       └── AuditTrail
└── ManagementLayout
    └── ImpactDashboard
        ├── AggregateMetricCards
        ├── DepartmentStatistics
        ├── ResponseTimeView
        ├── VerifiedClosureView
        └── RecurrenceTrends
```

Shared components should include `Button`, `Input`, `Select`, `Textarea`, `FileUpload`, `StatusBadge`, `PriorityLabel`, `MetricCard`, `DataState` (loading, empty, error, and permission-denied), `ConfirmDialog`, `PageHeader`, and `EvidencePreview`.

## 5. State management

### 5.1 Server state
Treat reports, cases, actions, user permissions, AI suggestions, and analytics as server-owned data. Fetch and cache them through a single query/data layer. Invalidate or refetch affected resources after mutations.

### 5.2 Client/UI state
Keep ephemeral state local where possible:
- Current report form values.
- Recording state and transcript editing buffer.
- Selected filters and map selection.
- Expanded evidence panels.
- Pending confirmation dialogs.
- Current tab or view selection.

Do not duplicate server-owned status in a global client store unless required for an optimistic interaction. Server response is authoritative.

### 5.3 Authentication state
Maintain authenticated user identity and role from the authentication service. Centralize:
- Current user and role.
- Session validity/loading state.
- Route access rules.
- Action permission checks.

Never trust a role value selected or edited by the browser.

## 6. API integration boundaries

The project blueprint proposes a FastAPI backend and lists these endpoints:

```text
POST   /api/reports
GET    /api/reports
GET    /api/reports/{id}
POST   /api/reports/{id}/analyze

GET    /api/cases
GET    /api/cases/{id}
POST   /api/cases/{id}/assign
POST   /api/cases/{id}/verify
POST   /api/cases/{id}/resolve

GET    /api/dashboard/analytics
```

These are proposal-level endpoints, not a complete finalized API contract. The frontend team must confirm request/response schemas, authentication mechanism, pagination, filtering, upload endpoints, and any endpoints for link confirmation/rejection, reopening, action creation/update, report tracking, map data, and management analytics before integration. Do not invent endpoint paths or payload fields in production code.

The current SafeVoice `reportService` is a clearly labelled in-memory demo only. Its `DemoReport` shapes and generated references are not backend contracts; original text/audio/photo remain browser-memory data and are not uploaded or persisted.

### 6.1 Suggested frontend service modules
- `authService`: login, current user, logout/session handling.
- `reportService`: create/list/get/track reports and upload evidence.
- `aiService`: retrieve analysis/transcription/matching/priority results if exposed separately.
- `caseService`: list/get cases, assign, update actions, verify, resolve/reopen.
- `analyticsService`: aggregate dashboard data.
- `locationService`: retrieve factory/building/floor/department/asset options if supported.

The module names are frontend organization choices; actual API contracts remain backend-defined.

## 7. Data presentation contracts

### 7.1 Original vs derived content
Represent the following as distinct UI concepts:
- Original text supplied by worker.
- Original audio/photo evidence.
- AI transcription.
- AI-normalized text or extracted fields.
- AI hazard classification and confidence/uncertainty if supplied.
- AI candidate relationships and explanation.
- Human-confirmed relationship decision.

Never overwrite the original report with a transcript or AI-normalized version.

### 7.2 Hazard categories
The original blueprint proposes this limited taxonomy:
- H01 Electrical hazards
- H02 Fire and explosion
- H03 Structural hazards
- H04 Machinery hazards
- H05 Chemical hazards
- H06 Workplace ergonomics
- H07 Environmental hazards
- H08 Other / unknown

Treat this as the proposal's MVP taxonomy. Display labels should be localized where translations are supplied; do not add categories without approval.

### 7.3 Risk prioritization
The blueprint includes an illustrative score:
`R = 0.40S + 0.25F + 0.20U + 0.15E`
where severity, frequency/recurrence, unresolved duration, and exposure are normalized to 0–100. The proposal explicitly says this is not an occupational safety standard. The frontend must display backend-provided scores and explanations, not calculate or validate safety risk independently. Critical/immediate-danger escalation must not wait for a score.

### 7.4 Status and uncertainty
The backend must define canonical statuses. Frontend labels should distinguish:
- Submitted / processing / analysis unavailable (if those states are returned).
- AI-suggested / pending human review.
- Human-confirmed / rejected relationship.
- Open / assigned / action in progress / awaiting verification / verified / reopened, only where these states are part of the approved workflow contract.

Do not create new status transitions solely to make the UI look complete.

## 8. Security, privacy, and safety boundaries

- Enforce role-based route visibility and action permissions.
- Assume the API independently enforces all authorization.
- Avoid worker identity in management aggregates.
- Protected reporting must communicate confidentiality and anonymity limits.
- Do not place sensitive report content in URLs, analytics events, or client logs.
- Keep original evidence access restricted by role.
- Treat file names and metadata as untrusted input.
- Show emergency guidance without depending on AI.
- Never state that a location is safe because it has no reports.
- Preserve a visible audit history for relevant case actions.

## 9. Responsive behavior

- Worker reporting: mobile-first, simple controls, minimal typing, clear voice/text alternatives, low-bandwidth behavior.
- Officer and management dashboards: responsive layouts that retain the priority queue, evidence, timeline, and metric hierarchy on narrower screens.
- Map: maintain readable labels and legend; do not rely only on color.
- Evidence: images/audio should fit the available viewport without obscuring case context.

## 10. Error handling and observability

Every data-driven page must handle:
- Loading.
- Empty result.
- API/network failure.
- Permission denial.
- Invalid/stale reference.
- Upload failure.
- AI processing failure.
- Partial AI results.

AI failure must not invalidate a submitted report. Errors should be actionable and avoid exposing stack traces, tokens, or internal implementation details.

## 11. Build and integration sequence

1. Establish route shell, authentication contract, shared types, and design tokens.
2. Build worker submission UI and report confirmation/tracking.
3. Connect report and evidence APIs.
4. Integrate transcript/AI result presentation without blocking submission.
5. Build officer dashboard and case views.
6. Build HazardLink review and human decision controls.
7. Build case actions, ShieldVerify, and audit timeline.
8. Build Hazard Map and management/impact analytics.
9. Complete responsive, accessibility, permission, and failure-state testing.
