# Services

All external data access belongs here.

Planned structure:
- firebase/ — Firebase app initialization and SDK setup
- data/ — repository functions for school records

UI components should call service functions rather than importing Firestore directly. Keep Firebase configuration separate for each school deployment. Never commit service account keys or other secrets.
