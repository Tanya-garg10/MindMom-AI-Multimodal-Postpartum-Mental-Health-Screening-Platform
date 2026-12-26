# The Care Thread — Project Plan

## Objective
Because Every Mother Deserves to Be Heard. — A supportive place for regular maternal wellbeing check-ins, personal reflections, and conversations to share with a qualified healthcare professional. MindMom AI supports screening; it does not diagnose.

## Design Aesthetic
**Theme:** The Care Thread
**Reasoning:** A calm maternal wellbeing experience built around continuity of care: the distinctive visual thread connects a mother's own check-ins to reflective summaries and clinician review without implying diagnosis or certainty.

## Color Palette
- Background: #FAF8F3
- Primary: #164E4A
- Accent: #F3D9CC
- Text: #243331
- Surface: #FFFFFF

## Typography
- Heading: Bricolage Grotesque
- Body: Source Sans 3

## Design Direction
Decided once for this build. Every file carries the SAME answers below; none of them is re-decided per file.
- **Signature element:** Use a fine, softly curved care-thread with open-circle checkpoints to connect related moments: check-in progress, the wellbeing timeline, and the clinician's screening summary. Keep it a quiet navigational motif, never a risk indicator.
- **Type intent:** Bricolage Grotesque carries short headlines and section titles with a human, distinctive shape; Source Sans 3 handles readable interface copy, forms, and longer explanations. Use sentence case, restrained weight contrast, and a 60–72 character measure for explanatory text.
- **Density:** Airy but purposeful: the landing screen holds the core promise and two clear actions; content sections alternate between open editorial space and compact, useful interface examples. Dashboards use mea
- **Layout posture:** A warm, left-aligned editorial landing page leads into a two-column desktop application shell; use a responsive single-column flow on phones, with the care-thread linking related steps rather than repeating a grid of identical cards.
- **Motion budget:** Level 2 — component animation. Gentle arrival sequencing clarifies the landing page's message and the order of a check-in; level 1 would lose that small amount of useful orientation. Animate the hero title and action group on load, and stagger distinct feature or timeline groups as they enter view. Keep body copy, navigation, charts, and safety content still. Use transform and opacity only, with a calm custom ease and short travel. With prefers-reduced-motion, render the complete composition immediately and retain only clear focus and active feedback.
- **Do not default into:** Avoid the generic healthcare SaaS dashboard attractor: identical rounded shadow cards, a default blue accent, and a stock analytics grid. Also avoid turning the specified warm cream into a serif-led boutique aesthetic; use the clinical and maternal-care context to shape the information hierarchy.

