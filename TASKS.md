# SHROMIKSHIELD — Frontend Implementation Tasks

## Frontend demo implementation roadmap

This roadmap applies only to the remaining frontend demo work. Backend, authentication provider,
database, and production API integration are explicitly out of scope. Demo values must be clearly
labelled as synthetic and should look operationally realistic. UI mutations stay in memory and
must not imply that a server accepted or persisted a decision.

### P1 — Complete the visible case journey

Build the smallest coherent demo workflow from report receipt through human investigation and
verification. P1 is complete when a user can navigate a realistic worker-to-officer-to-verifier
journey using only synthetic data.

| Remaining task IDs | Deliverable |
|---|---|
| FND-03, FND-04, FND-05, FND-07 | Demo domain types, centralized demo API client, role switch/login state, route guards, and reusable loading/error/permission states |
| WRK-05, WRK-08, WRK-10, WRK-11, WRK-12, WRK-13, WRK-14 | Transcript review, demo location options, confirmation/reference, tracking, reopening request, emergency guidance, and worker acceptance paths |
| OFF-01, OFF-05, OFF-06, OFF-07, OFF-08 | Role-gated demo officer shell, report/evidence detail, case timeline, overdue actions, and dashboard states |
| HLA-01, HLA-02, HLA-03, HLA-04, HLA-05, HLA-06, HLA-08 | Typed demo candidates, matching explanations, supporting/contradictory evidence, uncertainty, confirm/reject, and edge-state review |
| CASE-04, CASE-05, CASE-06, CASE-07, CASE-08, CASE-09 | Evidence attachment, verifier review, verify/reopen demo actions, reopening requests, audit trail, and action-complete versus closure separation |
| QA-01, QA-02, QA-03, QA-04, QA-05, QA-06, QA-07 | Core journey, role navigation, AI fallback, original-versus-AI evidence, responsive/keyboard checks, contrast, and demo-data labelling |

### P2 — Complete operations and investigation surfaces

Add the remaining officer workflows that support the P1 case journey but are not required for the
first happy path.

| Remaining task IDs | Deliverable |
|---|---|
| OFF-02, OFF-03 | Fully representative recurring-hazard and AI-connected summaries using realistic synthetic metrics |
| OFF-04 | Complete priority queue filters and report/case list interactions |
| HLA-07 | Simple graph-like relationship view only if it improves clarity over the existing candidate/evidence layout |
| CASE-01 | Refine case summary and source-report presentation where the P1 journey exposes additional data |

### P3 — Add remaining supporting areas

Build the product areas that do not block the core report-to-verification journey.

| Remaining task IDs | Deliverable |
|---|---|
| PUB-01, PUB-02, PUB-03, PUB-04, PUB-05 | Landing page, product positioning, illustrative dashboard preview, demo login flow, and responsive public pages |
| MAP-01, MAP-02, MAP-03, MAP-04, MAP-05, MAP-06 | Synthetic floor/department map data, hotspots, filters, legend, safety notice, and unavailable-data states |
| IMP-01, IMP-02, IMP-03, IMP-04, IMP-05 | Documented demo metric definitions, realistic aggregate KPIs, department statistics, recurrence trends, and aggregate-only presentation |
| QA-08, QA-09 | Production build verification and management aggregate/scope verification |

### P4 — Polish and stretch/demo enhancements

Complete optional improvements only after P1-P3 are stable.

| Remaining task IDs | Deliverable |
|---|---|
| IMP-06 | Clearly simulated monthly export or disabled demo control until an approved export contract exists |
| IMP-07 | No unsupported SDG impact indicators unless approved realistic definitions are supplied |
| QA-10 | Optional polish and demo-review pass; do not expand product scope |

### P4 implementation status (2026-12-05)

- IMP-06: The management dashboard provides no simulated export file; its monthly export control is
  visibly disabled and explains that export requires an approved server contract.
- IMP-07: The management dashboard explicitly excludes unsupported SDG impact indicators and causal claims.
- QA-10: Added skip-navigation links, clearer active route treatment, visible reporting-period labeling,
  and a visible export-unavailability explanation without adding product scope.

### Follow-up polish and QA status (2026-12-05)

