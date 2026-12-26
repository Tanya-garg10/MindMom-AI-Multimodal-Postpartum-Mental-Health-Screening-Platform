# MindMom AI

**Screens, Never Diagnoses.**

MindMom AI is a responsive maternal wellbeing screening-support prototype. It provides a mother workspace, consent controls, personal wellbeing check-ins, a bilingual scripted companion, a clearly labelled synthetic reflection flow, personal history, support resources, and a clinician workspace for reviewing synthetic cases. It is a demonstration—not a clinical service, diagnostic tool, or claim of legal compliance.

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Vite prints the local address. To create and serve a production build:

```bash
npm run build
npm run preview
```

`requirements.txt` lists Python packages for data/document workflows; it is not required to run this React/Vite web app.

## Mother demonstration journey

1. Open `/` and choose **Mother portal** or **Start your check-in**. Protected pages show the sign-in/create-account form when signed out.
2. Create a mother account with an email and password (passwords must be at least 8 characters). Signup does not offer a role selector; new accounts are assigned the mother role by the account service.
3. Open **Consent and privacy** (`/consent`) and select one or more storage purposes: check-ins, synthetic screening reflections, and companion history. Accept consent before saving the corresponding activity. Consent can be updated or withdrawn; withdrawal stops future saving but does not erase existing records.
4. Save a wellbeing reflection at `/mother/check-in`.
5. Complete the four-prompt **Synthetic wellbeing reflection** at `/mother/screening`. It is not the EPDS, is not clinically validated, and has no clinical score or threshold. Results are descriptive only. Sign-in and active screening consent are required to save a session; otherwise the flow can be explored without saving.
6. Visit `/mother` for personal activity and `/mother/tracker` for the saved timeline. Use `/mother/companion` for scripted English/Hindi prompts. Conversation history is optional and requires its own consent.
7. Explore `/resources` for educational material and a breathing exercise. This prototype does not provide emergency support; if there is immediate danger, contact verified local emergency services or the nearest emergency department directly.

## Clinician demonstration journey

1. Use an account whose role has been authorized as `clinician` to open `/clinician`. The first account is not automatically assigned clinician status by client-side signup; role authorization is managed by the site's account service.
2. Review a case labelled `DEMO-*` and **Synthetic demonstration case**. These examples are fixed, in-memory synthetic records—not real mother accounts or linked patient records.
3. Open a case to see available and missing example inputs and the explicitly simulated explanation. Save a human review note or record a follow-up action. These actions persist as account-owned records. Recording follow-up is not sending a referral; no external referral is made.
4. The clinician dashboard shows the synthetic case list separately from the signed-in clinician's saved review activity.

No demo email/password credentials or clinician accounts are seeded by the application. For a hackathon walkthrough, register an account through the normal form for the mother journey, then use an appropriately authorized clinician account for the clinician journey.

## Pages and routes

| Route | Purpose |
| --- | --- |
| `/` | Public overview and product limitations |
| `/consent` | Mother consent, export, withdrawal, and deletion-request controls |
| `/mother` | Personal dashboard and profile preferences |
| `/mother/check-in` | Save a self-reported wellbeing check-in |
| `/mother/screening` | Synthetic, non-clinical reflection workflow |
| `/mother/companion` | Scripted English/Hindi conversation |
| `/mother/tracker` | Personal check-in and reflection history |
| `/resources` | Support education and breathing exercise |
| `/clinician` | Synthetic case list and saved review activity |
| `/clinician/cases/:caseId` | Synthetic case explanation, review note, and follow-up record |
| `/clinician/access` | Clinician access-management screen; requires the administrator role |

The app provides responsive desktop/mobile navigation and English/Hindi UI on supported screens. It uses React, TypeScript, Vite, Tailwind CSS, React Router, Recharts, Lucide icons, and the installed NOVA UI components.

## Data, authentication, and privacy notes

- Authentication and database calls use the NOVA-managed services exposed through `src/lib/nova.ts`; the current implementation does **not** use Supabase. There is no Supabase setup or credential required for this project as written.
- Personal profile, consent, check-in, screening, conversation, and review records are written through the shared database wrapper. Personal-data reads request the signed-in user's records. Actual authorization is enforced by the backend, not by hiding UI routes alone.
- A deletion control records a deletion request; it does **not** delete the account or automatically erase stored records. The export control downloads the available personal records as JSON.
- Clinician demo cases and their example observations live in `src/lib/mindmom-demo.ts` in application memory. They are not dynamically created from mother activity. The separate clinician review/follow-up records are persisted.
- This is a prototype privacy design. Do not enter real patient or sensitive health information into a hackathon demonstration. No legal compliance, certification, or clinical validation is claimed.

## Integrations and simulated/unavailable features

These limitations are intentional and are stated in the interface:

- **Clinical screening:** The included prompts are synthetic reflection prompts, not authorized EPDS wording or scoring. There is no validated instrument, clinical score, risk threshold, or diagnostic result.
- **AI:** The companion is scripted, and the screening summary uses transparent demonstration logic. No live AI model/API or clinical decision engine is connected.
- **Voice:** There is no recording, transcription, or voice-based assessment integration.
- **Wearables:** No personal wearable data is collected. Wearable details are unavailable for personal assessment; any illustrative example is synthetic.
- **Clinical workflow:** No real mother/clinician case linkage, automatic escalation, or external referral is implemented. Clinician follow-up is a saved demonstration record only.
- **Emergency support:** The app does not monitor messages or provide verified local emergency contacts. It directs users facing immediate danger to local emergency services or the nearest emergency department.
- **External providers:** No external service connectors, Supabase project, or API credentials are configured by this codebase.

Before any real-world clinical use, required content permissions, clinical validation, verified local safety pathways, security/privacy review, and appropriate backend and professional oversight must be established.

## Useful project files

- `src/App.tsx` — route declarations and role guards.
- `src/pages/` — public, mother, and clinician pages.
- `src/components/` — shared workflows and visual components.
- `src/lib/mindmom-data.ts` — typed data operations and consent checks.
- `src/lib/mindmom-demo.ts` — synthetic prompts, companion turns, and cases.
- `src/lib/nova.ts` — NOVA authentication/database service wrapper.
