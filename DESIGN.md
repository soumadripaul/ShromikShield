# SHROMIKSHIELD — UI/UX Design Guide

## 1. Source of truth and reference handling

The file **`Shromik Shield design Ideas.pdf`** is a visual and functional reference collection. Its page 4 explicitly states that the images are general UI design references, not actual SHROMIKSHIELD screens. Therefore:

- Reuse information hierarchy, layout patterns, and interaction concepts.
- Do not copy third-party names, logos, product claims, or unrelated feature modules.
- Do not assume every element visible in a reference screenshot belongs in SHROMIKSHIELD.
- Where the proposal and reference differ, follow the proposal for product behavior and use the reference only for presentation.

The proposal's design principles are: mobile-first worker UX, simple Bangla labels, low-bandwidth behavior, officer focus on timeline/evidence/uncertainty/outstanding action, restrained status colors with labels, accessible contrast, and a readable floor map. Worker leaderboards and surveillance are prohibited.

## 2. Visual direction

### 2.1 Landing page
- Reference page 1 uses a dark navy hero, bold high-contrast headline, concise supporting text, small feature/value cards, and a product-dashboard preview.
- Use a clear visual distinction between the marketing message and the dashboard preview.
- Include product introduction, problem, solution, signature features, social impact, and demo access.
- Keep calls to action obvious: login and demo access.
- Do not reproduce the reference brand's Dutch copy, logo, or booking language.

### 2.2 Worker portal
- Prioritize mobile-first layout and low cognitive load.
- Use simple Bangla labels and large, clear interaction targets.
- Voice action should be prominent, with text as an equal fallback.
- Keep report type selection explicit.
- The reference worker form shows three choices: Incident, Near Miss, Hazard; it also shows a large “Tap to Speak” action and suggests speech can populate fields. Implement transcript review/correction and preserve the original recording as required by the proposal.
- Keep photo upload optional and location selection understandable.
- Explain protected reporting before the worker submits.
- Emergency guidance must be accessible without AI processing.

### 2.3 Officer and management dashboards
- Use a structured dashboard layout with navigation, KPI cards, attention/priority area, filters, and data visualizations.
- The reference page 5–6 dashboard shows a left navigation rail, top-level metric cards, a “Needs Attention Today” area, filters, and department charts.
- The officer workspace must prioritize cases, evidence, timelines, and outstanding actions rather than generic EHS sections.
- Management uses aggregate views and must not expose unrestricted worker identities.

### 2.4 HazardLink AI
- Reference page 4 proposes three separate reports connected to one potential hazard, a matching explanation, and human confirmation.
- Reference pages 7–8 show a dark investigation graph with linked nodes, a timeline, and a right-side panel of assets/indicators.
- A clear list or graph of candidate reports is acceptable; use a complex graph only if the returned data supports it and it improves comprehension.
- Keep AI uncertainty visible. Distinguish suggested links from officer-confirmed links.

### 2.5 Hazard Map
- Reference page 4 calls for a factory floor plan, reported hazard hotspots, department filters, and priority indicators.
- Reference page 11 shows a dark floor heat map with zone labels, a risk legend, a summary panel, and risk drivers.
- Use a readable floor/department representation and explicit legend.
- Do not infer that areas with no reports are safe.
- Do not add GPS, 3D modelling, or unprovided factory geometry.

### 2.6 Case Management & ShieldVerify
- Reference page 4 calls out case details, assigned officer, deadlines, remediation evidence, verification, and reopening.
- Reference page 10 shows a dark incident-investigation page with summary, evidence attachments, analysis area, and corrective-action list.
- Use a strong hierarchy: case summary → source evidence → timeline → assigned action(s) → remediation evidence → verifier decision → audit trail.
- Do not import unrelated “Why-Why” analysis or other features unless separately approved.

### 2.7 Management & Impact
- Reference page 4 names resolution rate, recurrence trends, response time, department statistics, and SDG impact metrics.
- Reference dashboard screenshots show KPI cards and charts.
- Use aggregate-only information, clear date ranges, and explicit metric labels.
- Exact SDG impact metric definitions are not specified; do not invent them.

## 3. Color and status semantics

The references include dark navy interfaces and restrained blue/teal accents, plus distinct status/risk colors in the map. The proposal requires restrained colors and text labels. The frontend design system should:

- Establish a consistent neutral base and a small accent palette inspired by the navy/blue/teal reference direction.
- Reserve stronger colors for meaningful status or priority distinctions.
- Always pair color with a text label or icon/shape; never communicate status by color alone.
- Keep contrast accessible for text, controls, and charts.
- Use one consistent mapping for priority/status labels across all pages, based on backend-provided canonical values.
- Avoid presenting illustrative risk colors as validated occupational safety thresholds.

Do not invent a universal red/amber/green risk threshold. The backend/product owner must approve the canonical levels and labels.

## 4. Typography and language

- Support Bangla glyph rendering throughout the worker experience.
- Choose a readable font stack that includes a reliable Bangla-capable font; confirm actual font assets and licensing with the project owner.
- Use clear hierarchy: page title, section title, field label, helper text, status label.
- Avoid dense paragraphs in worker-facing forms.
- Do not hard-code English-only labels into worker flows.
- Language switching beyond Bangla default is not specified; do not build a full localization framework unless required by the approved language scope.

## 5. Component design guidance

