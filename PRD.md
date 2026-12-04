# SHROMIKSHIELD — Frontend Product Requirements Document

**Document purpose:** Define the frontend scope, user roles, journeys, feature behavior, and acceptance criteria for the SHROMIKSHIELD MVP.

**Product:** Bangla-first workplace hazard intelligence and prevention platform  
**Initial context:** Bangladesh RMG factory; illustrative factory data may be used for demonstrations.

## 1. Product definition

SHROMIKSHIELD helps workers submit workplace hazard observations and helps factory safety teams turn fragmented reports into connected, prioritized, investigated, and human-verified cases. The frontend must support the complete visible workflow:

1. Report a hazard.
2. Understand and structure the report.
3. Suggest potentially related reports.
4. Prioritize cases for human review.
5. Investigate and assign corrective actions.
6. Record remediation.
7. Verify or reopen resolution.
8. Monitor possible recurrence and aggregate impact.

The product supports earlier investigation. It must not claim to predict accidents with certainty, certify a workplace as safe, replace professional safety assessment, or replace independent worker complaint channels.

## 2. Scope

The requested frontend comprises these seven product areas and the login entry point:

| Area | Primary purpose | Source priority |
|---|---|---|
| Landing page | Explain product, problem, solution, signature features, social impact, and demo access | Design reference |
| Login page | Provide entry to role-appropriate product areas | Explicit project scope |
| Worker reporting portal (SafeVoice) | Bangla voice/text reporting, evidence, location, protected reporting, tracking, emergency guidance | Core |
| Safety officer dashboard | Workload, unresolved/priority cases, recurring hazards, actions, and evidence | Core |
| HazardLink AI intelligence dashboard | Review AI-suggested relationships and the evidence for/against links | Core |
| Hazard Map | Display reported hazard counts and case priorities by floor/department | If time in proposal; explicitly requested in scope |
| Case Management & ShieldVerify | Assign, remediate, verify, audit, and support worker reopening requests | Core |
| Management & Impact dashboard | Aggregate safety and remediation performance | Core/basic |

The design-reference PDF labels the visual examples as general UI references, not actual SHROMIKSHIELD screens. Reuse their layout ideas and interaction cues, not third-party branding or unrelated features.

## 3. Users and permissions

### 3.1 Worker / worker representative
- Primary reporter and beneficiary.
- Uses a simple, mobile-first, Bangla-default interface.
- Can submit voice or text, optionally attach a photograph, select factory/location, choose protected reporting where offered, receive a private reference, track status, and flag an unresolved issue.
- Must receive clear explanations of confidentiality, who can access a report, and the limits of anonymity.
- Must not be exposed through worker leaderboards, surveillance views, or management identity views.

### 3.2 Safety officer
- Daily operational user.
- Reviews the priority queue and original report evidence.
- Reviews AI-suggested report links and confirms or rejects them.
- Assigns corrective actions, owners, and due dates; escalates or requests more information.
- Records investigation and remediation details.

### 3.3 Authorized verifier
- Reviews corrective-action evidence and inspection results.
- Verifies closure or reopens a case.
- A different authorized verifier is preferred where feasible.
- The UI must make the verifier action distinct from the action-owner's remediation update.

### 3.4 Management
- Views factory-wide and department-level aggregate trends, outstanding actions, response time, verified closures, and recurrence.
- Must not receive unrestricted access to worker identities.
- Officer and management views may share a dashboard shell in the MVP, with role-based permissions.

### 3.5 Authentication and role routing
A login page is in the requested scope. The source material establishes role-based access but does not specify credentials, identity provider, password recovery, MFA, registration, or session policy. Implement only the login interaction and role-based route gating supported by the backend contract. Do not invent an account-registration or recovery workflow.

## 4. Global product requirements

