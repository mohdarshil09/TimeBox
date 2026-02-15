# Timebox - Passwordless Auth App

React Native assignment: Email + OTP login with session tracking.

## Setup

```bash
npm install
npx expo start
```

Then press `a` for Android or `i` for iOS simulator.

## Flow

1. **Login** → Enter email → Tap "Send OTP"
2. **OTP** → Enter 6-digit code → Tap "Verify"
3. **Session** → See duration (mm:ss) → Tap "Logout"

---

## Documentation (Assignment)

### 1. OTP Logic and Expiry Handling

- **Generation**: 6-digit random number (100000–999999) via `generateOtp()` in `src/services/otpManager.ts`
- **Storage**: Stored per email in `otpStore` (in-memory Map)
- **Expiry**: 60 seconds from `generatedAt`. On each validation, we check `Date.now() - generatedAt > 60000`
- **Max attempts**: 3. Each wrong attempt increments `attempts`; after 3, status is `exceeded`
- **Resend**: New OTP invalidates the old one and resets `attempts` to 0

### 2. Data Structures Used and Why

| Structure | Why |
|-----------|-----|
| `OtpRecord` (`code`, `generatedAt`, `attempts`) | Stores OTP plus metadata for expiry and attempt checks |
| `OtpStore` (`{ [email]: OtpRecord }`) | Per-email storage as required; quick lookup by email |
| `SessionInfo` (`email`, `startTime`) | Session screen needs email and start time for timer |

### 3. External SDK: AsyncStorage

- **Chosen**: `@react-native-async-storage/async-storage`
- **Reason**: No setup or API keys; can be used for event logging and persistence
- **Usage**: Logs these events to `@timebox_events`: OTP generated, validation success/failure, logout
- **Docs**: [AsyncStorage docs](https://react-native-async-storage.github.io/async-storage/)

### 4. GPT vs Own Implementation

- **GPT helped with**: Project structure, boilerplate, and some patterns
- **Own understanding**: OTP rules (expiry, attempts, per-email), `useRef` for stable session start time, `useEffect` cleanup for timer, event logging flow

---

## Project Structure

```
src/
├── screens/
│   ├── LoginScreen.tsx
│   ├── OtpScreen.tsx
│   └── SessionScreen.tsx
├── hooks/
│   └── useSessionTimer.ts
├── services/
│   ├── otpManager.ts
│   └── analytics.ts
└── types/
    └── auth.ts
```
