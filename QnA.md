# Project Brief

## Original Request

# Build MindMom AI – Multimodal Postpartum Depression Screening Platform

Act as a senior full-stack engineer, AI product architect, healthcare UX designer and security engineer.

Build a complete, polished, responsive full-stack application named **MindMom AI**.

Tagline: **"Screens, Never Diagnoses."**

## 1. PRODUCT VISION

MindMom AI is an AI-powered maternal mental-health screening companion designed to support early identification of potential postpartum depression (PPD) risks.

It helps mothers complete regular wellbeing check-ins, access supportive resources and share screening summaries with qualified healthcare professionals.

The platform includes two separate interfaces:
- Mother Portal
- Clinician Dashboard

This is a screening-support prototype, NOT a medical diagnostic tool.

## 2. DESIGN AND BRAND IDENTITY

Create a premium, calming, trustworthy healthcare technology interface.

Design inspiration:
- Modern digital health startups
- Premium maternal wellness applications
- Modern SaaS analytics dashboards

Color palette:
- Deep teal: #164E4A
- Soft sage: #DCEBE3
- Warm cream: #FAF8F3
- Muted peach: #F3D9CC
- White: #FFFFFF
- Dark text: #243331

Design requirements:
- Beautiful typography.
- Soft rounded cards.
- Subtle shadows.
- Smooth transitions.
- Minimal but meaningful animations.
- Beautiful charts and visualizations.
- Mobile-first responsive design.
- Accessible contrast and readable typography.

Avoid generic AI-generated dashboard designs.

Create a distinctive brand identity with a beautiful MindMom logo and consistent visual language.

## 3. LANDING PAGE

Create an impressive landing page containing:

1. Navigation bar with logo, Home, About, How It Works, Resources and Login.
2. Hero section:
   Headline: "Because Every Mother Deserves to Be Heard."
   Description explaining continuous maternal wellbeing screening.
   CTA buttons: "Start Your Check-in" and "Explore MindMom".
3. Maternal mental-health awareness section.
4. How MindMom works – six visual steps.
5. Features section.
6. Mother and clinician interface preview.
7. Privacy and safety section.
8. Support resources section.
9. Footer with disclaimers and contact information.

## 4. AUTHENTICATION AND USER ROLES

Implement:
- Mother registration and login.
- Clinician registration/login.
- Role-based access.
- Protected routes.
- Secure logout.
- User profile management.

Each user must only access information authorized for their role.

## 5. MOTHER PORTAL

Build a welcoming dashboard.

Include:

### A. Welcome Dashboard
- Personalized greeting.
- Weekly check-in reminder.
- Recent check-in history.
- Wellbeing activity overview.
- Support resources.
- Quick access to screening.

### B. Friendly AI Companion
Create a supportive conversational interface.

Features:
- Text-based conversation.
- Multilingual interface with English and Hindi.
- Emotionally supportive responses.
- Gentle questions about wellbeing.
- Chat history with appropriate consent.
- Clear option to stop or skip questions.

The chatbot must never claim to diagnose depression or replace a mental-health professional.

### C. EPDS Screening Module
Create a structured questionnaire workflow based on the validated EPDS instrument.

Requirements:
- Use the authorized, validated questionnaire wording and scoring guidance.
- Do not invent replacement clinical questions or scoring thresholds.
- Display one question at a time.
- Allow progress tracking.
- Include clear instructions.
- Show a screening summary after completion.
- Explain that the result requires clinical interpretation.

For a demonstration, use clearly labeled synthetic screening responses if validated content is unavailable.

### D. Wellbeing Tracker
Display:
- Weekly check-in history.
- Self-reported mood trends.
- Sleep and wellbeing notes.
- Screening history.
- Personal reflections.

Use attractive line charts and timeline visualizations.

### E. Personal Support Center
Include:
- Self-care resources.
- Breathing exercises.
- Supportive educational content.
- Guidance on contacting healthcare professionals.
- Emergency support information.

## 6. MULTIMODAL AI SCREENING ENGINE

Create a modular AI analysis architecture.

Support four possible modalities:

**MODALITY 1 – Questionnaire**
- Structured EPDS responses.
- Screening score according to validated scoring guidance.
- Historical comparison.

**MODALITY 2 – Text**
- Voluntary journal entries.
- Chat-based wellbeing observations.
- Language cues and potentially concerning phrases.
- Explainable text observations.

**MODALITY 3 – Voice**
- Optional voice recording.
- Speech transcription with consent.
- Basic speech feature extraction where supported.
- Clearly label experimental observations.

Do not infer depression from voice tone alone.

**MODALITY 4 – Wearables**
- Optional sleep information.
- Activity patterns.
- Heart-rate variability where available.

Never assume missing wearable information is a negative signal.

### Signal Fusion

Create a modular fusion engine that:
- Handles missing modalities.
- Separates observed data from inferred observations.
- Displays uncertainty.
- Generates a screening-support summary.
- Tracks longitudinal patterns.
- Avoids unsupported clinical predictions.

If a real trained and clinically validated model is unavailable, use a transparent demonstration rules engine with synthetic data. Clearly label all outputs as simulated.

## 7. CLINICIAN DASHBOARD

Create a separate professional dashboard.

Include:

### Overview
- Total registered mothers.
- Pending reviews.
- Follow-up cases.
- Recent check-ins.
- Screening activity.

### Case Management
Display a list of synthetic demonstration cases.

Each case should contain:
- Anonymous case identifier.
- Latest screening information.
- Historical wellbeing trends.
- Available modalities.
- Review status.
- Follow-up status.

### Individual Case View
Create a detailed profile with:
- Screening history.
- EPDS responses where authorized.
- Self-reported wellbeing trends.
- Text observations.
- Optional voice observations.
- Available wearable information.
- AI explanation panel.
- Clinician notes.