- Bangla is the default worker language; reporting labels and instructions must be simple.
- The worker experience is mobile-first and designed for limited typing ability and low-bandwidth conditions.
- The officer experience emphasizes case timelines, source evidence, uncertainty, and outstanding actions.
- Original submissions must remain unchanged and visually distinguishable from AI-generated transcriptions, classifications, summaries, and recommendations.
- Failed AI processing must never block report submission.
- Immediate-danger guidance and escalation must work independently of AI processing.
- AI relationships, risk priority, and resolution require human review/verification.
- Display uncertainty. A semantic match is a suggestion, not proof of a shared cause.
- Use restrained status colors with explicit text labels and accessible contrast.
- Use only fictional/synthetic demonstration data unless real data has been authorized; label demo data clearly.

## 5. Feature requirements and acceptance criteria

### 5.1 Landing page

**Purpose:** Introduce SHROMIKSHIELD and direct visitors to login or demo access.

**Required content**
- Product name and positioning: AI-powered workplace hazard intelligence and prevention platform.
- Problem and proposed solution.
- Signature features: SafeVoice, HazardLink AI, RiskPulse, RecurrenceGuard, ShieldVerify, HazardMap, and Impact dashboard.
- Social-impact context and primary SDG alignment (SDG 8, Target 8.8, as stated in the proposal).
- Login and demo-access entry points.

**Design reference:** Page 1 shows a dark navy hero, prominent headline, concise supporting copy, compact feature/value cards, and a dashboard preview. Pages 2–4 of the design reference show the intended landing-page content categories.

**Acceptance criteria**
- Visitor can understand the product purpose without entering the application.
- Login and demo-access controls are visible and have defined destinations.
- The page does not imply guaranteed accident prediction, safety certification, or replacement of existing complaint channels.
- Any dashboard preview using synthetic data is identified as illustrative/demo content.
- Responsive layout preserves readable content and clear calls to action.

### 5.2 Login page

**Purpose:** Provide authenticated entry to the appropriate role experience.

**Requirements**
- Present a clear sign-in form.
- Provide a visible submit action and feedback for invalid/incomplete submission or authentication failure.
- After successful authentication, route users according to the role returned by the authentication service.
- Prevent access to role-restricted views through direct URL navigation.

**Acceptance criteria**
- Form cannot submit while required credentials are empty.
- Authentication errors are visible and do not expose sensitive system details.
- Role routing is based on the authenticated role, not a user-controlled role selector.
- Worker, officer/verifier, and management access boundaries are enforced in the UI and must also be enforced by the API.

**Not specified:** credential format, password reset, registration, MFA, SSO, and identity provider. Do not implement these without a later approved requirement.

### 5.3 Worker reporting portal — SafeVoice

**Purpose:** Let workers submit accessible hazard observations with enough context for investigation.

**Required capabilities**
- Bangla-first interface.
- Report type selection. The visual reference shows **Incident**, **Near Miss**, and **Hazard**.
- Voice reporting with a prominent microphone / “Tap to Speak” action.
- Text reporting as an alternative.
- Optional photograph evidence upload.
- Factory, building, floor, and department selection (the original blueprint); the later proposal also refers to area and asset context.
- Protected reporting option with clear privacy explanation and limits.
- Review and correction of available transcription before submission.
- Submit even when transcription/AI processing fails; preserve the original recording or typed text.
- Return a private report reference.
- Report tracking using that reference.
- Ability to flag an unresolved issue.
- Immediate safety instructions and contact information for emergency guidance, independent of AI.

**Visual reference:** Design Ideas page 3 shows a compact report-type selector and large voice action; page 9 shows the worker-report form concept with Incident / Near Miss / Hazard and voice-led field completion. Treat AI auto-fill as a visual cue only: the proposal requires transcript review/correction and structured extraction, not blind acceptance.

**Acceptance criteria**
- Worker can submit a text-only report without recording audio.
- Worker can submit a voice report if transcription succeeds, review/edit the transcript, and submit.
- Worker can still submit the original audio or text if transcription fails.
- Photo attachment is optional and is treated as evidence, not automated proof of hazard.
- Required location selections are clear; the UI does not fabricate missing location or severity.
- Submission returns a reference that can be used for tracking.
- Protected-reporting explanation is visible before submission.
- Emergency guidance is reachable without waiting for AI.
- Submission confirmation distinguishes report receipt from later AI analysis.

