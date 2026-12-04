# SHROMIKSHIELD — Frontend Agent and Component Responsibilities

**Purpose:** Establish the responsibilities and boundaries of the AI coding agent(s), frontend modules, and domain services. “Agent” in this document means either an AI development agent or a software component; the distinction is made explicit below.

## 1. Operating rules for the AI development agent

The coding agent must:

1. Treat `PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `TASKS.md`, and `MEMORY.md` as the implementation contract.
2. Use the Design Ideas PDF as a visual reference only. It explicitly says its images are general UI references, not actual SHROMIKSHIELD screens.
3. Preserve the product's human-in-the-loop safety model. AI output is advisory; officers make case-link decisions and authorized verifiers decide closure.
4. Never block report submission because speech recognition, classification, semantic matching, or another AI stage failed.
5. Keep original worker submissions separate from AI-generated transcription, extraction, classification, and summaries.
6. Avoid adding features not present in the source requirements.
7. Use role-based access in the UI, while recognizing that API authorization is the actual security boundary.
8. Use synthetic/demo data only when clearly labelled. Never present invented values as real factory measurements.
9. Avoid unrelated features visible in third-party reference screenshots.
10. Record unresolved product decisions instead of silently guessing.
11. Use shadcn/ui as the shared component foundation. Reuse and compose project-owned components from the shared UI directory before creating new primitives.
12. Customize shadcn/ui components through their local source and shared Tailwind/CSS-variable theme tokens; preserve accessibility, keyboard behavior, and established component variants.

## 2. AI development-agent roles

These are suggested task boundaries for parallel AI-assisted development. They are not additional runtime agents in the product.

| Development agent | Responsibility | Owns | Must coordinate with |
|---|---|---|---|
| Product/requirements agent | Convert approved scope into implementation-ready stories and verify traceability | Requirement IDs, acceptance checklist, scope control | All agents |
| Design-system agent | Translate reference images and design principles into tokens and reusable shadcn/ui-based components | `DESIGN.md` implementation, shared UI primitives, component variants and theme customization | Page agents |
| Frontend architecture agent | Set up React/Vite/Tailwind structure, routing, shared state conventions, API client | App shell, routes, auth guard, shared types | All page agents |
| Worker portal agent | Build Bangla-first SafeVoice submission and tracking flows | Worker pages and forms | API, design-system |
| Operations dashboard agent | Build officer dashboard, HazardLink review, map, case management, ShieldVerify | Officer and verifier pages | API, design-system |
| Management dashboard agent | Build aggregate management/impact views | Management page and charts | API, operations |
| QA/integration agent | Validate role boundaries, flows, responsive states, error handling, and acceptance criteria | Test plan, integration fixes | All agents |

One developer/agent may perform multiple roles. These roles do not imply a requirement for a multi-agent runtime architecture.

## 3. Runtime frontend modules and responsibilities

### 3.1 Application shell
- Resolves authenticated user and role.
- Provides role-aware navigation.
- Hosts page routes and shared layout.
- Handles global loading, errors, and unauthorized states.
- Must not expose protected pages merely because a user knows a URL.

### 3.2 Public experience
- Landing page communicates product purpose, problem, solution, feature set, social impact, login, and demo entry.
- Login page authenticates and routes based on server-provided role.
- Does not invent registration or password-recovery flows.

### 3.3 Worker portal / SafeVoice
- Collects report type, voice or text, optional photo, factory/location context, and protected-reporting selection.
- Presents transcription for correction where available.
- Preserves original content and permits submission after AI failure.
- Displays report reference and status tracking.
- Exposes emergency instructions/contact information independently of AI.

### 3.4 Safety officer workspace
- Shows workload and priority summaries.
- Presents report/case queues and timelines.
- Opens original evidence.
- Allows permitted assignment and corrective-action updates.
- Exposes HazardLink and recurrence suggestions for review.

### 3.5 HazardLink review module
- Renders candidate report relationships and the explanation/evidence for each.
- Shows both supporting and contradictory evidence when supplied.
- Communicates uncertainty and pending human review.
- Sends confirm/reject decisions to the backend.
- Does not itself decide whether reports share a physical cause.

### 3.6 Hazard Map module
- Renders floor/department-level reported hazard counts and case priorities.
- Provides filters and legend.
- States that unreported areas are not necessarily safe.
- Does not invent a floor plan or infer safe areas.

### 3.7 Case Management & ShieldVerify
- Shows case state, linked source reports, timeline, assigned officer/action owner, due date, remediation evidence, verifier, and audit events.
- Separates “action completed” from “verified closure.”
- Allows authorized verification or reopening and surfaces worker reopening requests.

### 3.8 Management & Impact module
- Displays role-appropriate aggregate metrics.
- Does not reveal unrestricted worker identities.
- Uses period- and scope-labelled data.
- Does not manufacture SDG indicators.

## 4. Product service boundaries

The frontend consumes services; it does not implement the AI pipeline itself.

| Service / subsystem | Responsibility | Frontend responsibility |
|---|---|---|
| Authentication and RBAC | Authenticate users and enforce role permissions | Login, role-aware routing, permission-aware controls |
| Report service | Store and retrieve original reports and metadata | Submit, list, view, track |
| File/evidence service | Store audio, photos, and remediation evidence | Upload, preview, label evidence origin |
| Speech AI | Transcribe Bangla voice | Show processing state, transcript, correction, failure fallback |
| Text processing / hazard extraction | Normalize text and extract possible category/details | Display AI-derived fields as suggestions |
| Semantic matching / HazardLink | Suggest potentially related reports | Show relationships and evidence; collect officer decision |
| RiskPulse / prioritization | Produce explainable review priority and emergency flags | Show priority, explanation, missing information, and override state |
| RecurrenceGuard | Compare reports with active/resolved cases and identify possible recurrence | Show recurrence suggestions and prior case references |
| Case/action workflow | Assignment, corrective actions, due dates, escalation, verification | Render and submit authorized actions |
| Analytics | Aggregate reports, actions, response time, verified closures, recurrence | Render charts and KPI summaries |
| Audit log | Record material actions | Display event history; do not fabricate audit entries |

## 5. Data flow

### 5.1 Report submission path
1. Worker enters text and/or records voice; photo is optional.
2. Frontend submits the original user content and location/context to the report service.
3. The report service returns a report reference/identifier.
4. AI processing may run asynchronously or separately.
5. Frontend may retrieve transcription, extraction, classification, matching, and priority results when available.
6. If AI fails, the report remains submitted and the original input remains available.

### 5.2 HazardLink path
1. Matching service returns candidate related reports and contextual signals.
2. Frontend displays candidate reports, evidence, contradictions, and uncertainty.
3. Officer confirms or rejects the relationship.
4. Backend records the decision and updates the case/report relationship.
5. Frontend refreshes the case timeline and relationship state.

### 5.3 Corrective-action and verification path
1. Officer assigns an action, owner, and due date.
2. Action owner records progress and remediation evidence.
3. Authorized verifier reviews evidence/inspection result.
4. Verifier confirms closure or reopens the case.
5. Backend records audit events; frontend displays the resulting timeline and status.

### 5.4 Management analytics path
1. Analytics service returns aggregated metrics within the management user's scope.
2. Frontend applies only supported filters and visualizations.
3. Management sees aggregate information without unrestricted worker identity details.

## 6. Shared contracts and coordination rules

- Shared TypeScript types should be defined before page agents create local duplicate models.
- Use the configured shadcn/ui components and shared theme conventions across page modules; page agents should not create duplicate base controls or introduce a competing component library.
- Product-specific UI should compose shared shadcn/ui primitives; customization must preserve accessibility and keyboard behavior.
- API response fields must be treated as authoritative; do not derive unsupported fields in the UI.
- Unknown values must remain unknown or “not provided,” not silently default to zero, “Low,” or “Safe.”
- Status transitions must be driven by server responses.
- Role permissions must be centralized and reused by route guards and action controls.
- All agents must use the same status labels, hazard category labels, and date/number formatting conventions.
- Any mock API response must be marked as mock/demo data and kept replaceable by a real service.
- No page agent may introduce new product scope without an explicit product decision.

## 7. Required handoff artifacts

- Product/requirements: acceptance criteria mapped to page/component.
- Design-system: tokens, typography, buttons, cards, form controls, badges/statuses, navigation, chart conventions.
- Architecture: route map, shared types, API client conventions, auth state contract.
- Page agents: functional page, responsive behavior, loading/empty/error/permission states, tests.
- QA/integration: completed acceptance checklist, known gaps, and reproducible defects.