- Landing coverage now explicitly presents RiskPulse, RecurrenceGuard, HazardMap and the proposal-level
  UN SDG 8 / Target 8.8 context, while stating that no impact score or causal claim is generated.
- Vitest and React Testing Library are configured for focused component, route-guard and demo-service tests.
- Full ESLint now passes after correcting the mobile hook and limiting the Fast Refresh exception to
  generated shadcn/ui source components.

### P1-P4 completion rule

- Realistic demo values are required; invented values must be visibly labelled as demo/synthetic.
- Demo location names, report references, officers, owners, dates, counts, and statuses must remain
  consistent across pages.
- AI, risk, recurrence, and relationship results remain suggestions requiring human review.
- Action completion never implies verified closure.
- Unknown or unavailable values remain unknown or “not provided,” never zero or safe.
- All state-changing demo controls remain temporary until a real backend contract is approved.

### P1 implementation status (2026-12-05)

**Implemented demo UI**
- Demo role switching and role-aware operations/management route boundaries.
- Worker location selections, transcript review/correction, tracking status, and reopening request.
- HazardLink candidate selection, available/unknown evidence, uncertainty, and confirm/reject demo decisions.
- Case assignment, corrective-action editing, remediation evidence upload, ShieldVerify review,
  reopen/verify demo actions, worker reopening request presentation, and audit entries.
- Clear temporary-state, synthetic-data, and verification-pending boundaries throughout P1 screens.

**Not backend-connected**
- Authentication identity and API authorization.
- Report submission and reference persistence.
- Location and worker identity authorization.
- HazardLink and case mutation persistence.
- Remediation evidence storage and server verification.

**P1 validation completed**
- Production build passes.
- Browser smoke checks passed for role-gated operations access.
- Worker text submission, reference lookup, and reopening request were exercised.
- Case evidence upload and verified-closure demo state were exercised.

**Priority legend:** P0 = required for a coherent MVP/core workflow; P1 = required feature area but can follow the core reporting-to-case path; P2 = optional/stretch or dependent on confirmed data/API support.

## Current implementation checkpoint (2026-12-05)

| Area | Status |
|---|---|
| Complete | FND-01–02, FND-06–11, QA-08. The Vite app builds; route groups, page placeholders, shared page/status/priority/metric primitives, reusable data states, shadcn source components, theme tokens, shared `cn` utility, and the app TypeScript `@/` alias exist. |
| Partial: SafeVoice demo UI | WRK-01–04, WRK-07, WRK-09, and generic immediate-danger guidance from WRK-13. WRK-10–11 now use a clearly labelled, in-memory demo service that retains original text/audio/photo and supports demo-reference lookup; these do not complete the server-backed task definitions. |
| Partial: operations demo UI | OFF-02 and OFF-04 have synthetic dashboard and priority-queue surfaces. HLA-02 through HLA-06 have synthetic candidate-report and human-decision surfaces, including supporting/contradictory evidence. CASE-01, CASE-08, and verification-state presentation have a synthetic case-detail surface. These pages do not provide live APIs, permissions, assignments, mutations, or server-backed evidence/audit data. |
| Pending: foundation | FND-03–05: approved shared domain/API contracts, API client, and authentication/guards. |
| Pending: SafeVoice completion | WRK-05–06, WRK-08, WRK-10–14. There is no server submission, persistence, real tracking, or reopening request. Location options and approved emergency contacts are unavailable. |
| Pending: other product areas | OFF-01, OFF-03, OFF-05–08, HLA-01–08, remaining CASE-02–07 and CASE-09, MAP-01–06, IMP-01–07, PUB-01–05, QA-01–07, and QA-09–10. HazardLink, map, management, and public/login pages remain placeholders or unimplemented. |
| QA status | Production build (QA-08), focused lint for changed frontend files, and browser smoke checks pass (demo submission/reference lookup, unknown reference, and route placeholder). Full lint still fails on untouched shadcn exports and `src/hooks/use-mobile.ts`; QA-01–07 and QA-09–10 remain pending. |
| Unresolved prerequisite | Backend/product owners must finalize authentication and role/privacy rules, report/case status enums, report submission schemas, upload rules, location identifiers, report-reference/tracking behavior, AI result/failure contracts, and approved emergency instructions/contacts. The proposal-level endpoint list is not a production contract. |
| Exact next step | Obtain approval for the report submission contract (auth, `POST /api/reports` request/response, evidence upload, and location fields). Replace the demo-only types and in-memory `reportService` with the approved request/response and upload contracts, preserving original text/audio/photo and ensuring AI processing cannot block submission. Implement server-backed tracking only after its lookup/session contract is confirmed. |

