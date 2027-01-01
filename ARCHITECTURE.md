# BRIDGE Architecture

## Delivery model
- One BRIDGE codebase, deployed separately for each school.
- Each school deployment uses its own public school configuration and Firebase project.
- School records and credentials must never be committed to this repository.

## Architecture principles
- Keep the current Welcome experience intact while the new role dashboards are introduced.
- Keep each role's screens and workflows in its own folder.
- Put reusable school functions in `src/modules`.
- Put Firebase access behind `src/services`; UI components must not query Firestore directly.
- Put authentication, route guards, and permission checks in `src/core`.
- Keep school-specific public branding in the existing `src/school.config.js` until a separately tested config migration is approved.
- Never treat a role name stored in localStorage as proof of identity or permission.

## Planned folders
```
src/
  core/       authentication, navigation, permissions, layouts
  roles/      principal, incharge, teacher, office, parent
  modules/    students, attendance, diary, notices, transport, etc.
  services/   Firebase and data access
  shared/     reusable UI, profile, notifications, utilities
```

## Implementation sequence
1. Add the modular foundation without changing the current user experience.
2. Connect role dashboards and navigation.
3. Build Principal workflows.
4. Build Incharge and Teacher workflows.
5. Build Office workflows.
6. Build Parent workflows, including transport routes.
7. Configure Firebase Authentication, Firestore data access, and security rules.
8. Test role isolation, school separation, PWA behaviour, and deployment.

## Security boundary
Firestore data access must be protected by Security Rules. Client-side role checks and localStorage are presentation conveniences only, never authorization. Any credential verification requiring a trusted secret must use a supported secure authentication flow; do not store plaintext PINs in Firestore.