### 5.4 Safety officer dashboard

**Purpose:** Provide an operational overview and entry point into case investigation.

**Required summary information**
- Total reports / incoming workload.
- Unresolved reports and cases.
- Priority cases requiring urgent human review.
- Potentially recurring hazards.
- AI-connected reports.
- Overdue corrective actions.

**Required operational views**
- Priority queue.
- Report/case timeline.
- Evidence viewer for photographs and original transcriptions.
- Case assignment to an authorized officer/team.
- Corrective-action tracking with owner and due date.
- Resolution-verification state.

**Design reference:** Page 3 shows an officer dashboard with total reports, critical cases, unresolved cases, recurring hazards, priority queue, and overdue actions. Pages 5–6 show a safety dashboard with KPI cards, an attention area, filters, and department-level charts. Do not import unrelated EHS modules shown in the reference (training, audits, injuries, etc.).

**Acceptance criteria**
- KPI values correspond to the currently authorized factory scope and selected filters.
- Priority cases are visibly distinguishable and labelled; color is not the only indicator.
- Officer can open a report/case and inspect source evidence.
- AI-generated text is labelled as AI output and does not replace the original.
- Officer can confirm or reject a suggested relationship.
- Officer can assign an action owner and due date when permitted.
- Overdue actions are identifiable from their due dates and status.
- Empty, loading, and error states are provided.

### 5.5 HazardLink AI intelligence dashboard

**Purpose:** Help officers review potentially related reports and understand why the system suggested a connection.

**Required capabilities**
- Display multiple separate reports suggested as related to one potential hazard.
- Show report details and contextual factors used for matching, including semantic meaning, factory, building/floor/department or area, asset/equipment, category, reporting time, symptoms, and contextual relationship where available.
- Show supporting and contradictory evidence.
- Show uncertainty; do not represent a suggested relationship as confirmed.
- Provide human confirmation and rejection actions.
- Preserve reports as separate observations unless an authorized human confirms their relationship.

**Design reference:** Page 4 shows three separate reports connected to one potential hazard, a matching explanation, and a human-confirmation option. Pages 7–8 show a dark investigation graph with nodes, edges, a timeline, and a right-side evidence/indicator panel. The graph is a visual reference, not a requirement to implement a complex graph engine if a clear connected-report view communicates the same evidence.

**Acceptance criteria**
- Every proposed link is labelled as AI-suggested / pending human review until decided.
- Each linked report can be opened independently.
- Matching explanation uses only available evidence; missing attributes are shown as unknown/not supplied.
- Supporting and contradictory signals can both be displayed.
- Officer can confirm or reject a link; the result is reflected in the case view.
- Reports from different factories are never presented as automatically merged.
- UI does not claim that similarity proves a common physical cause.

### 5.6 Hazard Map

**Purpose:** Show where reported hazards and higher-priority cases are concentrated within the factory.

**Required capabilities**
- Factory floor-plan or department-level visual.
- Reported hazard hotspots.
- Department/floor filters.
- Priority indicators and a readable legend.
- Counts refer to reported observations/cases only.

**Design reference:** Page 4 describes a factory floor plan, reported hazard hotspots, department filters, and priority indicators. Page 11 shows a dark heat-map visual with named zones, risk legend, summary, and risk drivers.

**Acceptance criteria**
- Map displays only areas and counts supported by supplied data.
- User can distinguish hazard count from case priority.
- Legend explains each displayed priority level.
- The interface explicitly states that an area with no reports is not necessarily safe.
- No GPS, 3D model, or geospatial implementation is required by the visual reference; a simple floor/department representation is sufficient.
- If no floor-plan data exists, show a clear unavailable/placeholder state rather than inventing a real factory layout.

### 5.7 Case Management & ShieldVerify

**Purpose:** Carry an investigated case through assignment, corrective action, remediation evidence, verification, and possible reopening.

**Required case information and actions**
- Case details and status.
- Assigned officer / action owner.
- Deadline / due date.
- Report evidence and case timeline.
- Corrective-action description and status.
- Remediation evidence.
- Authorized verifier and verification result.
- Audit trail.
- Worker reopening request / unresolved flag.

