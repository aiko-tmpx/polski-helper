# Task Backlog: Polski Helper

Refactoring Status: **Completed**  
Target Design Language: **Developer-grade (shadcn/ui, Linear, Raycast, Vercel)**  
Color Palette: **Neutral Zinc / Slate + Carmine (Rose) Accent**  
Theme Support: **Dark & Light**

---

## Completed Tasks: Core UI/UX Refactoring

- [x] **0. Backlog Initialization**
  - Initialized `BACKLOG.md` with project architecture and refactoring criteria.

- [x] **1. Theme System (Light/Dark) & Tailwind Tokens**
  - Configured `class="dark"` on `<html>`.
  - Utility `src/utils/theme.ts` with `localStorage` persistence (`polski_helper_theme`, default: dark).
  - Pre-render script in `index.html` to prevent flash of unstyled theme (FOUC).
  - Clean palette: Zinc/Slate, carmine brand accent (`rose-600` / `rose-500`), subtle mnemonic shades for grammatical genders (indigo, rose, amber).

- [x] **2. Complete Removal of Stats, Gamification & Sound Effects**
  - Dropped all streak counters, fires, daily streaks, win series, and trophy badges.
  - Removed answer counters, percentage precision displays, and stats resets.
  - Removed Web Audio synthesizer sound effects, volume button, and confetti (`canvas-confetti`).
  - Removed `src/utils/storage.ts` and `src/utils/confetti.ts`.
  - Kept natural Polish pronunciation via `SpeechSynthesis` in `src/utils/audio.ts` (triggered strictly on explicit user click).

- [x] **3. Minimalist Header & Branding**
  - Created `src/components/Header.tsx`.
  - Clean title "Polski Helper" (`font-semibold`, 15–16px) on the left (clickable to return to main menu).
  - Minimalist theme toggle (Lucide `Sun` / `Moon`, stroke 1.75px) on the right.
  - Removed secondary flag badges and decorative tags.

- [x] **4. Main Menu Hub Refactoring**
  - Strict h1 heading ("Grammar") with concise subtitle.
  - Module cards in shadcn/ui style without visual noise.
  - Compact `[ Rule ]` button with `BookOpen` icon in card headers.
  - Mode selections formatted as flat list rows:
    - Row title (`font-medium`).
    - Single-line muted practical example (`text-xs font-mono text-zinc-500`, e.g. `okno → okna`).
    - Minimalist `ChevronRight` arrow on the right.
  - Complete removal of rule spoilers and ending chips from menu buttons.
  - Zero emojis across all views.

- [x] **5. Interactive Practice Screens Refactoring**
  - Tested word: clean typography, `font-semibold` (weight 600), natural kerning.
  - Answer options in neutral shadcn style (`bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800`).
  - Hotkeys 1, 2, 3... as Linear-style `<kbd>` badges in top-right corner of each button.
  - Subtle answer feedback: accent border (`border-emerald-500/60` / `border-rose-500/60`) and 10% background tint (`bg-emerald-500/10` / `bg-rose-500/10`), no solid neon fills.
  - Rule explanations in a callout block with `border-l-2` without emojis.
  - Card body non-clickable (navigation strictly via "Next" button or Enter/Space).

- [x] **6. Fullscreen Grammar Reference Refactoring**
  - Removed pill-badges around individual words in examples (clean table grid of Polish words and translations).
  - Warning/caution blocks: callout with `border-l-2 border-amber-500/80`.
  - Short / Detailed mode segmented control in shadcn tabs style.
  - Decision flow checklist for instant lookup without nested boxes.

- [x] **7. Final Verification, Build & Linter**
  - Production build verification (`npm run build`).
  - Linter check (`npm run lint` via `oxlint`) — 0 errors, 0 warnings.
  - Zero emoji verification across the repository.

---

## Active Epic: Vocabulary & Spaced Repetition (SRS)

Status: **In Implementation (Phase 8 completed, moving to Phase 9)**  
Backend: **Supabase (PostgreSQL 17 + Auth + Row Level Security)**  
Learning Methodology: **Spaced Repetition System (SRS, Anki / SM-2 algorithm)**  
Design System: **AGENTS.md (Developer-grade, Linear/shadcn, zero emojis, zero gamification)**

### Tasks:

- [x] **8. Supabase Database & Security Schema (Data Layer)**
  - Created `user_words` table: `id` (uuid), `user_id` (uuid), `word` (text), `translation` (text), `notes` (text), `interval_days` (int), `repetition_count` (int), `ease_factor` (numeric 2.5), `next_review_at` (timestamptz), `created_at` (timestamptz).
  - Created composite index `idx_user_words_review` on `(user_id, next_review_at)`.
  - Enabled Row Level Security (RLS) with optimized policy `Users can manage only their own words` (`(select auth.uid()) = user_id`) for single-evaluation performance.
  - Supabase security audit passed with 0 vulnerabilities.

