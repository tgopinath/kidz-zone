# KidZone architecture

KidZone brings six children's apps, plus six worlds of its own, into one Vite + React 19 + TypeScript app: Word Wonders, Word Garden,
Puzzle Quest, Brain Gym, Map Explorer and Money Master. Each became a
**world**: its code was copied in (the source folders were not changed), mounted under one router, and given
the same type, palette, frame and settings. A thin shared layer owns the child profile, settings, progress
summary, Today's mix and the grown-ups area.

## System

```mermaid
flowchart LR
  subgraph Phone apps
    A[Android shell<br/>Capacitor, com.gopinath.kidzzone<br/>native text-to-speech] --> L
    I[iPhone shell<br/>SwiftUI WKWebView, KidzZone-iOS] --> L
  end
  B[Browser] --> L[kidz-zone-mu.vercel.app<br/>static Vite build]
  L --> K[Kolam kits from GitHub Pages<br/>kolam-m3.js / kolam-ios.js]
  L --> S[(localStorage<br/>on the device)]
  L -. optional grown-up sign-in .-> FS[(Firestore copy<br/>gopinath-apps)]
```

- No server of its own. Everything is saved on the device; a grown-up can optionally sign in to keep a copy.
- Pets (Virtual Pet Universe) and Shop (My Supermarket) were worlds until 2026-11-30 and were removed; those apps
  stay standalone. Older saves that still hold them load fine: `sanitize()` in `src/shared/store.ts` drops unknown
  worlds, log entries and the old play-money jar, and `/pets` and `/shop` links fall through to Home.
- In the Android app the Kolam M3 kit draws a Material 3 top app bar and navigation bar; in the iPhone app the
  Kolam iOS kit draws an Apple HIG navigation bar and tab bar. In a browser neither switches on
  (`?app=android`, `?app=ios`, `?app=web` preview them). See `src/shared/native.ts`.

## Worlds and routing

```mermaid
flowchart TD
  R[HashRouter in src/App.tsx] --> H[/ Home: Today's mix + all worlds/]
  R --> LRN[/learn/] & PLY[/play/] & EXP[/explore/] & PRG[/progress/]
  R --> SET[/settings/] & PAR[/parent/* grown-ups, behind a sum/]
  LRN --> W1[/words/* Word Wonders<br/>nested Routes/]
  LRN --> W2[/garden Word Garden<br/>vanilla JS mounted in a route/]
  PLY --> W4[/puzzles/* Puzzle Quest<br/>state routes moved to the URL/]
  PLY --> W5[/brain/* Brain Gym<br/>its own hash router, prefixed/]
  EXP --> W7[/maps/* Map Explorer<br/>Next.js pages on next/link + next/navigation shims/]
  EXP --> W3[/money Money Master/]
```

| World | Source | How it was brought in |
|---|---|---|
| Words | `vocab-builder` (Word Wonders) | Routes nested under `/words`; absolute links prefixed; NavBar replaced by the world bar; its Parent screen is reused in the grown-ups area. |
| Word Garden | `word-garden` | The original `app.js` wrapped in `mountGarden(root, liveRegion, opts)`; its CSS scoped under `.w-garden` by `tools/scope-css.mjs`. Name, sound and voice come from the shared layer. |
| Money | `money-master` | Header replaced by the world bar; challenges report stars to the shared progress. |
| Puzzles | `puzzle-quest` | Screen state (home / play / parent) moved into the URL; its global CSS scoped under `.w-puzzles`; its PIN gate replaced by the shared grown-up check. |
| Brain Gym | `brain-gym` | Its tiny hash router now parses `#/brain/…`; its utilities renamed (`bcard`, `bbtn`…) so they never clash with Puzzle Quest's `.card` / `.btn`. |
| Maps | `india-map-explorer` | Next.js app-router pages mounted as routes; `@/…`, `next/link` and `next/navigation` resolve to small shims (`src/worlds/maps/next-shim`) that add the `/maps` prefix. Boundary data in `public/maps/data`. |

Every world is lazy-loaded (`React.lazy`), so Home ships about 100 kB of JavaScript and each world's code loads
only when it opens. Groups: Learn (Words, Word Garden), Play (Puzzles, Brain Gym), Explore (Maps, Money): two
worlds each, so Home shows three columns of two on wide screens and two-across rows on phones.

## The newer worlds (December 2026)

Six worlds were written for KidZone itself on the same patterns: a lazy route, the shared `WorldFrame`, the play
kit, `record()` into the shared progress, and a small save per world (`src/worlds/kit/storage.ts`, keys
`kz-phonics:v1`, `kz-maths:v1`, `kz-stories:v1`, `kz-studio:v1`, `kz-culture:v1`, `kz-feelings:v1`,
`kz-brainweek:v1`, all in `SYNC_KEYS` so a family account keeps them and switching player stashes them).

