# Security Documentation

Mega MoodQuest is designed with a privacy-first and offline-first approach.

## Data Privacy
All user data, including mood entries and personal notes, is stored exclusively in the user's browser using **IndexedDB**. No data is transmitted to any external server, ensuring complete privacy.

## PIN Protection
The app includes an optional PIN protection layer to prevent unauthorized access on shared devices.

| Feature | Implementation Detail |
| :--- | :--- |
| **Hashing** | PINs are hashed using the **SHA-256** algorithm via the Web Crypto API. |
| **Storage** | Only the hashed version of the PIN is stored in IndexedDB. The plain-text PIN is never saved. |
| **Verification** | When a user enters a PIN, it is hashed and compared against the stored hash. |
| **Lockout** | To prevent brute-force attacks, the app implements a lockout mechanism after 5 failed attempts, disabling entry for 30 seconds. |

## Backup Security
When users export their data to a JSON file, the data is exported in plain text. Users are advised to store these backup files in a secure location, as they contain all mood history and notes.
