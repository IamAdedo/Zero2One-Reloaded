# ZERO2ONE-RELOADED ACTIVE STATE

## Current Phase
**Phase:** Foundation & Core Setup (Phase 2, step 1)
**Last Updated:** 2026-11-29

## Done this session
- [x] Quiz registry `src/lib/quiz/` (registry/scoring/schemas/index, 11 smoke assertions green, tsc clean)
- [x] Server execution fallback `src/server/execution.ts` (19 smoke assertions green, tsc clean)
- [x] TanStack app shell (client/router/start/server, root layout, landing, `vite build` + tsc clean)
- [x] Workspace store `src/store/useWorkspaceStore.ts` (LESSON→DRILL, seed-if-absent code, XP floor, 10 smoke assertions green)
- [x] DrillInterface port `src/components/workspace/DrillInterface.tsx` (Monaco + v4 resizable panes, store/quiz/XP wired, 7 SSR render checks green)
- [x] Workspace route `/workspace/$drillId` (seed registry, `runDrill` server fn → Judge0 fallback, full SSR, 404 page)
- [x] Lesson route `/lessons/$lessonId` + `LessonView` (Phase 1 → drill CTA → review-lesson loop, SSR verified)
- [x] Supabase client + `AuthProvider` (null-safe offline mode, `VITE_` browser vars, SSR-safe static env access, 6 smoke checks green)
- [x] Login route + header `AuthButton` (offline notice when unconfigured, SSR-safe loading placeholder)
- [x] Gamification slice: `StreakCounter` (compact/card) + `useLocalStreak` offline hook, wired to drill passes (11 smoke checks green)
- [x] Catalog index: `/tracks` + `/courses` from seed relations, header nav, landing CTAs
- [x] Track detail `/tracks/$slug` (module/lesson/drill curriculum tree, 404 page)
- [x] Course detail `/courses/$slug` (mirror curriculum tree, 404 page)
- [x] Leaderboard `/leaderboard` (dense ranking engine, seed board + local XP row, XP/drills toggle)
- [x] Remote progress sync (`syncPassToRemote`, UUID-guarded, explicit skip reasons, wired to drill passes; 9 smoke checks green)
- [x] Placement diagnostics (`/placement/$trackSlug`: 3-question test-out reusing quiz scoring, XP award, persisted record; 4 smoke checks green)
- [x] Dashboard `/dashboard` (streak card, placements, top learners, drill list; header link)
- [x] AI coach (`CoachChat` floating widget + `askCoach` server fn: Gemini REST with local-expert fallback; 11 smoke checks green)
- [x] Global search (`SearchPalette` Cmd+K cmdk dialog, seed index with prefix ranking; 7 smoke checks green)
- [x] Keyboard shortcuts (`KeyboardShortcutsModal`: `?` panel + Alt+D/T/L/H navigation, typing-target guards; 4 smoke checks green)
- [x] Activity heatmap (`ActivityHeatmap` SVG grid 3m/6m/1y + `useActivity` timestamp log on drill pass; 12 smoke checks green)
- [x] Pass feedback modal (`PassFeedbackModal` XP/tests/tries breakdown, auto-opens 400ms after green suite; 5 smoke checks green)
- [x] Curriculum expansion: TypeScript track + Python Collections module (7 drills, 4 lessons, 3 courses, 6 placement questions; seed-integrity smoke green)
- [x] Certificates on module completion (`passDrill`/`markModuleComplete` store tracking with localStorage persistence, `isModuleComplete` check, `/certificates` index + `/certificates/$moduleId` detail, Certificate component, header nav link)
- [x] Profile page (`/profile`: XP/streak/drills/modules stats, `ActivityHeatmap` from `useActivity`, placement history from `usePlacement`, earned certificates list; header nav link)
- [x] UUID module ids for seed curriculum (`src/lib/content/content-id.ts`: deterministic UUID v5 from slugs; `syncPassToRemote` writes UUID module ids, dropping the `seed-module-id` skip reason; remote progress sync unblocked once Supabase env is set)
- [x] Leaderboard enhancements / milestone badges (`lib/gamification/badges.ts`: 10-badge registry with pure unlock rules + localStorage persistence; `BadgeShelf` component; badges section on `/profile` with new-unlocked highlight; leaderboard "Your position" summary)
- [x] Markdown renderer for lesson content (`lib/content/markdown.tsx`: dependency-free heading/code/list/link/bold/italic parser + `MarkdownRenderer` component; wired into `LessonView` replacing raw text; SSR-safe, no dangerouslySetInnerHTML)
- [x] Relocated `zero2one` → `Zero2One-Legacy` (read-only, remote `IamAdedo/zero2one` intact)
- [x] Created `./Zero2One`, `git init`, `origin → IamAdedo/Zero2One-Reloaded.git` (repo must exist on GitHub before push)
- [x] Phase 1 audit: legacy routes/schemas/state/workspace/gamification mapped; 7 reference repos inventoried (see ARCHITECTURE.md matrix)
- [x] Foundation: package.json (Zero2One namespace), tsconfig (strict), vite.config (COOP/COEP), .env.example, .gitignore/.gitattributes
- [x] Ported pure modules: `lib/domain/types.ts`, `lib/gamification/rules.ts`, `lib/content/schemas.ts`, `lib/rbac.ts`
- [x] Base DDL `supabase/schema.sql` + `public/logo.svg` carried over as migration start

## Next (incremental: Auth → DB → UI Core → Learning Engines → Gamification)
1. Live grading with `JUDGE0_URL` configured (drill runs currently fail safe without it)
2. Auth/progress sync with `VITE_SUPABASE_*` configured (module ids are now UUIDs)

## Gotchas
- `vite dev` regenerates `routeTree.gen.ts` WITHOUT the `@tanstack/react-start` Register block → permanent fix: augmentation lives in tracked `src/start-register.ts`, independent of the generated file. `npm run build` still required after adding routes (regenerates tree).
- Monaco must load via `lazy()` — static import breaks SSR module interop (client-render fallback, hydration risk).
- One lesson can own several drills (e.g. `lesson-ts-arrays` → `ts-sum-evens`, `ts-fizzbuzz`); track pages link the first match.

## Constraints active
- Never mutate `./Zero2One-Legacy` or `./reference/*`
- Strict TS, no `any`; Tailwind tokens; COOP/COEP kept
- Host git user only, no --author flags