## 1. Foundations

| ID | Priority | Task | Dependency | Definition of done |
|---|---|---|---|---|
| FND-01 | P0 | Set up the confirmed React + TypeScript + Vite + Tailwind CSS frontend | None | App builds and runs locally with TypeScript enabled |
| FND-02 | P0 | Define route groups and public/worker/operations/management layouts | FND-01, FND-08 | All requested pages have route placeholders |
| FND-03 | P0 | Define shared TypeScript domain types from approved API schemas | Backend contract | Reports, cases, actions, users, roles, AI suggestions, analytics are typed |
| FND-04 | P0 | Implement API client, error normalization, and request configuration | FND-03 | Pages do not make ad hoc duplicated fetch calls |
| FND-05 | P0 | Implement authentication state and role-aware route guards | Auth contract | Unauthorized role cannot open protected route through navigation or direct URL |
| FND-06 | P0 | Create design tokens and shared UI primitives using shadcn/ui | FND-10, FND-11, Design reference review | Shared typography, colors, spacing, buttons, fields, badges, cards, and states exist |
| FND-07 | P0 | Add loading, empty, error, and permission-denied patterns | FND-06 | Reusable states are available to all page modules |
| FND-08 | P0 | Initialize shadcn/ui and configure its project integration | FND-01 | shadcn/ui is initialized and its component/style configuration matches the Vite + Tailwind project |
| FND-09 | P0 | Configure the shadcn/ui import alias and shared utilities | FND-08 | The `@/` alias resolves correctly and shared utilities such as `cn` are available |
| FND-10 | P0 | Configure shared shadcn/ui theme tokens and CSS variables | FND-08 | Shared colors, radius, and related theme values are defined centrally and align with `DESIGN.md` |
| FND-11 | P0 | Add the initial shared shadcn/ui components required by the application | FND-09, FND-10 | Required baseline controls are available from the shared UI directory and retain accessible behavior |

## 2. Public experience

| ID | Priority | Task | Dependency | Definition of done |
|---|---|---|---|---|
| PUB-01 | P1 | Build landing-page hero and product positioning | FND-06 | Purpose, headline, supporting copy, login/demo actions are present |
| PUB-02 | P1 | Add problem, solution, signature features, and social-impact content | PUB-01 | Required content is covered without unsupported claims |
| PUB-03 | P1 | Add dashboard preview or illustrative product visual | PUB-01 | Synthetic/demo content is labelled |
| PUB-04 | P1 | Build login form and feedback states | FND-05 | Valid/invalid/loading/error flows are represented |
| PUB-05 | P1 | Test public pages at mobile/tablet/desktop widths | PUB-01, PUB-04 | No critical overflow or inaccessible controls |

## 3. Worker portal — SafeVoice

