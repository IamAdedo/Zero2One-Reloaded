/**
 * Zero2One milestone badges — pure, testable badge registry + unlock rules.
 *
 * Badges are awarded from local, offline state (XP, drills passed, streak,
 * modules completed, placements cleared). A badge unlocks the first time its
 * condition is met and persists in localStorage so it survives reloads.
 * Newly-unlocked badges are surfaced once so the learner gets a moment of
 * recognition.
 */

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide-react icon name
  category: "xp" | "drills" | "streak" | "module" | "placement";
}

export interface BadgeContext {
  xp: number;
  drillsPassed: number;
  modulesCompleted: number;
  streak: number;
  placementsPassed: number;
}

/** Canonical badge catalog. Order = display precedence. */
export const BADGES: Badge[] = [
  {
    id: "first-drill",
    title: "First Steps",
    description: "Pass your very first drill.",
    icon: "Zap",
    category: "drills",
  },
  {
    id: "steady",
    title: "Steady",
    description: "Pass 5 drills.",
    icon: "Flame",
    category: "drills",
  },
  {
    id: "dedicated",
    title: "Dedicated",
    description: "Pass 10 drills.",
    icon: "Flame",
    category: "drills",
  },
  {
    id: "master",
    title: "Master",
    description: "Pass 25 drills.",
    icon: "Award",
    category: "drills",
  },
  {
    id: "week-warrior",
    title: "Week Warrior",
    description: "Maintain a 7-day streak.",
    icon: "Clock",
    category: "streak",
  },
  {
    id: "month-warrior",
    title: "Month Warrior",
    description: "Maintain a 30-day streak.",
    icon: "Clock",
    category: "streak",
  },
  {
    id: "module-master",
    title: "Module Master",
    description: "Complete your first module.",
    icon: "BookOpen",
    category: "module",
  },
  {
    id: "course-completer",
    title: "Course Completer",
    description: "Complete 3 modules.",
    icon: "GraduationCap",
    category: "module",
  },
  {
    id: "placement-pro",
    title: "Placement Pro",
    description: "Pass a track placement test-out.",
    icon: "Target",
    category: "placement",
  },
  {
    id: "xp-collector",
    title: "XP Collector",
    description: "Earn 500 XP.",
    icon: "Coins",
    category: "xp",
  },
];

const STORAGE_KEY = "zero2one.badges.v1";

interface BadgeStore {
  earned: Record<string, string>; // badgeId -> unlockedAt (ISO)
}

function loadStore(): BadgeStore {
  if (typeof window === "undefined") return { earned: {} };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { earned: {} };
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object") {
      const p = parsed as BadgeStore;
      return {
        earned: p.earned && typeof p.earned === "object" ? p.earned : {},
      };
    }
  } catch {
    // Storage blocked — badges stay in memory.
  }
  return { earned: {} };
}

function persist(earned: Record<string, string>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ earned }));
  } catch {
    // Ignore storage failures.
  }
}

const initialStore: BadgeStore = loadStore();

/** Evaluate every badge against the current context and return unlocked ids. */
export function evaluateBadges(ctx: BadgeContext): string[] {
  return BADGES.filter((b) => {
    switch (b.id) {
      case "first-drill":
        return ctx.drillsPassed >= 1;
      case "steady":
        return ctx.drillsPassed >= 5;
      case "dedicated":
        return ctx.drillsPassed >= 10;
      case "master":
        return ctx.drillsPassed >= 25;
      case "week-warrior":
        return ctx.streak >= 7;
      case "month-warrior":
        return ctx.streak >= 30;
      case "module-master":
        return ctx.modulesCompleted >= 1;
      case "course-completer":
        return ctx.modulesCompleted >= 3;
      case "placement-pro":
        return ctx.placementsPassed >= 1;
      case "xp-collector":
        return ctx.xp >= 500;
      default:
        return false;
    }
  }).map((b) => b.id);
}

/** Lookup a badge by id. */
export function badgeForId(id: string): Badge | undefined {
  return BADGES.find((b) => b.id === id);
}

/**
 * Result of running the badge evaluation against persisted state.
 * `earned` = all badges ever unlocked; `justUnlocked` = newly unlocked this
 * evaluation (to surface a one-time celebration).
 */
export interface BadgeEvaluation {
  earned: string[];
  justUnlocked: string[];
}

/**
 * Run badge evaluation, persist any new unlocks, and return earned + newly
 * unlocked badge ids. Safe to call on every render — it is idempotent and
 * only writes when a new badge is earned.
 */
export function runBadgeEvaluation(ctx: BadgeContext): BadgeEvaluation {
  const store = { ...initialStore };
  const unlocked = evaluateBadges(ctx);
  const justUnlocked: string[] = [];
  let dirty = false;
  for (const badgeId of unlocked) {
    if (!(badgeId in store.earned)) {
      store.earned[badgeId] = new Date().toISOString();
      justUnlocked.push(badgeId);
      dirty = true;
    }
  }
  if (dirty) persist(store.earned);
  return {
    earned: Object.keys(store.earned),
    justUnlocked,
  };
}

export type BadgeId = string;
