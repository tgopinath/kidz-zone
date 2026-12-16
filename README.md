# KidZone

One app for children aged 4 to 12, with twelve worlds and one profile, one set of stars and one grown-ups area, guided
by Kili, KidZone's own parrot.

Live: https://kidz-zone-mu.vercel.app

| Group | World | From | What the child does |
|---|---|---|---|
| Learn | Words | Word Wonders | 314 words in 25 categories that move and speak; Find the Object lessons with spaced revision |
| Learn | Word Garden | Word Garden | 40 levels of cards: match the picture, find the missing letter, spell with tiles, then sentences, opposites and rhymes |
| Learn | Phonics | KidZone | Letter sounds A–Z read aloud, a sounds game, blending CVC words (c-a-t), tracing letters with a finger (ABC, abc and Tamil), and Tamil vowels (உயிர் எழுத்துகள்) with a find-the-letter game |
| Learn | Maths | KidZone | A path of 15 stops with stars: counting, adding and taking away within 5, 10 and 20, doubles, then times tables 2–10 |
| Play | Puzzles | Puzzle Quest | Eight adaptive puzzle types (jigsaw, shapes, numbers, stories, memory, logic, patterns, mazes) |
| Play | Brain Gym | Brain Gym | 37 mini-games in eight zones, ten levels each, daily challenges, and a weekly brain challenge (five games, one brain score, new every Monday) |
| Play | Stories | KidZone | 8 original picture stories (Tamil folk-style and Panchatantra retellings among them) and 9 rhymes, read aloud with each word lighting up, plus 5 short original cartoons (counting, colours, shapes, a sing-along and a fable) |
| Play | Studio | KidZone | A drawing canvas with colours, stamps and undo, saved to the child's profile; a xylophone with follow-the-lights songs and a drum pad (Web Audio) |
| Explore | Maps | Map Explorer | India's 28 states, 8 Union Territories and every district on official boundaries, plus a 3D globe; EN/Tamil read-aloud |
| Explore | Money | Money Master | Real RBI specimen notes and coins at true relative size; make amounts, endless challenges |
| Explore | Festivals | KidZone | 15 Indian festivals (Pongal, Diwali, Eid, Christmas, Onam, Holi, Baisakhi, Bihu and more) and 8 national symbols, one fact each, with two quizzes |
| Explore | Feel Good | KidZone | A daily feelings check-in with Kili (and a breathing bubble), a week's habit chart (teeth, water, fruit, play, sleep) and movement breaks (jump 10 times…) |

Shared across every world:

- **One profile:** name, age band (4–6, 7–9, 10–12) and an initials badge, mirrored into each world.
- **One progress summary:** stars, XP, plays and each world's level; player level and day streak on Home.
- **Today's mix:** four short activities from four worlds that suit the age band, the same all day.
- **One Settings screen:** language, sound, reading voice speed, text size and reduced motion.
- **Three languages:** English, தமிழ் (Tamil) and हिन्दी (Hindi) for Home, Learn / Play / Explore, Progress,
  Settings and the tab bars (`src/shared/i18n.ts`). Each world's own lessons keep their language. Tamil and Hindi
  text is read in a Tamil or Hindi voice when the device has one.
- **Kili the parrot:** an original SVG character (`src/shell/Kili.tsx`) who greets the child on Home, gives a tip in
  every world's bar (tap to hear it), introduces the new worlds' activities and cheers on every game's end screen.
- **Kid-safe links:** the only links out of the app (Wikipedia and photo credits in Maps) open behind the grown-up sum.
- **Grown-ups area** (behind a multiplication question): a 14-day chart across worlds, a per-world table, each
  world's own dashboard (Word Wonders, Puzzle Quest, Brain Gym, Map Explorer) and reset.
- **Players and an optional family account:** several children can play on one device, each with their own
  stars and settings. "Play on this device" needs no account; a grown-up can create a family account (email and
  password, or Google on the web) to keep every child's progress on all devices. Only names, ages and progress are
  saved (Firebase); children never type an email.

Look: big, colourful and touch-first for young children: 3D pictures (Fluent Emoji 3D) for every object, 64 px
minimum touch targets, content that fills the screen on phones, tablets and desktops, and rounds that move on by
themselves after a cheer (no Next buttons), ending in a celebration with Replay. Lato type; each world keeps one
accent colour. Inside the Android app the
Kolam M3 kit gives Material 3 bars, inside the iPhone app the Kolam iOS kit gives Apple HIG bars. Preview in a
browser with `?app=android`, `?app=ios`, and `?app=web` to go back.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # shared layer + the source apps' engine tests
npm run build    # type-check + production build into dist/
node tools/check.mjs http://localhost:5173   # every world and the new worlds' screens in web, Android and iPhone modes, fails on console errors
node tools/playall.mjs http://localhost:4173  # plays every game start to finish at six screen sizes (after npm run build && npx vite preview)
node tools/art3d.mjs <fluent-emoji-3d/assets> # rebuild public/art3d after adding emoji
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for how the six apps were brought together and how the six newer worlds are built.

## Sources and licences

- 3D pictures: Fluent Emoji © Microsoft, MIT licence (https://github.com/microsoft/fluentui-emoji), 256 px WebP from
  `@lobehub/fluent-emoji-3d` (MIT), in `public/art3d`, `public/shell/art` and `public/garden/img`.
- Money: Reserve Bank of India specimen notes and coins from Wikimedia Commons (GODL-India, CC0); see
  `public/money/currency/CREDITS.md`.
- Maps: India boundaries from the Government of India Local Government Directory (December 2023) via datameet and
  ramSeraph/indian_admin_boundaries (CC0); world map from Natural Earth, India point-of-view edition (public domain);
  country data from mledoze/countries (ODbL); photos from Wikimedia Commons, credited under each photo.
- Speech uses the device's own voices (Web Speech API; native text-to-speech inside the phone apps).
- The 5 cartoons in Stories > Videos are KidZone's own: drawn on a canvas from the app's Fluent Emoji 3D pictures,
  captions written for KidZone and synth music, recorded to MP4 by `node tools/render-videos.mjs` (system Chrome,
  headless; clips are defined in `tools/videos/clips.js`). Twinkle, Twinkle uses public-domain words and tune.
- Stories, Kili and the story pictures' pot and kolam drawings were made for KidZone. Folk tales (the thirsty crow,
  the monkey and the crocodile) are retold in new words. Rhymes are traditional and in the public domain (English
  nursery rhymes, the Tamil folk rhyme "Nila Nila Odi Vaa") or were written for KidZone. Instrument sounds are
  synthesised; the songs are public-domain tunes.

Progress stays on the device (localStorage) unless a grown-up signs in to keep a copy in their own account. No ads,
no tracking. Drawings stay on the device, one gallery per child. The Pets (Virtual Pet Universe) and Shop (My Supermarket) worlds were removed on 2026-11-30; those
apps stay standalone, and older saves that mention them still load.

Designed and built by Gopinath Thandapani with AI-assisted coding.