### Case Actions
- Mark as reviewed.
- Request follow-up.
- Add clinical notes.
- Record referral status.
- View case history.

Never automatically make clinical decisions or send real referrals without authorized human action.

## 8. EXPLAINABLE AI PANEL

For every AI-generated screening summary, display:

- Which information was available.
- Which modalities were missing.
- What patterns were observed.
- What information contributed to the summary.
- Confidence and uncertainty.
- What requires clinician review.

Make explanations understandable to non-technical healthcare professionals.

## 9. SAFETY AND ESCALATION

Implement a clearly visible safety workflow.

- Screening results are not diagnoses.
- Every concerning result requires appropriate clinical review.
- Uncertain or conflicting information must not be treated as low risk.
- Provide emergency-help information for urgent situations.
- Include an immediate support pathway for self-harm disclosures.
- Do not rely on automated risk scores alone for emergency decisions.
- Clearly display appropriate local emergency contacts after verification.

## 10. PRIVACY AND SECURITY

Implement:
- Explicit informed consent.
- Consent withdrawal.
- Role-based access control.
- Secure authentication.
- Protected health-related information.
- Minimal data collection.
- Secure file uploads.
- Audit logs.
- Privacy settings.
- User data export and deletion requests.

Never expose private information in public dashboards.

Use environment variables for API keys and never expose secrets in frontend code.

## 11. DATABASE ARCHITECTURE

Create suitable database tables for:

- Users
- MotherProfiles
- ClinicianProfiles
- ConsentRecords
- ScreeningSessions
- ScreeningResponses
- WellbeingCheckins
- JournalEntries
- AIAnalysis
- CaseReviews
- Referrals
- SupportResources
- AuditLogs

Use appropriate relationships, access policies and database constraints.

## 12. TECHNICAL STACK

Preferred technologies:

- Next.js
- React
- TypeScript
- Tailwind CSS
- Supabase Authentication
- Supabase PostgreSQL
- Supabase Storage
- Recharts
- Vision-capable AI integration where appropriate

Use a modular architecture so AI services can be integrated or replaced independently.

## 13. DEMONSTRATION EXPERIENCE

Create a polished end-to-end demonstration:

1. A mother creates an account.
2. She reviews and accepts consent.
3. She completes a wellbeing check-in.
4. She completes a screening questionnaire.
5. The system generates a transparent screening summary.
6. Her dashboard displays the history.
7. The clinician dashboard displays a synthetic case.
8. The clinician reviews the available information.
9. The clinician records a follow-up action.

Use realistic but entirely synthetic demonstration accounts and data.

## 14. FINAL QUALITY REQUIREMENTS

- All navigation must work.
- Buttons must perform actual actions.
- Forms must validate input.
- Data must persist.
- Include loading, empty and error states.
- Build responsive mobile and desktop experiences.
- Avoid broken links and placeholder buttons.
- Do not fabricate clinical accuracy, validation results or real patient statistics.
- Add clear medical disclaimers.
- Test the main user workflows.

## DEVELOPMENT INSTRUCTIONS

Do not generate only a static landing page.

First establish the application architecture, visual system and navigation.

Then implement authentication, Mother Portal, screening workflow, AI demonstration engine, Clinician Dashboard, database persistence and safety workflows incrementally.

After each phase, test the existing features before proceeding.

The final result should feel like a real, polished maternal healthcare technology product that can be demonstrated to hackathon judges.

Start building now.

Also settled in the conversation:
Build this as a polished, responsive, end-to-end demonstration web app, not just a landing page. Use synthetic accounts and data, and make clear throughout that screening and AI outputs are simulated and not clinically validated. Do not reproduce EPDS questions or invent clinical scoring thresholds; use a clearly labeled synthetic demonstration questionnaire and summary until authorized validated wording and scoring guidance are supplied. Handle missing or conflicting modalities as unknown, not low risk. Do not claim depression detection from voice, automate clinical decisions, send referrals, or present unverified emergency contacts as verified. Include clear consent, role-aware access, privacy-safe demo behavior, safety messaging, and working interactions; explain any backend or authentication limitations honestly in the interface.

## Discovery Q&A

**Q1: What verified contact and emergency-support details should the site show?**

A: Leave specific numbers and contact details off for now

**Q2: Which jurisdiction’s privacy and health-data requirements should the prototype target?**

A: India (DPDP-oriented)

**Q3: How should the demo handle optional wearable information?**

A: Use synthetic demo data only

**Q4: What materials can you provide for the MindMom content?**

A: Some existing materials; create the rest

## What You Are Getting

- Site type: Responsive maternal wellbeing screening-support demonstration web app.
- Pages: Landing page, Mother portal, Synthetic screening and wellbeing check-in, Support center, Clinician dashboard, Clinician case view
- Features: Mother and clinician roles with role-aware demo access, Consent and privacy messaging, Synthetic demonstration questionnaire and clearly labeled simulated summary, Wellbeing history and supportive companion in English and Hindi, Clinician case review, notes, and follow-up actions, Safety messaging and clear non-diagnostic disclaimers
- Language: English and Hindi
- Look: Calming, accessible healthcare design using the specified teal, sage, cream, peach, and white palette.
- Experience: Visitors learn about the service, then use role-specific demo flows: mothers review consent and complete wellbeing activities; clinicians review synthetic cases and record follow-up actions. Missing or conflicting information remains unknown, and outputs are identified as simulated.

## Nova Will Decide

- No separate admin console; the clinician dashboard is the staff workspace.
- No shop or payments.
- Use synthetic demo accounts and data, and disclose backend and authentication limitations.
- No external services are specified.
- The framework, hosting and database: Nova chooses and runs these
