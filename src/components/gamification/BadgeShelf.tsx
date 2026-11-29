import {
  Award,
  Clock,
  Coins,
  Flame,
  GraduationCap,
  Target,
  BookOpen,
  Zap,
} from "lucide-react";
import type { Badge } from "@/lib/gamification/badges";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Zap,
  Flame,
  Award,
  Clock,
  BookOpen,
  GraduationCap,
  Target,
  Coins,
};

export interface BadgeShelfProps {
  badges: Badge[];
  className?: string;
}

/** Renders a row of earned badges as muted icons that brighten when earned. */
export function BadgeShelf({ badges, className }: BadgeShelfProps) {
  return (
    <div className={`flex flex-wrap gap-2 ${className ?? ""}`}>
      {badges.map((badge) => {
        const Icon = ICONS[badge.icon] ?? Award;
        return (
          <button
            key={badge.id}
            title={`${badge.title} — ${badge.description}`}
            className="flex items-center gap-1.5 rounded border border-border/60 bg-muted/40 px-2 py-1 text-xs text-muted-foreground hover:text-foreground hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            aria-label={badge.title}
          >
            <Icon className="size-3.5 shrink-0" />
            <span className="truncate">{badge.title}</span>
          </button>
        );
      })}
    </div>
  );
}
