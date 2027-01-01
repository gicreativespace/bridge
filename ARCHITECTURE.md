# BRIDGE Architecture

## Product and deployment model
- One reusable BRIDGE codebase, deployed separately for each school.
- Each school deployment has its own public school configuration and Firebase project.
- School records, credentials, private keys, and service-account files must never be committed to this repository.
- GI Creative Space maintains school configuration and deployment; there is no public GI setup dashboard.

## Non-negotiable engineering principles
1. Preserve the existing Welcome experience and working behaviour unless a change is explicitly approved.
2. Build in small, isolated steps; avoid a large one-shot rewrite.
3. Keep each role's dashboard and role-only workflows in its own module.
4. Build reusable school functions once in `src/modules`; role dashboards compose them.
5. Put shared UI, tokens, accessibility helpers, and utilities in `src/shared`.
6. Keep authentication, routing, session state, and permission policy in `src/core`.
7. Keep Firebase and data access behind `src/services`; UI components must not query Firestore directly.
8. Keep school-specific public branding in the existing `src/school.config.js` until a separately tested config migration is approved.
9. Never treat a role name in localStorage or a demo-mode selection as identity or authorization.
10. Every structural move must update imports and be followed by build, role-flow, responsive, and regression checks before merge.

## Target repository structure
This is the approved target structure, not a claim that every folder is already implemented. Migrate in phases and keep legacy files in place until each move is verified.

```text
bridge/
├── public/
│   └── assets/
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DEVELOPMENT_CHECKLIST.md
│   └── UI_GUIDELINES.md
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   └── routes/
│   ├── core/
│   │   ├── auth/
│   │   ├── navigation/
│   │   ├── permissions/
│   │   └── layouts/
│   ├── roles/
│   │   ├── principal/
│   │   ├── teacher/
│   │   ├── incharge/
│   │   ├── office/
│   │   └── parent/
│   ├── modules/
│   │   ├── staff/
│   │   ├── students/
│   │   ├── attendance/
│   │   ├── diary/
│   │   ├── homework/
│   │   ├── notices/
│   │   ├── timetable/
│   │   ├── examinations/
│   │   ├── leave/
│   │   ├── fees/
│   │   └── transport/
│   ├── services/
│   │   ├── firebase/
│   │   └── repositories/
│   ├── shared/
│   │   ├── components/
│   │   ├── design-system/
│   │   ├── hooks/
│   │   └── utilities/
│   ├── pages/
│   ├── components/
│   ├── data/
│   ├── school.config.js
│   └── styles/
├── package.json
└── vite.config.js
```

### Module boundaries
- A role module owns its dashboard composition and role-specific pages.
- A reusable module owns one school capability and exposes documented components/functions.
- A module must not import another role's private UI.
- Shared components must not contain role-specific business rules.
- Data reads/writes go through service/repository functions.
- Keep the current `src/pages`, `src/components`, and `src/data` paths during migration; move files only with tested import updates.

## Demo mode boundary
- Demo mode is for interface preview only.
- Login button may open the selected role's dashboard without credentials.
- Use clearly labelled sample/demo content; do not imply that records were saved.
- Demo mode must not connect to Firebase or write school data.
- Keep demo mode controlled by one explicit configuration switch so it can be disabled when secure authentication is ready.
- Demo role selection is not a security boundary and must never grant production data access.

## UI and accessibility standard
- School-friendly, calm, uncluttered, consistent across all five roles.
- Large readable text, clear headings, large touch-friendly cards and buttons.
- Use plain labels and familiar school terminology; icons must have text labels where meaning is not obvious.
- Responsive layouts for mobile first, tablet, and desktop.
- Provide visible focus states, sufficient contrast, and accessible names for controls.
- Do not rely on colour alone to communicate status.
- See `docs/UI_GUIDELINES.md` for the detailed interface standard.

## Implementation sequence
1. Document the architecture, design standard, and completion checklist.
2. Audit existing components and identify safe migration boundaries.
3. Establish shared design tokens and reusable dashboard shell.
4. Build and review the five role dashboard shells in Demo Mode.
5. Implement Principal workflows, beginning with Staff Management.
6. Implement Incharge and Teacher workflows.
7. Implement Office workflows.
8. Implement Parent workflows, including transport routes.
9. Configure secure authentication, Firestore repositories, and Security Rules.
10. Test role isolation, school separation, PWA behaviour, accessibility, and deployment.

## Security boundary
Firestore access must be protected by Security Rules. Client-side role checks, hidden buttons, and localStorage are presentation conveniences only, never authorization. Credential verification requiring a trusted secret must use a supported secure authentication flow. Never store plaintext PINs in Firestore.
