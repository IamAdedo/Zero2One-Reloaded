import { createFileRoute, Link } from "@tanstack/react-router";
import { User } from "lucide-react";
import {
  ActivityHeatmap,
} from "@/components/analytics/ActivityHeatmap";
import { useActivity } from "@/hooks/useActivity";
import { useLocalStreak } from "@/hooks/useLocalStreak";
import { usePlacement } from "@/hooks/usePlacement";
import { communityBoard, buildLeaderboard } from "@/lib/leaderboard/ranking";
import { BADGES, badgeForId, runBadgeEvaluation } from "@/lib/gamification/badges";
import { BadgeShelf } from "@/components/gamification/BadgeShelf";
import { getTrack } from "@/data/seed";
import {
  getModuleForDrill,
  isModuleComplete,
  useWorkspaceStore,
} from "@/store/useWorkspaceStore";
import { useAuth } from "@/lib/supabase/auth";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useAuth();
  const xp = useWorkspaceStore((s) => s.xp);
  const passedDrills = useWorkspaceStore((s) => s.passedDrills);
  const completedModules = useWorkspaceStore((s) => s.completedModules);
  const { state: streak } = useLocalStreak();
  const { placements } = usePlacement();
  const { timestamps } = useActivity();

  const drillsPassed = passedDrills.size;
  const modulesCompleted = Object.keys(completedModules).length;
  const placed = Object.values(placements).filter((p) => p.passed);
  const learnerName =
    user?.email ?? user?.user_metadata?.full_name ?? "Learner";

  const completedModuleIds = Object.keys(completedModules);

  const badgeCtx = {
    xp,
    drillsPassed,
    modulesCompleted,
    streak: streak.currentStreak,
    placementsPassed: placed.length,
  };
  const { earned: earnedBadgeIds, justUnlocked } = runBadgeEvaluation(badgeCtx);
  const earnedBadges = earnedBadgeIds.map((id) => badgeForId(id)!);
  const justUnlockedBadges = justUnlocked.map((id) => badgeForId(id)!);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          Profile
        </p>
        <h1 className="text-3xl font-bold tracking-tight">{learnerName}</h1>
        <p className="text-sm text-muted-foreground">
          {user?.email ?? "Offline learner — sign in to sync progress."}
        </p>
      </div>

      {/* Stats row */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          label="XP"
          value={String(xp)}
          hint="earned from drill passes"
        />
        <StatCard
          label="Streak"
          value={String(streak.currentStreak)}
          hint={`${streak.maxStreak}-day best`}
        />
        <StatCard
          label="Drills passed"
          value={String(drillsPassed)}
          hint="all assertions green"
        />
        <StatCard
          label="Modules complete"
          value={String(modulesCompleted)}
          hint="certificates unlocked"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Activity heatmap (full width on lg spans two cols via grid below) */}
        <div className="md:col-span-2 lg:col-span-3">
          <ActivityHeatmap timestamps={timestamps} />
        </div>

        {/* Placements */}
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Placements
            </h2>
            <Link
              to="/tracks"
              className="font-mono text-[10px] text-primary hover:underline"
            >
              Take test-outs
            </Link>
          </div>
          {placed.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No test-outs yet. Pass a placement to place out of a track.
            </p>
          ) : (
            <div className="space-y-2">
              {placed.map((p) => {
                const track = getTrack(p.trackId);
                return (
                  <div
                    key={p.trackId}
                    className="flex items-center justify-between rounded border border-border/60 p-2 text-sm"
                  >
                    <div>
                      <div className="font-mono text-xs font-semibold">
                        {track?.title ?? p.trackId}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {p.correct}/{p.total} correct
                      </div>
                    </div>
                    <span className="font-mono text-xs text-emerald-400">
                      Placed out
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Certificates earned */}
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
            Certificates
          </h2>
          {completedModuleIds.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Complete a module's drills to earn a certificate.
            </p>
          ) : (
            <div className="space-y-2">
              {completedModuleIds.map((moduleId) => {
                const issued = new Date(
                  completedModules[moduleId],
                ).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                });
                return (
                  <Link
                    key={moduleId}
                    to="/certificates/$moduleId"
                    params={{ moduleId }}
                    className="flex items-center justify-between rounded border border-border/60 p-2 text-sm hover:bg-muted/50 transition"
                  >
                    <span className="font-mono text-xs text-muted-foreground">
                      {issued}
                    </span>
                    <span className="font-mono text-xs text-primary">
                      View certificate
                      <User className="ml-1 size-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Badges earned */}
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Badges
            </h2>
            {justUnlockedBadges.length > 0 && (
              <span className="font-mono text-[10px] text-emerald-400">
                New: {justUnlockedBadges.map((b) => b?.title).join(", ")}
              </span>
            )}
          </div>
          <BadgeShelf badges={earnedBadges} />
          {earnedBadges.length === 0 && (
            <p className="mt-2 text-sm text-muted-foreground">
              Earn badges by passing drills, keeping streaks, and completing
              modules.
            </p>
          )}
        </div>
      </div>

      {/* Recent passes */}
      <div className="rounded-lg border border-border bg-card p-5">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
          Drill history
        </h2>
        <p className="text-sm text-muted-foreground">
          {drillsPassed} drill{drillsPassed === 1 ? "" : "s"} passed across{" "}
          {modulesCompleted} module{modulesCompleted === 1 ? "" : "s"}.
          Pass every drill in a module to unlock its certificate.
        </p>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      <p className="mt-1 text-[10px] text-muted-foreground">{hint}</p>
    </div>
  );
}