- [x] **9. Supabase Client & Dedicated Auth Screen (Auth UI)**
  - Installed `@supabase/supabase-js`.
  - Configured `.env.local`, `.env.example`, and `src/utils/supabase.ts` client.
  - Added `[ Sign In ]` button with `User` icon (and active email indicator with `[ Sign Out ]`) in Header.
  - Built dedicated full-page authentication screen (`src/components/AuthScreen.tsx`) supporting clean Email + Password with mode switcher (`Sign In` / `Sign Up`).
  - Integrated active session listener in `src/App.tsx`.

- [x] **10. App Shell Architecture & Dictionary Management (App Shell & Vocabulary)**
  - Implemented top-level App Shell navigation in Header (`Practice` / `Dictionary`):
    - `Practice`: Active drills hub (daily review queue banner + grammar modules).
    - `Dictionary`: Dedicated library screen with real-time search, word count, single word addition, and delete actions.
  - "Import Words" modal (`BulkImportModal.tsx`):
    - Smart text parsing supporting delimited lines (`word - translation`, `word;translation`, tabs) and JSON.
    - Instant live preview before saving ("Found: X words").
    - Chunked batch insert into Supabase `user_words` table.
  - Completely eliminated box-in-a-box nested borders across main menu cards.

- [x] **11. Spaced Repetition Flashcards Trainer (SRS Flashcards Trainer)**
  - Query words due for today: `next_review_at <= NOW()`.
  - Anki-style flashcard interface:
    - Front: Polish word prominent (36px, `font-semibold`) + TTS audio button.
    - Cue: `<kbd>Space</kbd> flip`.
    - Back: translation + grammar notes.
    - Keyboard rating evaluation (Linear `<kbd>` badges):
      - `<kbd>1</kbd> Again` (reset interval to 0, review today).
      - `<kbd>2</kbd> Hard` (interval 1 day).
      - `<kbd>3</kbd> Good` (interval expands: 1 → 3 → 7 → 16 → 35 days).
      - `<kbd>4</kbd> Easy` (interval expands with bonus factor).
  - Calculate intervals and update next review timestamp in Supabase.

- [x] **12. End-to-End Testing & Verification**
  - Verify complete loop: registration → word addition / import → card review session → verify interval updates in DB.
  - Production build & Oxlint verification (0 errors, 0 warnings).

- [x] **13. Documentation Localization & Standardization (English)**
  - Translated all project guidelines and documentation (`AGENTS.md`, `BACKLOG.md`, `README.md`) into professional English.

- [ ] **14. Design System Enhancement: Mobbin UI Pattern Integration**
  - Connect Mobbin plugin (`antigravity-plugins-partners/plugin/mobbin`) for production mobile/web design patterns (Anki, Quizlet, Duolingo, Linear).
  - Audit and refine interactive flashcard transitions and dictionary layout against top-tier language learning applications.

---

## Active Epic: Grammar Expansion & Polish Cases Engine (Przypadki)

Status: **In Implementation (Task 20 completed, moving to Task 21)**  
Pedagogical Model: **Dual-tier (Tier 1: High-speed morphology micro-drills + Tier 2: Mega Mode context-sentence trainer)**  
Design System: **AGENTS.md (Developer-grade, Linear/shadcn, zero emojis, zero gamification)**

### Tasks:

- [x] **15. Virile Module Expansion: Przymiotniki & Mix Mode (Męskoosobowy: oni)**
  - Database: Add masculine-personal adjectives (`jaki?` → `jacy?`) with phonetic consonant shifts:
    - Group 1 (-k, -g, -r, -c → `-y`): `-ki:-cy` (*polscy, bliscy*), `-gi:-dzy` (*drodzy, ubodzy*), `-ry:-rzy` (*starzy, dobrzy, mądrzy*), `-cy` unchanged (*obcy*).
    - Group 2 (other consonants → `-i` with stem palatalization): `-dy:-dzi` (*młodzi*), `-ty:-ci` (*pracowici*), `-ny:-ni / -ony:-eni` (*inteligentni, zmęczeni*), `-ły:-li` (*mili*), `-my:-mi / -wy:-wi` (*znajomi, życzliwi*), `-szy / -chy:-si` (*młodsi, cisi*).
  - UI in `VirileModule.tsx`:
    - Refactor to 3-tab layout: Nouns (`Rzeczowniki`), Adjectives (`Przymiotniki: jacy?`), Phrases (`Mix Mode: Przymiotnik + Rzeczownik`).
    - Hotkey navigation (`1`, `2`, `3`, `4`) and rule feedback on consonant alternations.
  - Grammar Reference: Update `FullscreenRules.tsx` with masculine-personal adjective declension table.