| Component | Design behavior |
|---|---|
| Primary button | High-contrast, clear action label; large target in worker portal |
| Secondary button | Lower visual emphasis for alternate actions |
| Report type selector | Distinct selectable Incident / Near Miss / Hazard choices |
| Voice recorder | Prominent record/stop state and clear recording feedback |
| Transcript editor | Clearly marked as AI transcription; editable before submit |
| Evidence uploader | Optional photo/audio attachment with filename/preview and failure feedback |
| Location selector | Ordered factory → building → floor → department selection where data exists |
| Protected reporting notice | Plain-language explanation of confidentiality and limitations |
| Status badge | Text label plus restrained color |
| Priority indicator | Label and explanation; not color alone |
| KPI card | Metric name, value, period/scope where relevant |
| Evidence viewer | Separate original evidence from AI-generated content and remediation evidence |
| Timeline | Chronological server-sourced events with actor/action/time when available |
| HazardLink relationship panel | Candidate reports, supporting signals, contradictory signals, uncertainty, decision state |
| Map legend | Explicit labels and counts; no implication that blank means safe |
| Chart | Title, units/period, readable labels, accessible non-color cues |
| Empty/error state | Explain whether no data exists, data could not load, or access is restricted |

## 6. shadcn/ui component conventions and customization

Use **shadcn/ui** as the standard component foundation for the frontend. It is a source-owned component system, not a separate runtime component dependency. Keep shared components consistent and customize their local source when the product's design requires it.

### 6.1 Component usage
- Prefer existing shadcn/ui components from the project's shared UI directory (for example, `@/components/ui`) before creating a new primitive.
- Use shadcn/ui building blocks for buttons, inputs, labels, selects, textareas, dialogs, dropdowns, tabs, cards, badges, tables, tooltips, and other supported patterns where appropriate.
- Compose complex SHROMIKSHIELD experiences from accessible primitives rather than duplicating low-level interaction behavior.
- Keep domain-specific components (such as `VoiceRecorder`, `ProtectedReportingNotice`, and `HazardLinkRelationshipPanel`) in feature/component modules; they may compose shadcn/ui primitives.
- Do not add a second component library for the same purpose without an approved reason.

### 6.2 Customization rules
- Customize the copied component source in the project rather than treating shadcn/ui defaults as immutable.
- Centralize shared visual customization through Tailwind CSS theme tokens and CSS variables; avoid scattered one-off colors, radii, shadows, and spacing values.
- Use the project's shared `cn` utility for conditional class composition and follow the established component variant pattern (such as `class-variance-authority`) where variants are needed.
- Preserve component semantics, keyboard interaction, focus visibility, accessible names, and ARIA behavior when customizing.
- Keep variants purposeful and consistent. Do not create page-specific variants when a shared variant or composition is sufficient.
- Ensure Bangla text, long labels, mobile touch targets, loading/disabled states, and validation feedback remain usable after customization.
- Do not remove accessibility behavior or change a component's interaction contract solely for visual similarity to a reference screenshot.

### 6.3 SHROMIKSHIELD visual application
- Apply the approved neutral base and navy/blue/teal accent direction through shared theme tokens.
- Keep status and priority meaning aligned with the documented text labels and backend values; color must never be the only signal.
- Use shared button, form, card, badge, dialog, and feedback patterns across public, worker, officer, verifier, and management experiences.
- Build product-specific patterns by composing shared primitives, while keeping original evidence, AI-derived content, uncertainty, and human decisions visually distinct.

## 6. Layout and responsive rules

- Worker reporting should be optimized for narrow screens first.
- Keep primary worker action visible without excessive scrolling where practical.
- Officer dashboards may use a sidebar/navigation rail and multi-column cards on wide screens; collapse to a usable single-column hierarchy on smaller screens.
- Case detail should preserve the relationship between summary, evidence, timeline, and actions.
- HazardLink should keep report evidence and matching explanation visible together when possible.
- Map filters and legend must remain accessible on smaller screens.
- Do not hide essential status, uncertainty, or privacy information to save space.

## 8. Interaction and feedback principles

- Every action that changes a report, case, action, relationship, or verification state must show pending, success, and failure feedback.
- Confirm consequential actions such as rejecting a proposed relationship, verifying closure, or reopening a case.
- Do not optimistically show a human decision as complete before the server confirms it.
- Preserve form values after recoverable submission errors.
- Make AI processing status separate from report-submission status.
- Display missing information as “not provided” or equivalent, not as a low/zero/safe value.
- Make emergency guidance independent of AI and network-dependent processing wherever the approved content allows.

## 9. Reference page index

| Design Ideas PDF page | What it contributes |
|---|---|
| 1 | Dark navy landing-page hero, headline, feature cards, dashboard preview |
| 2 | Feature/page inventory and landing-page content outline |
| 3 | Worker reporting, officer dashboard, HazardLink, map, case, impact page inventory |
| 4 | Seven-page scope descriptions; general UI references disclaimer |
| 5–6 | Dashboard layout: navigation, KPI cards, attention panel, filters, department charts |
| 7–8 | Dark investigation graph, linked nodes, timeline, right-side evidence/indicator panel |
| 9 | Worker report type selector and prominent voice-reporting interaction |
| 10 | Dark investigation/case page with summary, evidence attachments, action list |
| 11 | Dark factory floor heat map, zone labels, legend, summary, and risk-driver panel |

## 10. Design QA checklist

- [ ] Bangla labels render correctly and remain readable.
- [ ] Worker report form works on a narrow mobile viewport.
- [ ] Voice and text reporting are both discoverable.
- [ ] Transcript is editable and original audio/text is retained.
- [ ] Protected-reporting explanation is understandable.
- [ ] Status/priority has a text label as well as color.
- [ ] AI suggestions are visually distinct from confirmed decisions.
- [ ] Supporting and contradictory evidence can be seen.
- [ ] Case action completion is visually distinct from verified closure.
- [ ] Map clearly explains that no reports does not mean safe.
- [ ] Management view is aggregate and does not expose unrestricted identities.
- [ ] Demo/synthetic values are labelled.