| World | Code | Notes |
|---|---|---|
| Phonics | `src/worlds/phonics` | Letter sounds spelled for a speech voice; quizzes on `kit/QuizGame.tsx`; tracing on `kit/Tracer.tsx` (covers ≥ 50% of the pale letter → 1–3 stars). |
| Maths | `src/worlds/maths` | `levels.ts` generates eight questions per stop (seeded, unit-tested); a stop opens after a star on the one before (or by age band). |
| Stories | `src/worlds/stories` | Pages are a backdrop plus pictures (`Scene.tsx`); read-along highlight from `speechSynthesis` word boundaries, or an estimate where the voice sends none (native TTS). Videos tab plays `public/videos/*.mp4`, rendered by `tools/render-videos.mjs` from `tools/videos/clips.js` (which also writes `videos.generated.ts`); the service worker leaves `/videos/` to the network. |
| Studio | `src/worlds/studio` | Canvas drawing saved as small JPEGs under `kz-drawings:<child id>` (on the device only, not in the account copy); Web Audio xylophone and drums. |
| Festivals | `src/worlds/culture` | Festival and national-symbol cards with one fact each; quizzes on `QuizGame`. |
| Feel Good | `src/worlds/feelings` | Mood per day, habits per day, movement breaks; each kind reports once a day. |

Brain Gym gained a weekly brain challenge (`src/worlds/brain/lib/weekly.ts`, `screens/WeeklyChallenge.tsx`): five
games per week and age band at a fixed level; the brain score is the sum of the best scores this week. It is a game
event, not an intelligence test, and says so.

`src/shared/i18n.ts` holds the shell's strings in English, Tamil and Hindi (`useT()`); `say()` picks a Tamil or
Hindi voice from the text's script. Home shows four worlds per group (three columns of four on wide screens).

## Shared profile and progress

```mermaid
flowchart LR
  subgraph World saves, original keys
    a[wordwonders:v1] --- b[word-garden-v2] --- c[money-master:*] --- d[puzzle-quest/v1]
    e[braingym:v1] --- g[imx-progress-v1]
  end
  W[World code] -- record(world, id, stars, xp, level) --> S[(kidzzone:v1<br/>src/shared/store.ts)]
  W -- reads name, age, sound, voice --> S
  S --> HM[Home: totals, streak, level]
  S --> MX[Today's mix<br/>src/shared/dailyMix.ts]
  S --> PA[Grown-ups: 14-day chart, per-world table, reset]
  PA --> WD[Each world's own dashboard<br/>Word Wonders, Puzzle Quest, Brain Gym, Map Explorer]
```

- **Profile:** name, age band (4–6, 7–9, 10–12) and an initials badge colour. Each world's own profile is
  mirrored from it (Brain Gym and Puzzle Quest age groups, Word Wonders difficulty).
- **Progress:** `record()` adds an activity to a capped log and to the world's summary (stars 0–3, XP, plays,
  the world's own level label). Totals, the player level, the streak and the parent chart are pure functions of it.
- **Today's mix:** four activities from four different worlds that suit the age band, seeded by the date and the
  child's name and stored once per day. An item is done when the world records a matching activity today.
