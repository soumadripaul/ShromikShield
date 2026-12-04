# SHROMIKSHIELD — Frontend Project Memory

This file contains durable project context and constraints that the AI coding agent must retain across implementation sessions.

## 1. Product identity

- Name: **SHROMIKSHIELD**.
- Positioning: **AI-Powered Workplace Hazard Intelligence and Prevention Platform**.
- Tagline in the proposal: **Every Voice. Every Hazard. Every Life.**
- Product focus: Bangladesh-focused, Bangla-first workplace hazard reporting and intelligence, initially framed around RMG factories.
- Primary SDG alignment stated in the proposal: **UN SDG 8, Target 8.8**.
- Core value: turn fragmented worker reports into connected, prioritized, trackable, human-verified safety cases.

## 2. Source files and authority

The project materials supplied for this documentation are:

1. `Shromik Shield design Ideas.pdf` — visual and functional UI reference collection. It states that the images are general UI references, not actual SHROMIKSHIELD screens.
2. `ShromikShield_Proposal.docx` and `ShromikShield_Proposal.pdf` — product proposal and feature/experience context.
3. `ShromikShield_Idea.pdf` — idea/proposal analysis and implementation context.
4. `SHROMIKSHIELD_Idea_Proposal_and_Implementation_Blueprint.docx` — technical and implementation blueprint.

Use the proposal/blueprint for product behavior and scope. Use the Design Ideas PDF for visual direction. If references conflict, do not silently reconcile them; record the conflict and ask for an approved decision.

## 3. Core product lifecycle

`Report → Understand → Connect → Prioritize → Investigate → Remediate → Verify → Monitor recurrence`

The frontend should make this lifecycle visible:
- Worker reports.
- AI interprets and suggests.
- Officer reviews and acts.
- Authorized verifier confirms or reopens.
- Management reviews aggregate outcomes.

## 4. Roles to remember

- Worker / worker representative: submits reports, tracks status, flags unresolved issues.
- Safety officer: reviews reports, AI suggestions, priority, evidence; assigns corrective action.
- Authorized verifier: reviews remediation evidence/inspection and verifies or reopens.
- Management: sees aggregate performance and trends without unrestricted worker identity access.

Management and officer views may be combined in the prototype, but role-based permissions still apply.

## 5. Signature features

- **SafeVoice:** Bangla voice/text, optional evidence, protected reporting, reference tracking, emergency guidance.
- **HazardLink AI:** Context-aware matching of potentially related reports using meaning, factory, area, asset, and time; explain why a link was suggested.
- **RiskPulse:** Explainable review priority, immediate-danger override, missing-information flags, officer override.
- **RecurrenceGuard:** Compare new reports with active/resolved cases and flag possible recurrence.
- **ShieldVerify:** Action owner, due date, remediation evidence, verifier, audit trail, worker reopening request.
- **HazardMap:** Floor/department view of reported hazard counts and case priorities; no claim that unreported areas are safe.
- **Impact dashboard:** Open/overdue cases, response time, verified closures, recurrence trends, role-based aggregate views.

## 6. Hazard taxonomy

The original blueprint proposes the following MVP categories:

| ID | Category |
|---|---|
| H01 | Electrical hazards |
| H02 | Fire and explosion |
| H03 | Structural hazards |
| H04 | Machinery hazards |
| H05 | Chemical hazards |
| H06 | Workplace ergonomics |
| H07 | Environmental hazards |
| H08 | Other / unknown |

Do not add or rename categories without approval. Localized labels should preserve the same category identity.

## 7. Safety and privacy invariants

These rules must never be weakened for visual convenience:

- Original worker submissions are preserved unchanged.
- AI transcription, normalization, classification, summary, and matching output are separate derived information.
- Failed AI processing does not block report submission.
- Immediate-danger guidance and escalation do not depend on AI.
- AI-suggested relationships are not proof of a shared cause.
- A human officer confirms or rejects suggested report relationships.
- Risk scoring supports investigation priority; it is not a validated occupational safety standard.
- Authorized human verification is required for resolution.
- Worker identity is not exposed unrestrictedly to management.
- Protected reporting must explain confidentiality and anonymity limits.
- No worker leaderboards or surveillance.
- SHROMIKSHIELD complements independent complaint mechanisms; it does not replace them.
- The product is not an emergency dispatch service, safety certification tool, general HR grievance system, or employee monitoring platform.

## 8. Technical context

The blueprint proposes:
- Frontend (confirmed): React + TypeScript + Vite + Tailwind CSS + shadcn/ui.
- Backend: Python + FastAPI.
- Database: PostgreSQL.
- Vector search: pgvector.
- AI/NLP: Whisper, Sentence Transformers, scikit-learn.
- Authentication: role-based access control.
- Deployment examples: Vercel + Render or suitable provider.

The frontend must not implement backend AI logic. It consumes API results and presents them clearly.
The confirmed frontend component foundation is shadcn/ui; use its project-owned components and shared Tailwind/CSS-variable theme conventions.

The blueprint lists these proposed endpoints:
- `POST /api/reports`
- `GET /api/reports`
- `GET /api/reports/{id}`
- `POST /api/reports/{id}/analyze`
- `GET /api/cases`
- `GET /api/cases/{id}`
- `POST /api/cases/{id}/assign`
- `POST /api/cases/{id}/verify`
- `POST /api/cases/{id}/resolve`
- `GET /api/dashboard/analytics`