**Design reference:** Page 4 names case details, assigned officer, deadlines, remediation evidence, verification, and reopening. Page 10 shows a dark incident-investigation layout with a summary, evidence attachments, investigation analysis, and corrective-action list. Use the layout hierarchy, not the reference's unrelated “Why-Why” analysis unless separately approved.

**Acceptance criteria**
- Case detail presents its source reports and timeline.
- Assignment and due-date changes are attributable to an authorized user.
- Action status and overdue state are visible.
- Remediation evidence is attached to the action/case and distinguishable from original report evidence.
- Verifier can verify closure or reopen the case.
- Worker unresolved/reopening request is represented for officer review.
- Audit history is read-only to ordinary users and displays the recorded sequence of actions.
- A case is not shown as verified merely because an action owner marks remediation complete.

### 5.8 Management & Impact dashboard

**Purpose:** Give management an aggregate view of factory safety and remediation performance.

**Required metrics**
- Factory-wide safety overview.
- Department-wise hazard statistics.
- Open and overdue cases.
- Corrective-action completion.
- Response time.
- Verified closures / resolution rate.
- Recurrence trends.
- Monthly reports and PDF summaries are described in the original blueprint; PDF export is a stretch enhancement in the later proposal, so treat export as optional unless separately prioritized.
- SDG impact metrics are named in the design reference; the exact metric definitions are not supplied. Do not invent numerical SDG indicators. Display only approved, source-backed metrics.

**Design reference:** Page 4 shows resolution rate, recurrence trends, response time, department statistics, and SDG impact metrics. Page 5–6 show KPI cards and charts; page 3 shows management's aggregate-view concept.

**Acceptance criteria**
- Management sees aggregate trends and operational performance, not unrestricted worker identities.
- Metrics are labelled with period and scope.
- Department comparisons use consistent categories and denominators supplied by the data layer.
- Recurrence and closure metrics distinguish verified outcomes from merely closed workflow states.
- No chart implies that unreported areas are safe.
- Synthetic demo values are labelled as demo data.

## 6. Primary user flows

### 6.1 Worker submission
Open worker portal → choose report type (Incident / Near Miss / Hazard) → record voice or enter text → review/correct transcript if available → optionally attach photo → select factory/location → review protected-reporting explanation and selection → submit → receive private reference → track status or flag unresolved issue.

**Failure path:** If transcription/AI fails, retain the original recording or text and allow submission. Emergency guidance remains available independently.

### 6.2 Officer investigation
Open officer dashboard → review priority queue → open report/case → inspect original evidence and timeline → inspect HazardLink suggestions and supporting/contradictory evidence → confirm/reject relationship → assign corrective action, owner, and due date → monitor action and evidence.

### 6.3 Verification
Authorized verifier opens action awaiting verification → reviews remediation evidence and inspection result → verifies closure or reopens → action and verification event appear in the audit timeline.

### 6.4 Management review
Management opens aggregate dashboard → reviews factory/department statistics, open/overdue cases, response time, verified closures, and recurrence → uses approved reporting/export capability if available.

## 7. Frontend-wide states and behavior

Every data-backed view must define:
- Loading state.
- Empty state.
- Error state with retry where appropriate.
- Permission-denied state.
- Stale/unavailable data state where applicable.
- Clear distinction between no data and zero risk.
- Clear distinction between original submission and AI-derived output.
- Clear status text in addition to color.

## 8. Explicit exclusions / do not build without approval

- Automated computer-vision hazard detection; photos are evidence only for the MVP.
- Guaranteed accident prediction or automatic emergency decisions.
- General HR grievance management.
- Emergency dispatch service.
- Safety certification.
- Employee monitoring, productivity tracking, or worker leaderboards.
- Automatic merging of AI-related reports without human confirmation.
- GPS/3D factory modelling.
- Offline drafts, configurable notifications, and PDF export as core functionality; these are stretch items in the proposal.
- Unspecified registration, password reset, MFA, or external identity-provider flows.
