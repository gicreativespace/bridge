# Core

Reserved for app-wide infrastructure:
- authentication state and session handling
- navigation and protected route boundaries
- role and permission policy
- shared role layouts

Do not use localStorage role selection as authorization. Keep this layer independent of role-specific business features.
