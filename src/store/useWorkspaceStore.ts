import { create } from "zustand";
import type { Drill, Lesson } from "@/lib/domain/types";
import { drillsForModule, getDrill } from "@/data/seed";

const STORAGE_KEY = "zero2one.workspace.v1";

interface Persisted {
  passedDrills: string[];
  completedModules: Record<string, string>; // moduleId -> issuedAt (ISO)
}

function loadPersisted(): Persisted {
  if (typeof window === "undefined") return { passedDrills: [], completedModules: {} };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { passedDrills: [], completedModules: {} };
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object") {
      const p = parsed as Persisted;
      return {
        passedDrills: Array.isArray(p.passedDrills) ? p.passedDrills : [],
        completedModules:
          p.completedModules && typeof p.completedModules === "object"
            ? p.completedModules
            : {},
      };
    }
  } catch {
    // Storage blocked — state stays in memory.
  }
  return { passedDrills: [], completedModules: {} };
}

function persist(
  passedDrills: ReadonlySet<string>,
  completedModules: Readonly<Record<string, string>>,
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        passedDrills: Array.from(passedDrills),
        completedModules,
      }),
    );
  } catch {
    // Ignore storage failures.
  }
}

export type WorkspaceState = {
  lesson: Lesson | null;
  drill: Drill | null;
  phase: "LESSON" | "DRILL";
  /** True once the learner has opened the drill — unlocks phase switching. */
  lessonSeen: boolean;
  codeById: Readonly<Record<string, string>>;
  xp: number;
  /** Drill ids the learner has passed (all assertions green). */
  passedDrills: ReadonlySet<string>;
  /** Module ids -> issued-at timestamp for which a certificate has been earned. */
  completedModules: Readonly<Record<string, string>>;
  openLesson: (lesson: Lesson, drill: Drill | null) => void;
  startDrill: () => void;
  backToLesson: () => void;
  updateCode: (id: string, code: string) => void;
  addXp: (amount: number) => void;
  /** Record that a drill was passed. */
  passDrill: (drillId: string) => void;
  markModuleComplete: (moduleId: string) => void;
  reset: () => void;
};

const INITIAL: Pick<
  WorkspaceState,
  | "lesson"
  | "drill"
  | "phase"
  | "lessonSeen"
  | "codeById"
  | "xp"
  | "passedDrills"
  | "completedModules"
> = {
  lesson: null,
  drill: null,
  phase: "LESSON",
  lessonSeen: false,
  codeById: {},
  xp: 0,
  passedDrills: new Set(loadPersisted().passedDrills),
  completedModules: loadPersisted().completedModules,
};

function seedCode(
  codeById: Readonly<Record<string, string>>,
  id: string,
  seed: string,
): Record<string, string> {
  if (id in codeById) return { ...codeById };
  return { ...codeById, [id]: seed };
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  ...INITIAL,

  openLesson: (lesson, drill) =>
    set((state) => ({
      lesson,
      drill,
      phase: "LESSON",
      lessonSeen: false,
      codeById: seedCode(state.codeById, lesson.id, lesson.content.demoCode),
    })),

  startDrill: () =>
    set((state) => {
      if (!state.lesson) return state;
      const codeById = state.drill
        ? seedCode(state.codeById, state.drill.id, state.drill.content.starterCode)
        : state.codeById;
      return { phase: "DRILL", lessonSeen: true, codeById };
    }),

  backToLesson: () =>
    set((state) => (state.lesson ? { phase: "LESSON" } : state)),

  updateCode: (id, code) =>
    set((state) => ({ codeById: { ...state.codeById, [id]: code } })),

  addXp: (amount) =>
    set((state) => ({ xp: state.xp + Math.max(0, Math.floor(amount)) })),

  passDrill: (drillId) => {
    const state = get();
    if (state.passedDrills.has(drillId)) return;
    set((state) => {
      const nextPassed = new Set(state.passedDrills);
      nextPassed.add(drillId);
      persist(nextPassed, state.completedModules);
      return { passedDrills: nextPassed };
    });
  },

  markModuleComplete: (moduleId) =>
    set((state) => {
      if (moduleId in state.completedModules) return state;
      const next = { ...state.completedModules, [moduleId]: new Date().toISOString() };
      persist(state.passedDrills, next);
      return { completedModules: next };
    }),

  reset: () => set({ ...INITIAL, codeById: {} }),
}));

/**
 * Resolve the module id that owns a drill.
 */
export function getModuleForDrill(drillId: string): string {
  return getDrill(drillId)?.moduleId ?? "";
}

/**
 * True when every drill belonging to a module has been passed and the module
 * has at least one drill.
 */
export function isModuleComplete(
  moduleId: string,
  passedDrills: ReadonlySet<string>,
): boolean {
  const drills = drillsForModule(moduleId);
  return drills.length > 0 && drills.every((d) => passedDrills.has(d.id));
}

/** Edited code for an id, falling back to the provided seed. */
export function codeFor(
  state: Pick<WorkspaceState, "codeById">,
  id: string,
  fallback: string,
): string {
  return state.codeById[id] ?? fallback;
}