## Kit Components
Already installed and compiled. In the named section, import each from the path shown (relative to the importing file) and render it as its usage line shows, with this site's copy and images in its props and children, and colour it as its Colours line says. Do NOT rewrite, copy or re-implement these files, and never list them in the build order. Keep real headings and text in the DOM.
- `waves-noise.aceternity-background-lines` -> section **Landing navigation** in `src/pages/HomePage.tsx`: `import { BackgroundLines } from` `src/registry/kit/aceternity-background-lines/components/ui/background-lines.tsx`
  - Use: `<BackgroundLines>Your content here</BackgroundLines>`
  - Colours: Its colours already follow this site's palette: pass no hex or rgb colour props; to tint one, pass a theme class (`bg-primary`, `text-foreground`...) in className.
  - Props: svgOptions?: {; duration?: number
  - Why: Quiet organic lines echo the care-thread without overwhelming the pale landing page.
- `text-reveal.eldora-fade-text` -> section **Landing navigation** in `src/pages/HomePage.tsx`: `import { FadeText } from` `src/registry/kit/eldora-fade-text/registry/eldoraui/fade-text.tsx`
  - Use: `<FadeText text="Welcome to the future" direction="in" wordDelay={0.2} />`
  - Colours: Its colours already follow this site's palette: pass no hex or rgb colour props; to tint one, pass a theme class (`bg-primary`, `text-foreground`...) in className.
  - Props: text?: string = ""; direction?: FadeDirection = "in"; staggerDelay?: number = 0.15; wordDelay?: number = 0.1
  - The quoted text in its usage line is an example ("Welcome to the future"): write the site's own copy there, never the example.
  - Why: Gentle staggered fading suits a calm, editorial headline and restrained motion.
- `card.cultui-organic-card` -> section **Landing hero** in `src/pages/HomePage.tsx`: `import { OrganicCard } from` `src/registry/kit/cultui-organic-card/registry/default/ui/organic-card.tsx`
  - Use: `<OrganicCard className="max-w-[617px]" href="/" >{/* children */}</OrganicCard>`
  - Colours: Its colours already follow this site's palette: pass no hex or rgb colour props; to tint one, pass a theme class (`bg-primary`, `text-foreground`...) in className.
  - Props: backgroundColor?: string = "hsl(var(--card))"
  - Why: Organic editorial framing supports the warm introduction without a dashboard aesthetic.
- `text-reveal.magicui-blur-fade` -> section **Mother welcome dashboard** in `src/pages/MotherDashboardPage.tsx`: `import { BlurFade } from` `src/registry/kit/magicui-blur-fade/registry/magicui/blur-fade.tsx`
  - Use: `<BlurFade inView>{/* children */}</BlurFade>`
  - Colours: Its colours already follow this site's palette: pass no hex or rgb colour props; to tint one, pass a theme class (`bg-primary`, `text-foreground`...) in className.
  - Props: variant?: {; hidden: { y: number }; visible: { y: number }; duration?: number = 0.4; delay?: number = 0; offset?: number = 6; direction?: "up" | "down" | "left" | "right" = "down"; inView?: boolean = false; inViewMargin?: MarginType = "-50px"; blur?: string = "6px"
  - Why: Subtle entrances keep the welcome dashboard calm and focused.
- `uncategorized.motionprimitives-in-view` -> section **Mother wellbeing check-in** in `src/pages/CheckInPage.tsx`: `import { InView } from` `src/registry/kit/motionprimitives-in-view/in-view.tsx`
  - Use: `<InView>{/* your content */}</InView>`
  - Colours: Its colours already follow this site's palette: pass no hex or rgb colour props; to tint one, pass a theme class (`bg-primary`, `text-foreground`...) in className.
  - Props: variants?: { = defaultVariants; hidden: Variant; visible: Variant; transition?: Transition; viewOptions?: UseInViewOptions; as?: React.ElementType = 'div'; once?: boolean
  - Why: Restrained viewport motion suits a reflective, low-pressure wellbeing check-in.

## File Structure
**Pages:**
- src/pages/HomePage.tsx
- src/pages/ConsentPage.tsx
- src/pages/MotherDashboardPage.tsx
- src/pages/CheckInPage.tsx
- src/pages/ScreeningPage.tsx
- src/pages/CompanionPage.tsx
- src/pages/TrackerPage.tsx
- src/pages/ResourcesPage.tsx
- src/pages/ClinicianDashboardPage.tsx
- src/pages/ClinicianCasePage.tsx
- src/pages/ClinicianAccessPage.tsx

**Shared Components:**
- src/lib/mindmom-demo.ts
- src/lib/mindmom-data.ts
- src/lib/mindmom-i18n.ts
- src/lib/mindmom-access.ts
- src/components/BrandMark.tsx
- src/components/AppShell.tsx
- src/components/SafetyNotice.tsx
- src/components/ConsentPanel.tsx
- src/components/ExplainabilityPanel.tsx
- src/components/CheckInForm.tsx
- src/components/SyntheticScreeningFlow.tsx
- src/components/Companion.tsx
- src/components/WellbeingChart.tsx
- src/components/CaseList.tsx

**Build Order:**
1. src/lib/mindmom-demo.ts
2. src/lib/mindmom-i18n.ts
3. src/lib/mindmom-data.ts
4. src/lib/mindmom-access.ts
5. src/components/BrandMark.tsx
6. src/components/SafetyNotice.tsx
7. src/components/ConsentPanel.tsx
8. src/components/ExplainabilityPanel.tsx
9. src/components/CheckInForm.tsx
10. src/components/SyntheticScreeningFlow.tsx
11. src/components/Companion.tsx
12. src/components/WellbeingChart.tsx
13. src/components/CaseList.tsx
14. src/components/AppShell.tsx
15. src/pages/HomePage.tsx
16. src/pages/ConsentPage.tsx
17. src/pages/MotherDashboardPage.tsx
18. src/pages/CheckInPage.tsx
19. src/pages/ScreeningPage.tsx
20. src/pages/CompanionPage.tsx
21. src/pages/TrackerPage.tsx
22. src/pages/ResourcesPage.tsx
23. src/pages/ClinicianDashboardPage.tsx
24. src/pages/ClinicianCasePage.tsx
25. src/pages/ClinicianAccessPage.tsx
26. src/App.tsx

## Routes
Every `<Link to>` and internal `<a href>` in this build must match one of these paths, and every path below must be declared as a `<Route>`.
- `/` → src/pages/HomePage.tsx
- `/consent` → src/pages/ConsentPage.tsx
- `/mother` → src/pages/MotherDashboardPage.tsx
- `/mother/check-in` → src/pages/CheckInPage.tsx
- `/mother/screening` → src/pages/ScreeningPage.tsx
- `/mother/companion` → src/pages/CompanionPage.tsx
- `/mother/tracker` → src/pages/TrackerPage.tsx
- `/resources` → src/pages/ResourcesPage.tsx
- `/clinician` → src/pages/ClinicianDashboardPage.tsx
- `/clinician/cases/:caseId` → src/pages/ClinicianCasePage.tsx
- `/clinician/access` → src/pages/ClinicianAccessPage.tsx

## Navigation
- Home → `/`
- About → `#about`
- How it works → `#how-it-works`
- Resources → `/resources`
- Mother portal → `/mother`
- Clinician dashboard → `/clinician`

## Data Model
Collections in the EXISTING `db`. Never build a data layer; `src/lib/nova.ts` already provides one.
- `motherProfiles` (mine) — userId, preferredName, language, createdAt · written by mother
- `clinicianProfiles` (mine) — userId, displayName, accessStatus, createdAt · written by clinician
- `consentRecords` (mine) — userId, consentVersion, acceptedAt, withdrawnAt, purposes · written by mother
- `screeningSessions` (mine) — userId, sessionType, language, completedAt, simulationLabel · written by mother
- `screeningResponses` (mine) — sessionId, promptId, response, createdAt · written by mother
- `wellbeingCheckins` (mine) — userId, moodReflection, sleepReflection, note, createdAt · written by mother
- `journalEntries` (mine) — userId, language, text, consentToHistory, createdAt · written by mother
- `aiAnalysis` (mine) — sessionId, availableInputs, missingInputs, observedPatterns, uncertainty, simulationLabel, createdAt
- `caseReviews` (mine) — caseId, clinicianId, reviewStatus, followUpStatus, note, updatedAt · written by clinician
- `referrals` (mine) — caseId, clinicianId, referralStatus, note, createdAt · written by clinician
- `supportResources` (shared) — title, language, category, content, updatedAt · written by clinician
- `auditLogs` (mine) — actorId, action, recordType, recordId, createdAt

## Roles
- clinician
- mother
A new signup receives **mother; account creation never accepts a role choice from the client.**.
The first admin exists because The app owner is the first clinician administrator by construction, with role assignment enforced server-side. This is distinct from the platform account owner and does not grant authority over app ownership or billing.
Further admins are created by An existing clinician administrator promotes an existing account through the clinician access screen; persist the change to the server-enforced role record, reflect it on the next user load, and block removal or demotion of the last clinician administrator.
`user.role` is presentation only — the server enforces permissions. Role-aware UI is still required.

## Screen States
Every screen below must render these three distinctly. A failed request never fails silently.
- `src/pages/MotherDashboardPage.tsx` — loading: Show the page shell with labelled placeholders for the greeting, recent check-ins, and activity summary. · empty: Explain that no personal check-ins exist yet and offer working links to the wellbeing check-in and synthetic screening. · error: State that personal activity could not be loaded; offer a retry action and keep support resources accessible.
- `src/pages/CheckInPage.tsx` — loading: Show the check-in form shell while the user's saved history loads. · empty: Explain that this is the first check-in and present the form without invented history. · error: Keep entered form values and explain that the check-in could not be saved; offer a retry.
- `src/pages/ScreeningPage.tsx` — loading: Show the questionnaire shell and progress placeholder while saved sessions load. · empty: Explain that no completed demo sessions are recorded and let the mother begin the clearly labelled synthetic reflection flow. · error: Explain that the session could not be saved, preserve current answers in component state, and offer a retry.
- `src/pages/CompanionPage.tsx` — loading: Show the conversation shell while consent and any permitted chat history load. · empty: Offer a brief explanation and a gentle first prompt; do not claim an AI model is connected. · error: Explain that chat history could not be loaded and let the user continue without saving or retry.
- `src/pages/TrackerPage.tsx` — loading: Show chart and timeline skeletons without fabricated totals. · empty: Explain that personal trends appear after check-ins and screening sessions; link to those flows. · error: Explain that wellbeing history could not be loaded and provide a retry action.
- `src/pages/ClinicianDashboardPage.tsx` — loading: Show labelled overview and case-list placeholders while authorized case records load. · empty: Explain that no cases are available; distinguish this from the separate, in-memory synthetic demonstration cases. · error: Explain that authorized cases could not be loaded and offer retry; never substitute private data or fabricated counts.
- `src/pages/ClinicianCasePage.tsx` — loading: Show the case detail shell while the authorized case and review records load. · empty: Explain that the case is unavailable or no longer accessible and provide a route back to the clinician dashboard. · error: Explain that the case could not be loaded; offer retry and do not show cached private case details.
- `src/pages/ClinicianAccessPage.tsx` — loading: Show an access-list placeholder while authorized account and role records load. · empty: Explain that there are no eligible existing accounts to promote. · error: Explain that access information could not be loaded; do not offer client-only role changes and provide retry.

## Section Breakdown
- Landing navigation -> `src/pages/HomePage.tsx`
- Landing hero -> `src/pages/HomePage.tsx`
- Maternal wellbeing awareness -> `src/pages/HomePage.tsx`
- How MindMom works -> `src/pages/HomePage.tsx`
- MindMom features -> `src/pages/HomePage.tsx`
- Mother and clinician preview -> `src/pages/HomePage.tsx`
- Privacy and safety -> `src/pages/HomePage.tsx`
- Landing support resources -> `src/pages/HomePage.tsx`
- Landing footer -> `src/pages/HomePage.tsx`
- Mother consent and privacy -> `src/pages/ConsentPage.tsx`
- Mother welcome dashboard -> `src/pages/MotherDashboardPage.tsx`
- Mother wellbeing check-in -> `src/pages/CheckInPage.tsx`
- Synthetic screening workflow -> `src/pages/ScreeningPage.tsx`
- Mother companion -> `src/pages/CompanionPage.tsx`
- Wellbeing tracker -> `src/pages/TrackerPage.tsx`
- Support center -> `src/pages/ResourcesPage.tsx`
- Clinician overview and case list -> `src/pages/ClinicianDashboardPage.tsx`
- Clinician case review -> `src/pages/ClinicianCasePage.tsx`
- Clinician access management -> `src/pages/ClinicianAccessPage.tsx`

## Functional Requirements
- A visitor can navigate from the landing page to the mother portal, the resources page, and the declared in-page About and How it works sections without encountering dead links.
- A mother can review and accept consent, submit a wellbeing check-in, and see her own saved activity reflected in the dashboard and tracker.
- A mother can complete the bilingual synthetic reflection flow one prompt at a time and receive a clearly labelled non-diagnostic summary with no EPDS wording, clinical score, or invented threshold.
- A mother can use the scripted English/Hindi companion, skip or stop prompts, and control whether conversation history is saved.
- An authorized clinician can review a labelled synthetic case, inspect available and missing modalities, save a note, and record a follow-up action without any automated referral or clinical decision.
- Role-guarded routes, consent withdrawal, data export and deletion requests, loading/error/empty states, mobile navigation, and reduced-motion behavior have explicit working UI states.
- The interface never presents synthetic records as real patients, claims clinical validation, exposes private health information publicly, or displays unverified emergency contact details.

## Animation Mandate
- **Landing navigation:** Build a responsive header with an original MindMom wordmark and a small care-thread checkpoint. Desktop links route to declared paths or the matching #about and #how-it-works anchors; mobile menu opens and closes by button and closes after selection. The Mother portal route uses the existing authentication and route-guard system. KIT: `waves-noise.aceternity-background-lines` is this section's hero background. It replaces any hero background this note describes; build everything else in the note around it. KIT: `text-reveal.eldora-fade-text` is this section's hero headline effect. It replaces any hero headline effect this note describes; build everything else in the note around it.
- **Landing hero:** Use an asymmetric text-and-interface composition, not a stock-photo hero. Show a small illustrative check-in preview with a care-thread connecting reflection points. Include the exact headline, supportive description, Start Your Check-in and Explore MindMom actions. Animate only the headline and action group on entry; keep both calls to action usable immediately. KIT: `card.cultui-organic-card` is this section's section. It replaces any section this note describes; build everything else in the note around it.
- **Maternal wellbeing awareness:** Use a quiet editorial section explaining that seeking support can be part of caring for oneself. Avoid invented statistics, medical claims, and attributed testimonials. Anchor this section with id about.
- **How MindMom works:** Present six clear steps as a genuine sequence: understand privacy and consent; choose language; complete a wellbeing check-in; answer a synthetic demo reflection; review a transparent summary; choose whether to discuss it with a clinician. Anchor this section with id how-it-works. Never label the demo questionnaire EPDS or suggest it uses validated scoring.
- **MindMom features:** Describe the mother portal, bilingual scripted companion, personal tracker, and clinician workspace in concrete terms. Label the companion as scripted demonstration support, not a connected or clinically trained AI.
- **Mother and clinician preview:** Pair a mother-side activity preview with an anonymized synthetic clinician case preview. Label all demonstration records as synthetic and keep private mother data out of public landing content.
- **Privacy and safety:** Explain purpose-specific consent, withdrawal, role-aware access, limited collection, and privacy-safe demo behavior in DPDP-oriented language without claiming legal compliance or security certification. Missing or conflicting modality data remains unknown. Say clearly that no verified emergency contacts are provided and no automated decisions or referrals occur.
- **Landing support resources:** Preview bilingual self-care, a paced breathing exercise, and guidance to contact a healthcare professional. Keep safety copy visible, avoid unverified numbers, and explain that this prototype is not emergency support.
- **Landing footer:** Include the exact tagline, a concise non-diagnostic disclaimer, links only to declared routes or real in-page anchors, and no invented phone, email, organization, or emergency contact details.
- **Mother consent and privacy:** Explain what this demonstration stores, why consent is requested, how to withdraw it, and how to request export or deletion. Require explicit consent before storing wellbeing or companion history. Explain that Nova-managed auth and db are used instead of Supabase and that this prototype is not a verified clinical service.
- **Mother welcome dashboard:** Use a personalized greeting from the saved profile, a weekly check-in reminder, recent history, activity derived from real saved records, support links, and a clear screening action. Show an explicit synthetic-data label wherever demo data appears. KIT: `text-reveal.magicui-blur-fade` is this section's section. It replaces any section this note describes; build everything else in the note around it.
- **Mother wellbeing check-in:** Use a short, validated form pattern for self-reported mood and sleep reflections with optional notes. Save genuine user-entered data through the existing db and show field-level validation, busy, success, error, and retry states. KIT: `uncategorized.motionprimitives-in-view` is this section's section. It replaces any section this note describes; build everything else in the note around it.
- **Synthetic screening workflow:** Use one non-clinical demonstration reflection at a time with progress, skip and back controls, English/Hindi copy, and explicit synthetic/not-EPDS/not-validated labels. Do not reproduce EPDS wording, compute a clinical score, set risk thresholds, or imply diagnosis. The generated summary reports submitted reflections, input availability, uncertainty, and clinician-review limitations only.
- **Mother companion:** Implement a bilingual, scripted supportive conversation with consent-gated history, gentle non-diagnostic prompts, and working stop, skip, and clear-history controls. Disclose that no live AI service is connected and the interface does not monitor emergencies. Keep a visible safety pathway without unverified numbers.
- **Wellbeing tracker:** Use Recharts for genuine mood and sleep reflection history from the current user's saved check-ins. Show dates and values that exist, a useful no-data state, and a timeline with the care-thread motif. Missing or conflicting values render as unknown, never as a reassuring result.
- **Support center:** Provide authored English and Hindi educational content, a usable breathing exercise with start, pause, and reset controls, guidance for contacting a qualified healthcare professional, and prominent non-diagnostic and emergency limitations. Do not invent local numbers or providers.
- **Clinician overview and case list:** Build a professional, responsive workspace with computed totals from authorized records, recent activity, review and follow-up states, filters that change the displayed list, and separate clearly labelled synthetic demonstration cases stored in memory rather than seeded into db. Use server-enforced access; role-aware UI is not a security boundary.
- **Clinician case review:** Render the authorized case's available screening reflections, wellbeing history, modality availability, explicit unknowns, simulation label, and an explainability panel separating observed inputs from demonstration-only observations. Actions to mark reviewed, request follow-up, save notes, or record referral status require a deliberate clinician action and persisted db write. Never send a referral or make an automated clinical decision.
- **Clinician access management:** Show only accounts the current clinician administrator is authorized to manage. Promotion is a persisted, server-enforced role update, never a client-only toggle or signup role selector. Explain denied access, block removing the last administrator, and refresh role-aware UI after a successful update.
- **Role and data access matrix:** Visitors can read public educational and safety content only. Mothers can create and read their own profiles, consent, check-ins, reflections, and sessions. Clinicians can read only records authorized by server policy and write their own case review and follow-up actions. Clinician administrators can manage eligible account roles through server-enforced permissions. Synthetic demonstration cases are in-memory and are not presented as real patients.
- **Technical and demonstration limitations:** Use the existing Vite/React/TypeScript scaffold, NovaAuth, and db APIs; do not create a second auth, API, or persistence layer. The requested Supabase stack is not available in this scaffold, so disclose the platform-managed authentication and database honestly. No external services are connected; voice transcription, wearable integrations, real AI inference, external referrals, and verified emergency-contact lookup are unavailable. Show wearable examples only as labelled synthetic demo data, treat voice as unavailable or unknown, and never infer depression from voice.

## Call To Action
Start Your Check-in

## Domain Tag: healthcare