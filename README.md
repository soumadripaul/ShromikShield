# ShromikShield

**Every voice. Every hazard. Every life.**

ShromikShield is a Bangla-first workplace safety reporting and response prototype for ready-made garment (RMG) factories in Bangladesh. It connects worker reports to officer-led investigation, corrective actions, and verified case closure—helping teams turn scattered safety concerns into a traceable workflow.


## At a glance

- **SafeVoice** — Submit an incident, near miss, or hazard by text or voice; optionally attach a photo, add the factory location, and request protected reporting.
- **Worker tracking** — Find a submitted report using its reference number and request that a case be reopened.
- **Officer workspace** — Review the priority queue, inspect report evidence, and explore risk, recurrence, and report-link suggestions.
- **HazardLink** — Examine candidate connections between reports and record a human decision.
- **HazardMap** — Explore reported hazard counts and priority indicators by factory zone.
- **Case management and ShieldVerify** — Assign owners, track corrective action, attach remediation evidence, and record a separate verification decision.
- **Management dashboard** — Review facility-level metrics, department summaries, recurrence trends, and assignments.
- **Bangla and English interface** — Switch languages from the navigation.

## Screenshots

Replace each placeholder with a screenshot from the running demo.

| Landing page | SafeVoice worker portal |
| --- | --- |
| *Screenshot placeholder — `docs/screenshots/landing-page.png`* | *Screenshot placeholder — `docs/screenshots/worker-portal.png`* |

| Officer operations dashboard | Case management and ShieldVerify |
| --- | --- |
| *Screenshot placeholder — `docs/screenshots/officer-dashboard.png`* | *Screenshot placeholder — `docs/screenshots/case-management.png`* |

## Getting started

The application and npm manifest are in [`Frontend`](./Frontend); there is no root-level `package.json`. Install dependencies and start the development server from the repository root:

```powershell
npm --prefix Frontend install
npm --prefix Frontend run dev
```

Open the local URL printed by Vite. Alternatively, run the commands from the frontend folder:

```powershell
Set-Location .\Frontend
npm install
npm run dev
```

No environment variables or backend services are required for the demo.

### Demo accounts

On the login page, selecting a role fills in its demo credentials. The Admin verification code must be entered separately.

| Role | Login ID | Password | Additional information |
| --- | --- | --- | --- |
| Worker | `WRK-1001` | `worker123` | Uses a Worker ID |
| Safety Officer | `officer@shromikshield.org` / `OFF-1001` | `officer123` | Both email and Officer ID are required |
| Admin | `admin@shromikshield.org` | `admin123` | Verification code: `246810` |

These credentials are hard-coded for demonstration only. They are not suitable for deployment or real accounts.

## How to explore the demo

1. Sign in as a **Worker** and submit a text or voice report. Choose a report type, optionally add a photo and location, and note the generated reference.
2. Open **Find report** to look up that reference. A worker can also submit a reopening request.
3. Sign in as a **Safety Officer** to review the queue, inspect report details, and open HazardLink, HazardMap, or the sample machinery-guard case.
4. In the case, update the corrective action and owner, add remediation evidence, then record an inspection note. Closure verification is separate from marking the action complete.
5. Sign in as **Admin** to review facility metrics and management views.

The workflow is shared across roles in the same browser through local storage. Use the same browser profile when switching roles to see report and case changes together.

## Architecture

ShromikShield is currently a client-side single-page application:

```text
Browser
└── React application (Frontend/src)
    ├── RouteGroups       Public, worker, operations, management, and settings routes
    ├── App               Worker report submission and report tracking
    ├── app/              Role-specific dashboards, HazardLink, map, and case workflows
    ├── demo/             Shared demo workflow and localStorage persistence
    ├── services/         Report service contract/implementation and JSON request helper
    ├── i18n/             Bangla/English language context
    ├── components/       Shared UI and reusable interface components
    └── types/            Report and HazardLink data types
```

- **Frontend stack:** React, TypeScript, Vite, React Router, Tailwind CSS, and reusable UI components. Recharts powers dashboard visualizations.
- **Navigation and roles:** `RouteGroups` defines the public, worker, officer, admin, and settings routes. The role context stores the selected demo role and applies frontend route guards.
- **Workflow state:** `demoWorkflow` provides a shared browser-side store for reports, HazardLink and recurrence decisions, case assignments, corrective actions, evidence metadata, verification, reopening, and audit events.
- **Service boundary:** `ReportService` defines report creation and lookup. The current `reportService` uses the demo workflow; `apiClient` provides a JSON request helper but is not connected to a production backend.
- **Localization:** The language context supports Bangla (`bn`) and English (`en`).

## Demo behavior and limitations

- Login and sign-up are simulated in the browser. Role checks improve the demo experience but are **not server-side authorization**.
- Reports, preferences, demo role information, and workflow events are stored in browser `localStorage`; they are not synchronized across devices or users.
- Uploaded audio and photo files are represented in persisted demo reports by their names, types, and sizes. The application does not upload those files to a server.
- Transcript generation, risk suggestions, report relationships, recurrence examples, maps, and management metrics are illustrative demo interactions or sample data—not live AI, geospatial, or facility integrations.
- Protected reporting records a request in the prototype; it does not guarantee anonymity or enforce an identity-access policy.
- This interface does not monitor hazards in real time or contact emergency services. Follow the facility's emergency procedures and alert on-site safety staff in an emergency.

## Development commands

Run these commands from the repository root:

| Command | Description |
| --- | --- |
| `npm --prefix Frontend run dev` | Start the Vite development server |
| `npm --prefix Frontend run build` | Type-check and create a production build |
| `npm --prefix Frontend run lint` | Run ESLint |
| `npm --prefix Frontend run test:run` | Run the test suite once |
| `npm --prefix Frontend run preview` | Preview the production build locally |

## Project structure

```text
.
├── README.md
└── Frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── app/
        ├── components/
        ├── demo/
        ├── i18n/
        ├── services/
        └── types/
```

## Next steps for a production implementation

- Add a secure backend for identity, authorization, report storage, and auditable workflow updates.
- Store original evidence securely with appropriate access controls, retention policies, and consent handling.
- Replace simulated analysis and sample data with validated services, keeping AI suggestions explainable and subject to human review.
- Define facility-specific privacy, emergency escalation, and compliance policies before rollout.