These endpoints are not a complete finalized API specification. Confirm schemas and missing actions with the backend owner before integration.

## 9. Important design-reference observations

- Landing page: dark navy hero, bold headline, concise copy, feature cards, dashboard preview.
- Worker portal: report type choices Incident / Near Miss / Hazard and prominent voice action.
- Officer dashboard: KPI cards, priority queue, unresolved/recurring/overdue views, department statistics.
- HazardLink: multiple reports connected to one potential hazard, matching explanation, human confirmation; graph view is a reference option.
- Hazard Map: floor plan, hotspots, filters, priority indicators, readable legend.
- Case management: case summary, evidence, assigned officer, deadlines, remediation, verification, reopening.
- Management: resolution rate, recurrence, response time, department statistics, SDG impact metrics.
- Design PDF's images are inspiration, not authoritative SHROMIKSHIELD screens.

## 10. Known constraints and non-goals

- MVP should remain focused on the report-to-verified-resolution workflow.
- Automated computer-vision hazard detection is deferred; photographs are evidence only.
- Do not claim reliable production-grade Bangla speech recognition without evaluation.
- Do not train a new foundation model as part of frontend work.
- Offline drafts, PDF export, and configurable notifications are stretch enhancements after core flow stability.
- GPS and 3D factory modelling are not required.
- Do not invent exact risk thresholds, SDG impact formulas, factory floor plans, API schemas, authentication methods, or privacy guarantees.
- Use fictional/synthetic demonstration data unless real data use is authorized; label it clearly.

## 11. Open decisions to resolve with the project owner/backend team

1. Exact authentication mechanism, credential format, session behavior, and logout contract.
2. Final role/permission matrix, including who can view protected reports and worker identity.
3. Exact report and case status enums and permitted transitions.
4. Whether worker tracking uses a private reference alone, an authenticated session, or both.
5. Upload endpoints, file limits, accepted formats, and evidence retention policy.
6. Factory/building/floor/department/asset data schema and whether a floor-plan asset exists.
7. AI result schema: transcription, extraction, classification, confidence/uncertainty, matching evidence, contradictory evidence, and priority explanation.
8. API action for confirming/rejecting HazardLink relationships.
9. API actions for creating/updating corrective actions and submitting worker reopening requests.
10. Canonical emergency instructions and contact information for each deployment context.
11. Approved metric definitions, reporting periods, and SDG impact indicators.
12. Whether PDF export is included in the current MVP.
13. Whether language beyond Bangla is required.
14. Whether the login page needs any additional account flows.

Do not fill these gaps with invented behavior. Mark dependent UI as pending contract or show a deliberate unavailable state until the owner supplies the decision.

## 12. Agent operating reminder

When resuming work:
1. Read this file and `PRD.md`.
2. Check `TASKS.md` for completed and blocked items.
3. Verify current code and API contracts before changing architecture.
4. Preserve all safety/privacy invariants.
5. Keep the implementation within documented scope.
6. Update these docs when an approved decision changes the product.

## 13. Current frontend implementation status

- Completed: FND-01–02, FND-06–11, and QA-08. The Vite/Tailwind/shadcn setup builds, route groups and page placeholders exist, shared page/status/priority/metric primitives and reusable data states are available, and shared CSS-variable tokens plus the `@/` alias are configured.
- Partial UI only: SafeVoice has report-type selection, text input, browser audio recording/upload, optional photo preview, a privacy notice, generic immediate-danger guidance, and an in-session reference lookup.
- Partial UI only: The operations area now has a synthetic Safety Officer dashboard, HazardLink review, and demo case-detail/ShieldVerify surface. These illustrate workload, priority, candidate matching evidence, human decisions, source evidence, timeline, action, audit, and verification states but are not live data or state-changing workflows.
- Demo boundary: SafeVoice uses a clearly labelled in-memory `reportService` with demo-only types and `SS-DEMO-*` references. It retains original text/audio/photo and supports in-session reference lookup, but sends nothing to a server and provides no real receipt/status.
- P4 boundary: management export is an explicitly disabled demo control without an approved export contract; no SDG impact indicators or causal claims are presented.
- Follow-up QA: the landing page explicitly lists RiskPulse, RecurrenceGuard and HazardMap plus proposal-level SDG 8 / Target 8.8 context. Automated Vitest and React Testing Library coverage is available for landing content, demo route guards and report-service behavior.
- Pending: route/auth/API foundation and every other product area. SafeVoice still needs finalized transcription, upload, location, server submission/tracking, reopening, and emergency-contact contracts/content. Consult `TASKS.md` for task IDs.
- Validation: production build, focused lint on changed frontend files, and browser smoke checks for the demo submission/reference flow and route placeholder pass. Full-project lint still reports issues in untouched generated shadcn files and `src/hooks/use-mobile.ts`.
- Exact next step: get backend approval for auth plus report request/response, upload, and location schemas; replace the demo-only types and in-memory service with the approved contract without allowing AI processing to block original-content submission. Confirm tracking contract before implementing server-backed lookup.