- [x] **16. Biernik Module (Винительный падеж — Kogo? Co?)**
  - Database: Direct object vocabulary across genders with transitive verbs (*mam, widzę, kupuję, lubię, czytam, piję*) and directional prepositions (*na, przez, o, po*).
  - Rules covered:
    - Feminine: adjective `-ą`, noun `-ę` (*nową książkę, czarną kawę*), consonant stems unchanged (*noc*).
    - Masculine animate: adjective `-ego`, noun `-a` (*dobrego psa, młodego studenta*).
    - Masculine inanimate & Neuter: unchanged (= Mianownik: *nowy telefon, zimne mleko*).
    - Masculine ending in `-a`: inflects like feminine (*kolegę, artystę*).
    - Personal pronouns in Biernik (*mnie, cię/ciebie, go/jego, ją, nas, was, ich/je*).
  - UI: `BiernikModule.tsx` with category tabs and Linear-style `<kbd>` options.
  - Grammar Reference: Updated `FullscreenRules.tsx` with comprehensive summary table and pronoun grid.

- [x] **17. Dopełniacz: «-a czy -u?» Dual Mode Drill + e ruchome (Мужской род)**
  - Database: Comprehensive masculine inanimate nouns with semantic categorization:
    - Ending `-a`: tools/utensils (*nóż, talerz, klucz*), fruits/vegetables/mushrooms (*pomidor, banan, ogórek*), months (*stycznia, maja*), brands (*fiata, samsunga*), dances/sports (*walca, tenisa*), currencies/units (*dolara, metra, litra*), suffixes `-ik / -nik / -ek`.
    - Ending `-u`: mass/liquids/substances (*cukru, ryżu, soku, miodu, makaronu*), abstract ideas (*czasu, strachu, spokoju*), days of the week (*poniedziałku*), transport (*samochodu, pociągu*), buildings/spaces (*domu, hotelu, lasu*), modern loanwords (*internetu, biznesu*), truncated verbs (*długopisu, przepisu*).
  - Fleeting 'e' engine (*e ruchome*): Explicit stem mutation display (*kubek → kubka*, *kawałek → kawałka*, *pies → psa*, *cukier → cukru*).
  - UX:
    - Learning mode: Contextual containers/measures (*plasterek pomidora*, *karton soku*, *kromka chleba*) + semantic category badge hint + full word buttons (`[1] pomidora` vs `[2] pomidoru`).
    - Blitz mode: High-speed binary toggle (`1` vs `2`) for rapid automation.
  - Grammar Reference: Added Dopełniacz -a vs -u classification and e ruchome callout to `FullscreenRules.tsx`.

- [x] **18. Dopełniacz: Full Context Module (Все роды + Предлоги + Местоимения)**
  - Comprehensive coverage of remaining genders:
    - Feminine: hard/hardened stems → `-y` (*kawy, herbaty, ulicy*); soft stems, `-l`, `-k, -g` → `-i` (*babci, kuchni, mąki*); foreign `-ia` → `-ii` (*Hiszpanii*).
    - Neuter: always `-a` (*okna, mleka, jabłka*).
    - Adjectives: masc/neut `-ego / -iego`, fem `-ej / -iej`.
  - Contextual triggers:
    - Absence: *Nie ma...* (*chleba, mleka, kawy, czasu*).
    - Measure & quantity: *kilo cukru, szklanka wody, plasterek sera*.
    - Prepositions: *do, od, dla, bez, z, u, obok, koło, podczas, oprócz*.
    - Verbs of governance: *szukać, bać się, potrzebować, uczyć się*.
    - Personal pronouns in Dopełniacz (*mnie, cię/ciebie, go/jego/niego, jej/niej, nas, was, ich/nich*).
  - UI in `DopelniaczModule.tsx` with 4 dedicated tabs, Linear-style `<kbd>` options, prompt highlight with inline replacement, audio support, and responsive rules integration.
  - Grammar Reference: Added comprehensive all-genders matrix, pronoun grid with preposition mutation, and trigger breakdown to `FullscreenRules.tsx`.

