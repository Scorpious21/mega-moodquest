# IndexedDB Store Schema

Mega MoodQuest uses IndexedDB for local, privacy-first storage.

## Stores

### 1. `entries`
Stores daily mood logs.
- **KeyPath**: `date` (ISO string: YYYY-MM-DD)
- **Fields**:
  - `date`: String (Primary Key)
  - `mood`: Number (1-5)
  - `note`: String (Optional)
  - `timestamp`: Number (Unix timestamp)

### 2. `stats`
Stores user progress and gamification data.
- **KeyPath**: `id`
- **Fields**:
  - `id`: String ("user_stats")
  - `level`: Number
  - `xp`: Number
  - `streak`: Number
  - `lastEntryDate`: String (YYYY-MM-DD)
  - `badges`: Array<String> (Badge IDs)

### 3. `auth`
Stores security configuration.
- **KeyPath**: `id`
- **Fields**:
  - `id`: String ("user_pin")
  - `hash`: String (SHA-256 hash of the PIN)
