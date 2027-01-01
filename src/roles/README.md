# Role modules

Each role owns its dashboard screens and role-specific workflows:
- principal/
- incharge/
- teacher/
- office/
- parent/

Role modules may compose shared modules, but should not reach into another role's private UI. Shared data access belongs in services.