| ID | Priority | Task | Dependency | Definition of done |
|---|---|---|---|---|
| WRK-01 | P0 | Build Bangla-default worker layout and navigation | FND-06 | Labels are simple and mobile-first |
| WRK-02 | P0 | Build report type selector: Incident, Near Miss, Hazard | WRK-01 | One type can be selected and submitted |
| WRK-03 | P0 | Build text report input | WRK-02 | Worker can submit a text-only report |
| WRK-04 | P0 | Build voice-recording control and recording states | WRK-02 | Recording can start/stop and is represented in the form |
| WRK-05 | P0 | Build transcript review and correction UI | WRK-04, AI contract | Worker can edit transcript before submission |
| WRK-06 | P0 | Ensure submission fallback when transcription/AI fails | WRK-03, WRK-04 | Original text/audio can still be submitted |
| WRK-07 | P0 | Build optional photo evidence upload and preview | WRK-01 | Photo is optional and clearly labelled as evidence |
| WRK-08 | P0 | Build factory/building/floor/department location selection | Location contract | Only returned options are selectable |
| WRK-09 | P0 | Build protected-reporting choice and privacy explanation | Privacy requirements | Limits and access explanation shown before submission |
| WRK-10 | P0 | Build submission confirmation and private reference display | Report API | Returned reference is displayed and copyable |
| WRK-11 | P0 | Build report tracking by valid reference | Tracking contract | Worker can view available report status |
| WRK-12 | P0 | Add unresolved-issue flag/request | Reopening contract | Worker can submit a request and see confirmation |
| WRK-13 | P0 | Add emergency guidance and contact-information surface | Approved guidance content | Accessible without AI completion |
| WRK-14 | P0 | Test worker flow with text, voice success, voice failure, optional photo, and protected reporting | WRK-02–13 | All acceptance paths pass |

## 4. Safety officer dashboard

| ID | Priority | Task | Dependency | Definition of done |
|---|---|---|---|---|
| OFF-01 | P0 | Build officer workspace shell and navigation | FND-05, FND-06 | Officer routes are role-gated |
| OFF-02 | P0 | Build KPI cards for total, unresolved, and priority reports | Analytics/report contract | Values are server-sourced and scope-labelled |
| OFF-03 | P1 | Add recurring-hazard and AI-connected-report summaries | AI/case contract | Suggestions are clearly labelled |
| OFF-04 | P0 | Build priority queue and report/case list | Report/case API | Officer can open an item |
| OFF-05 | P0 | Build report detail and evidence viewer | WRK data contract | Original text, transcript, audio/photo are distinguished |
| OFF-06 | P0 | Build case timeline | Case/audit contract | Events appear in server-provided order |
| OFF-07 | P0 | Build overdue corrective-action panel | Action/analytics contract | Overdue state is based on supplied due date/status |
| OFF-08 | P0 | Add dashboard loading, empty, error, and permission states | FND-07 | All dashboard states are covered |

## 5. HazardLink AI

| ID | Priority | Task | Dependency | Definition of done |
|---|---|---|---|---|
| HLA-01 | P0 | Define shared candidate-link and evidence types | AI contract | Types cover reports, signals, contradictions, uncertainty, decision state |
| HLA-02 | P0 | Build candidate connected-report view | HLA-01 | Multiple reports can be reviewed independently |
| HLA-03 | P0 | Build matching explanation panel | HLA-01 | Only available matching signals are displayed |
| HLA-04 | P0 | Display supporting and contradictory evidence | HLA-03 | Both sides can be represented |
| HLA-05 | P0 | Add pending-human-review / uncertainty treatment | HLA-02 | Suggested link never looks confirmed by default |
| HLA-06 | P0 | Add confirm/reject controls for authorized officers | Decision API | Decision is persisted and view refreshes |
| HLA-07 | P1 | Implement graph-like visualization only if it improves clarity and fits data | HLA-02–04 | No complex graph dependency is added without need |
| HLA-08 | P0 | Test same-factory matching, cross-factory separation, missing fields, and contradictory evidence | HLA-01–06 | No automatic merge or invented evidence |

## 6. Case Management & ShieldVerify

| ID | Priority | Task | Dependency | Definition of done |
|---|---|---|---|---|
| CASE-01 | P0 | Build case detail summary and source-report list | OFF-05 | Case and source reports are linked visibly |
| CASE-02 | P0 | Build assignment panel | Assignment API/permissions | Authorized officer can assign owner/team |
| CASE-03 | P0 | Build corrective-action creation/update UI | Action API | Action description, owner, due date, status are represented |
| CASE-04 | P0 | Build remediation evidence attachment UI | Evidence API | Evidence is attached to action/case and labelled |
| CASE-05 | P0 | Build verifier review panel | Verification contract | Authorized verifier can inspect evidence and result |
| CASE-06 | P0 | Implement verify-closure and reopen actions | Verify/reopen API | State changes only after server response |
| CASE-07 | P0 | Display worker reopening request | Reopening contract | Request appears for officer review |
| CASE-08 | P0 | Build audit trail | Audit API | Actions and actors are server-sourced and read-only |
| CASE-09 | P0 | Test distinction between action completion and verified closure | CASE-03–08 | Case cannot appear verified before verifier decision |