- **Settings:** sound, reading voice speed, text size and reduced motion, read by every world.
- **First run:** `src/shared/legacy.ts` summarises any saves the original apps left on the same origin (they
  lived on their own domains, so on kidz-zone's domain this normally finds nothing). It runs once per device.

## Big, touch-first play (shared play kit, `src/play`)

Since November 2026 every world sits on one play kit, so all games look and behave alike for young children:

```mermaid
flowchart LR
  E[Emoji in any world's code] -->|artify.ts, MutationObserver| P[3D picture<br/>public/art3d, Fluent Emoji 3D, MIT]
  G[Game: right answer] --> F[useRoundFlow / useAutoAdvance<br/>roundFlow.ts]
  F -->|lock input, cheer, sound| C[RoundCheer + confetti stars]
  C -->|~1.5–1.8 s, no Next button| N[next round]
  N -->|last round| D[GameComplete: trophy, stars, Replay, Home]
  W[Wrong answer] -->|gentle| T[Try again! — same round]
```

- **Pictures:** `tools/art3d.mjs` scans the source for every emoji (and Map Explorer's run-time flags) and copies
  only those Fluent Emoji 3D pictures (256 px WebP, from `@lobehub/fluent-emoji-3d`) into `public/art3d`
  (924 pictures, about 5 MB, loaded lazily and cached by the service worker). `src/play/artify.ts` swaps emoji
  text for the pictures across the whole app, Word Garden's vanilla JS included, without touching React's own text
  nodes; a square card holding only a picture gets `kz-fill` so the picture fills ~75% of it. `<Art3D>` draws one
  directly. Emoji without a picture (5 rare flags) stay emoji. Letters and numbers are big colourful type.
- **Sizes:** `play.css` scales the root font with the screen (`clamp(17px, 12.5px + 0.95vmin, 24px)`), widens the
  content column to ~90% of the window, and gives every control in `#main` a 64 × 64 px minimum (88–96 px for
  main game buttons). Boards with many cells opt out with `data-board`.
- **Rounds:** `useRoundFlow` (React) / `createRoundFlow` (plain TS, used by Word Garden) — success locks input,
  cheers, then loads the next round by itself; a miss says "Try again!" and keeps the round; the last round shows
  `GameComplete` with Replay. Worlds that already know when a round ends use `useAutoAdvance`.
  Unit tests: `src/play/roundFlow.test.ts`, `src/play/art.test.ts`.
- **Feedback:** `feedback.ts` — synthesised sounds (Settings → Sound), a short vibration on Android, confetti
  stars; all still with Reduce motion.
- **Testing:** `tools/playall.mjs` plays every game start to finish at 375×667, 414×896, 768×1024, 1024×768,
  1440×900 and 1920×1080 in headless Chrome (test mode `?kztest=1` marks the right answers, see
  `src/play/testMode.ts`) and checks scrolling, 64 px targets, covered controls, automatic rounds, the end screen
  and console errors.

## Players and the optional family account (`src/shared/family.ts`, `src/shared/cloud.ts`)

```mermaid
flowchart LR
  ST[Start screen] -->|Play on this device, default| P[(This device's players<br/>kidzzone:family)]
  ST -->|Create a family account / Sign in<br/>after the sum gate| FB[Firebase Auth, gopinath-apps<br/>email + password, Google on the web]
  PA[Grown-ups → Account] --> FB
  FB --> FS[(Firestore users/uid/apps/kidzzone<br/>children: id → profile + progress keys)]
  P <-->|planFamilySync + cloudMerge: match by id or name,<br/>keep the higher progress| FS
```

- Several children per device: only the playing child's saves are live in localStorage; the others wait in a stash
  under `kidzzone:family`. Switching (Progress → Switch player, `/players`) stashes, loads and reloads.
- "Play on this device" stays the default: no account, no email. A family account is for grown-ups (parents and
  teachers): create, sign in, forgot password (Firebase reset email). After signing up the grown-up adds one or more
  children (first name or nickname, age band, badge colour). Children never type an email.
- Only names, ages and progress are saved. On sign-in each child on this device is matched to the account's child
  with the same id or name and merged (per world the side with more XP wins, logs joined); later changes save after
  1.5 s. Accounts from before family accounts (one child in `data`) are read as one child. Sign-out keeps everything.
- Grown-ups → Account: save now, sign out, change password (email accounts), delete the account (deletes the
  Firestore document, then the sign-in; this device keeps its progress). Firebase asks for the password again first.
- Google blocks sign-in inside app web views, so the phone apps offer email and password only (Firebase's
  JavaScript auth works there over HTTPS); Google comes back when the shells get native sign-in.
- Errors are plain words: an address not in Firebase → Authentication → Authorized domains gets "Sign-in isn't set
  up for this address yet"; email in use, weak password, wrong password and offline each have their own message.
  Playing never waits for the account.
- `firestore.rules` (kolam-design-system/auth): each user reads and writes only `users/{uid}/**`.

## Build and deploy

```mermaid
flowchart LR
  G[git push main<br/>tgopinath/kidz-zone] --> V[Vercel project kidz-zone<br/>npm run build -> dist]
  V --> LIVE[kidz-zone-mu.vercel.app]
  LIVE --> APK[Android shell<br/>android-wrappers/build-remote.sh<br/>kidz-zone.apk on release v1.0.0]
  LIVE --> IOS[iPhone shell<br/>KidzZone-iOS, Simulator screenshots]
  LIVE --> P[Portfolio card<br/>gopinath-portfolio + PetProjects]
```

- `npm test` runs the play kit tests (round flow, picture map), the cloud merge tests, the shared-layer tests (profile, progress, Today's mix, first-run import) and the source apps'
  own engine tests (Puzzle Quest adaptive engine and store, Money Master currency and challenges).
- `npm run build` type-checks and builds. `node tools/check.mjs` opens every world headless in web, Android and
  iPhone modes and fails on console errors. `node tools/playall.mjs` plays every game at six sizes.
  `node tools/shots.mjs` captures the portfolio screenshots.