- [x] **19. Transformation Trainer: Negacja (Biernik ➔ Dopełniacz)**
  - Core linguistic bridge: Transforming affirmative sentences into negative constructions.
  - Examples:
    - *Mam nowy samochód* → *Nie mam [ nowego samochodu ]*
    - *Piję czarną kawę* → *Nie piję [ czarnej kawy ]*
    - *Znam tego lekarza* → *Nie znam [ tego lekarza ]*
    - *Jem słodkie ciastko* → *Nie jem [ słodkiego ciastka ]*
  - Instant trigger breakdown on submit (verb negated → accusative shifts to genitive).
  - UI in `NegationModule.tsx` with 5 category filter tabs, Linear-style `<kbd>` options, audio pronunciation, and instant grammar explanation.

- [x] **20. Universal Context-Sentence Trainer (Mega Mode: Zdania w kontekście)**
  - Unified sentence database schema (`CaseSentenceItem`) with sentence templates, `{slot}`, lemma `(nowa, praca)`, target case, trigger explanation, and 4 inflected distractor options.
  - Case Selector bar with toggle chips: `[✓ Biernik] [✓ Dopełniacz] [✓ Narzędnik] [✓ Miejscownik] [✓ Celownik]`.
  - Sentence runner with hotkeys `1–4` and detailed post-answer trigger analysis (identifying the governing verb/preposition and explaining the exact case ending).
  - UI in `MegaModeModule.tsx` with dynamic case filtering, audio pronunciation, inline slot rendering, Linear-style `<kbd>` options, and spacebar progression.

- [x] **21. Dopełniacz liczby mnogiej (Родительный множественного числа: -ów, -i, -y, ø + e ruchome)**
  - Учебная база по правилам из воркшита (с контекстом емкостей, мер и числительных от 5+):
    - **Rodzaj męski**:
      - Окончание `-ów` (твердые основы, `-j, -c`, мужско-личные на `-owie`): *naleśników, orzechów, napojów, owoców, panów, mistrzów, tramwajów*.
      - Окончание `-i` (мягкие основы): *śledzi, łososi, liści, koktajli, gości*.
      - Окончание `-y` (отвердевшие основы `-sz, -cz, -rz, -ż`): *groszy, noży, talerzy, kluczy, koszy, bagaży*.
    - **Rodzaj żeński**:
      - Нулевое окончание `ø`: *malin, przypraw, kobiet, godzin*.
      - Нулевое окончание с беглой гласной `e ruchome` при стечении согласных (*zbitka spółgłosek*): *frytki → frytek, bułki → bułek, sałatki → sałatek, truskawki → truskawek, surówek*.
      - Окончание `-i` (мягкие основы): *wiśni, czereśni, garści, porcji, restauracji*.
      - Окончание `-y` (отвердевшие основы): *nocy, słodyczy, podróży, twarzy, rzeczy*.
    - **Rodzaj nijaki**:
      - Нулевое окончание `ø`: *winogron, ciast, miejsc, drzew*.
      - Нулевое окончание с `e ruchome`: *jabłek, ciastek, krzeseł, jajek, okien*.
      - Окончание `-ów` для латинских заимствований на `-um`: *muzeów, liceów, akwariów, centrów*.
    - **Przymiotniki (jakich?)**:
      - `-ych` (твердые и отвердевшие): *świeżych, dobrych, czarnych, zimnych*.
      - `-ich` (мягкие, `-k, -g`): *polskich, słodkich, drogich, wielkich, tanich*.
  - UX-модуль тренировки:
    - Контекст количества: *dziesięć groszy, pięć muzeów, kilo jabłek, porcja frytek, puszka śledzi, garść orzechów*.
    - Дрилл окончаний с мгновенной подсветкой типа основы (твердая, мягкая, отвердевшая, заимствование на *-um* или беглая *e*).
    - Категории фильтров: *Все*, *Мужской (-ów, -i, -y)*, *Женский (ø, -i, -y)*, *Средний (ø, -ów)*, *Прилагательные (-ych, -ich)*.
  - Справочник: Сводная таблица распределения окончаний множественного числа в `FullscreenRules.tsx`.

- [ ] **22. Case Engine Expansion (Narzędnik, Miejscownik, Celownik)**
  - Modular addition of the remaining cases:
    - Narzędnik (Instrumental: kim? czym? — preposition `z`, professions, tools).
    - Miejscownik (Locative: o kim? o czym? — prepositions `w, na, o, po, przy`, consonant shifts).
    - Celownik (Dative: komu? czemu? — indirect objects, verbs *dziękować, pomagać, mówić*).
  - Seamless auto-enabling of new case chips in the Mega Mode selector without engine changes.