## 7. Hazard Map

| ID | Priority | Task | Dependency | Definition of done |
|---|---|---|---|---|
| MAP-01 | P1 | Confirm availability and structure of floor/department data | Location/map API | Supported map data contract exists |
| MAP-02 | P1 | Build simple floor/department visual | MAP-01, FND-06 | Map zones correspond to supplied locations |
| MAP-03 | P1 | Add reported-count and priority indicators | MAP-01 | Counts and priorities are server-sourced |
| MAP-04 | P1 | Add floor/department filters and legend | MAP-02–03 | Filters update displayed map data |
| MAP-05 | P0 | Add “unreported does not mean safe” notice | MAP-02 | Notice is visible and understandable |
| MAP-06 | P1 | Add unavailable-data state instead of fabricated floor plan | MAP-01 | Missing map data is handled explicitly |

## 8. Management & Impact dashboard

| ID | Priority | Task | Dependency | Definition of done |
|---|---|---|---|---|
| IMP-01 | P1 | Confirm approved aggregate metric definitions and scope | Analytics contract | Metric names, periods, and denominators are documented |
| IMP-02 | P1 | Build factory-wide KPI cards | IMP-01 | Open/overdue cases, response time, verified closures are represented where supplied |
| IMP-03 | P1 | Build department statistics | IMP-01 | Department data uses consistent categories |
| IMP-04 | P1 | Build recurrence trends | IMP-01, RecurrenceGuard | Recurrence is labelled as reported/identified pattern, not certainty |
| IMP-05 | P1 | Apply aggregate-only management presentation | RBAC contract | No unrestricted worker identity appears |
| IMP-06 | P2 | Add monthly PDF export if approved | Export API | Export uses server-backed data and correct period |
| IMP-07 | P2 | Add SDG impact metrics only after definitions are approved | Impact metric definitions | No invented indicator or unsupported causal claim |

## 9. Quality assurance and release

| ID | Priority | Task | Dependency | Definition of done |
|---|---|---|---|---|
| QA-01 | P0 | Test role-based navigation and direct URL access | FND-05 | Unauthorized views/actions are blocked |
| QA-02 | P0 | Test full worker-to-verification journey | WRK, OFF, HLA, CASE | End-to-end workflow succeeds |
| QA-03 | P0 | Test AI failure and partial-result states | WRK-06, HLA | Submission is never blocked by AI |
| QA-04 | P0 | Test original-vs-AI evidence distinction | WRK, OFF, HLA | Original source remains accessible and unchanged |
| QA-05 | P0 | Test responsive layouts and keyboard interaction | All pages | Critical controls remain usable |
| QA-06 | P0 | Check accessible contrast and non-color status labels | FND-06 | Status and priority remain understandable without color |
| QA-07 | P0 | Audit demo data labelling and privacy surfaces | All pages | Synthetic content is labelled; identity exposure is limited |
| QA-08 | P0 | Run production build and resolve blocking errors | All P0 | Build passes |
| QA-09 | P1 | Verify management aggregates and metric definitions | IMP | Numbers are correctly scoped and labelled |
| QA-10 | P2 | Review stretch enhancements after core flow stabilizes | All P0/P1 | Optional work does not delay core workflow |

## 10. Recommended implementation order

1. FND-01 to FND-07.
2. WRK-01 to WRK-14, including report submission fallback.
3. OFF-01, OFF-04 to OFF-08.
4. HLA-01 to HLA-06.
5. CASE-01 to CASE-09.
6. OFF-02/OFF-03 and dashboard summaries.
7. MAP-01 to MAP-06.
8. IMP-01 to IMP-05.
9. PUB-01 to PUB-05.
10. P2 stretch work only after the core report → review → action → verification path is stable.

The ordering follows the product blueprint's recommendation to establish the report/API path before completing AI matching and officer dashboards. Frontend work may proceed in parallel where shared contracts are stable.
