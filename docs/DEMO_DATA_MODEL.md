# BRIDGE Demo School Data Model

The role workspaces use one browser-local data envelope while the demo workflows are being completed.

## Shared storage

- Envelope key: `bridge-demo-school-data-v1`
- Version: `1`
- Collections:
  - `staff`: Principal-created Teacher, Incharge and Office Staff profiles, including stable role-specific Staff IDs and assignments.
  - `students`: Incharge-managed student records imported from Excel or edited in the demo.
  - `inchargeClasses`: class and section setup maintained in the Incharge workspace.
  - `principalClasses`: class and subject setup maintained in the Principal workspace.
- `updatedAt`: timestamp of the latest collection write.

## Compatibility and migration

The shared store reads the existing legacy Local Storage keys when the envelope has not yet been created. On a collection write, it updates the envelope and mirrors that collection back to its legacy key. This preserves compatibility with existing demo screens and avoids discarding records already stored in the browser.

## Important boundaries

This is a demo-only browser store. It is not a school database, does not sync between devices or browsers, and does not enforce identity or permissions. Do not enter real student or staff personal information. Authentication, verified Staff ID relationships, and server-enforced role access remain future work.
