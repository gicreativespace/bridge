# BRIDGE Development Checklist

Status is based on the repository review of `architecture/modular-foundation` on 2027-01-01. A documented plan is not counted as an implemented feature.

## Completed
- [x] Development branch `architecture/modular-foundation` exists separately from `main`.
- [x] Architecture principles and security boundaries are documented.
- [x] Role, module, core, shared, and service responsibilities are documented.
- [x] Existing Welcome flow remains present.
- [x] Temporary Demo Login button routes the selected role to the current dashboard preview.
- [x] Dashboard preview identifies that secure authentication is not connected.
- [x] Existing school configuration remains in `src/school.config.js`.
- [x] Firebase and Firestore are not added to the current package dependencies.
- [x] Target repository structure and staged migration plan documented.
- [x] School-friendly UI and accessibility standard documented.
- [x] Shared design tokens created and loaded by the app.
- [x] Reusable large action-card and page-heading components created.
- [x] Shared UI focus, reduced-motion, and responsive card-grid styles added.

## Pending — repository and engineering
- [ ] Create the actual `src/roles/{principal,teacher,incharge,office,parent}` modules.
- [ ] Create reusable module boundaries and documented exports.
- [x] Establish shared design tokens and reusable large-card/button components.
- [ ] Introduce a shared dashboard layout and role navigation.
- [ ] Add a single explicit Demo Mode configuration switch.
- [ ] Add automated tests and a reliable build check to the branch.
- [ ] Migrate legacy files only after import and regression checks.
- [ ] Add deployment and school-configuration validation.

## Pending — UI and role dashboards
- [ ] Review and approve the visual design system: typography, spacing, colours, card sizes, and icons.
- [ ] Build the Principal dashboard shell with large readable cards.
- [ ] Build the Teacher dashboard shell.
- [ ] Build the Incharge dashboard shell.
- [ ] Build the Office Staff dashboard shell.
- [ ] Build the Parent dashboard shell.
- [ ] Check mobile, tablet, and desktop layouts.
- [ ] Check keyboard navigation, focus states, contrast, and accessible labels.
- [ ] Replace placeholder dashboard content with clearly labelled sample data for UI testing.

## Pending — school functions
- [ ] Principal: staff management, role assignment, class/section setup, student records, school overview, notices, reports.
- [ ] Incharge: assigned classes, student records, attendance, e-diary, homework, timetable, exams.
- [ ] Teacher: assigned classes/subjects, attendance where permitted, e-diary, homework, marks, progress.
- [ ] Office Staff: admissions, permitted student records, fees, receipts, transport, office reports.
- [ ] Parent: linked children, attendance, e-diary, homework, notices, exams, fees, leave, transport routes and updates.

## Pending — authentication, data, and release
- [ ] Finalise secure identity and first-login credential policy.
- [ ] Connect Principal Firebase Authentication.
- [ ] Implement secure staff/parent sign-in; do not verify plaintext PINs in public Firestore documents.
- [ ] Design Firestore collections and indexes.
- [ ] Write and test least-privilege Firestore Security Rules.
- [ ] Test cross-role and cross-school data isolation.
- [ ] Confirm Spark-plan compatibility and identify features that may incur charges.
- [ ] Test PWA install/offline behaviour.
- [ ] Run production build and full regression checklist.
- [ ] Review and approve changes before merging into `main`.

## Verification notes
- The current dashboard component is a welcome/quote preview, not a functional role dashboard.
- Demo login bypass is implemented in the Welcome login stage, but the five role-specific dashboard modules are not implemented yet.
- No build or browser test is claimed by this checklist. Mark items complete only after the relevant verification has actually passed.
