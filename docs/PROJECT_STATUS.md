# BRIDGE Project Status

Last updated: 2027-01-01  
Branch: `main`  
Repository: `gicreativespace/bridge`

This file is the handover checkpoint for the next development session. It records the current demo implementation and the remaining work. A demo workflow is not a production-secure or cloud-connected feature.

## Project decisions to preserve

- BRIDGE is a reusable school-management PWA, with a separate deployment and Firebase project/data for each school.
- GI Creative Space manually configures public school details and deploys each school app; no central GI setup dashboard is planned initially.
- Keep the modular architecture and preserve existing working features when making focused changes.
- All repository changes are made directly on `main`; do not use feature branches or pull requests for this workflow.
- Finish and review role workflows using clearly labelled demo/sample data before connecting authentication and Firestore.
- Keep the UI premium, simple, school-friendly, responsive and accessible.
- Attendance is submitted by Incharges, not Teachers.
- Class 1–9 promote to the next class; Class 10 graduates to year-wise Alumni. Alumni have no Parent access or parent-facing history.
- Do not add paid Cloud Functions without an explicit decision; verify Spark-plan compatibility.

## Completed in the demo phase

### Foundation and shared data
- [x] Modular React project structure and shared design-system styles are in place.
- [x] Shared demo-school store exists at `src/shared/data/demoSchoolStore.js`.
- [x] Shared demo collections include staff, students, class setup, alumni, promotion history, timetable, notices, attendance and attendance correction requests.
- [x] Demo records are browser-local only. They are not synced between devices and are not protected as production records.

### Principal workflows
- [x] Staff & Roles demo workspace: add, edit, delete, search and filter staff.
- [x] Role-specific staff IDs: Teacher01, Incharge01, Office01 sequences.
- [x] Teacher class/subject assignments and Incharge class/section assignments.
- [x] Classes & Subjects / common Classes hub with role-specific visibility.
- [x] Student Management demo workspace with annual promotion and year-wise Alumni.
- [x] Class 1–9 promotion, Class 10 Alumni transfer, preserved Student IDs and class history.
- [x] Principal timetable setup workspace.
- [x] Principal Notices & Circulars workspace with draft/publish and audience targeting.
- [x] Principal Attendance Overview with school totals and class/section details.
- [x] Principal Reports & Insights workspace added and connected to the dashboard.

### Incharge workflows
- [x] Student Excel template/import preview, validation, duplicate update/skip choices and import confirmation.
- [x] Student record search, edit and active/inactive status in demo mode.
- [x] Incharge views are scoped by assigned Staff ID and assigned classes/sections.
- [x] Attendance workspace: default Present, mark exceptions, Half Day Leave and Permission, submit daily class/section attendance.
- [x] Attendance correction request workflow: Incharge requests, Principal reviews, Incharge applies approved correction with audit details.
- [x] Attendance uses a shared demo collection with one class-section-day record, rather than one separate attendance record per student.

### Teacher workflows
- [x] Teacher Staff ID selection in the demo login flow.
- [x] Teacher Classes view is scoped by exact Staff ID and displays assigned subjects.
- [x] Teacher timetable is read-only and scoped to the selected Staff ID.
- [x] Teacher homework demo workspace supports create, view, edit and delete.
- [x] Teacher Notices view shows published notices for All School and Teachers audiences.

### Build verification
- [x] GitHub Actions run #236 for commit `71a88c44c9e151f5e631e232105822997c310176` completed successfully.
- [x] Build and deployment workflow reported success for that commit.
- [ ] Manually verify the deployed app in browser on mobile and desktop; CI success alone does not confirm every workflow or data path works correctly.

## Current Reports & Insights scope

File: `src/roles/principal/DemoReportsWorkspace.jsx`

- [x] School overview: active students, active staff, class count and timetable entries.
- [x] Monthly attendance totals: Present, Absent, Half Day Leave and Permission.
- [x] Class-wise attendance table and active class strength.
- [x] School activity totals: teacher homework, published notices and pending correction requests.
- [x] Active staff distribution by role.
- [x] CSV export and browser print action.
- [x] Responsive styling and dashboard routing.
- [ ] Verify report figures against sample data from all relevant workspaces.
- [ ] Confirm CSV contents and print layout on actual devices.
- [ ] Add richer academic insights only after a reliable marks/progress data source exists.
- [ ] Add PDF/Excel formats only if still required; current export is CSV plus print.

## Pending — demo workflows and integration checks

- [ ] Test the complete Principal, Incharge, Teacher, Office Staff and Parent journeys end-to-end using sample records.
- [ ] Verify shared demo-store consistency across Student Management, Incharge Student Records, Classes hub, Alumni and Reports. In particular, check legacy localStorage keys and migration/mirroring so Principal promotion and reports use the same student records that Incharges import.
- [ ] Verify parent-child linking and Parent attendance visibility with realistic sample profile shapes; this is demo-only and not secure multi-device access.
- [ ] Complete and review remaining Incharge functions such as e-Diary, homework coordination and exam-related workflows.
- [ ] Complete Office Staff workflows: student administration, certificates/documents, fee records and notices.
- [ ] Complete Parent workflows: linked children, attendance, learning diary, notices and leave requests.
- [ ] Review Principal School Overview, School Settings and any remaining module placeholders.
- [ ] Check role permissions and visibility consistently across every module.
- [ ] Test annual promotion edge cases: inactive students, missing sections, duplicate IDs, academic-year rollover and fresh Class 1 admissions.
- [ ] Verify attendance correction behaviour, final submission, duplicate submission prevention and date/class/section edge cases.
- [ ] Test mobile/tablet/desktop layout, keyboard use, focus states, colour contrast and accessible labels.
- [ ] Run a full regression test after each coordinated change.

## Pending — production authentication, database and release

These are not implemented by the demo work above.

- [ ] Finalise secure identity and first-login credential policy.
- [ ] Principal: Firebase Email/Password authentication.
- [ ] Teacher, Incharge and Office Staff: secure Staff ID plus private credential flow.
- [ ] Parent: secure Student ID plus private credential flow.
- [ ] Never validate plaintext PINs from public Firestore documents or rely on hidden UI as access control.
- [ ] Design production Firestore collections, document shapes, indexes and migration strategy.
- [ ] Implement and test least-privilege Firestore Security Rules for each role and school.
- [ ] Implement secure correction authorisation and audit trail in the production data layer.
- [ ] Implement shared attendance reads for Principal and linked Parent access with minimal reads/writes.
- [ ] Confirm cross-school data isolation and school-specific deployment configuration.
- [ ] Check Firebase Spark-plan compatibility and any potential billing impact before enabling services.
- [ ] Implement production error handling, backups/export policy and data retention.
- [ ] Test PWA install, offline behaviour and safe reconnect/sync behaviour.
- [ ] Complete security, privacy, accessibility and production regression review before launch.

## Next session — recommended order

1. Open the deployed app and test the latest Reports & Insights screen.
2. Validate the shared student data path before relying on annual promotion and consolidated reports.
3. Continue role workflows, prioritising the unfinished Incharge and Office Staff modules.
4. Complete Parent workflows.
5. Only after demo workflows are stable, plan Firebase Authentication, Firestore schema and Security Rules.

## Important limitations

- Current role login and workspaces are demo previews, not production authentication.
- Local browser demo data can be cleared, is not a central school database and does not sync across devices.
- UI role selection or local Staff ID matching is not a security boundary.
- Attendance reports only summarise submitted demo attendance records.
- Do not describe any demo module as production-ready until authentication, database, rules and end-to-end verification are complete.
