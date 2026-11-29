import { createFileRoute, Link } from "@tanstack/react-router";
import {
  courseContainingModule,
  getModule,
  trackContainingModule,
} from "@/data/seed";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";

export const Route = createFileRoute("/certificates/")({
  component: CertificatesPage,
});

function CertificatesPage() {
  const completedModules = useWorkspaceStore((s) => s.completedModules);
  const entries = Object.entries(completedModules).sort(
    ([, a], [, b]) => (a < b ? 1 : a > b ? -1 : 0),
  );

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          Certificates
        </p>
        <h1 className="text-3xl font-bold tracking-tight">Completion certificates</h1>
        <p className="text-sm text-muted-foreground">
          One certificate per fully completed module (every drill green).
        </p>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-12 text-center">
          <p className="font-mono text-sm text-muted-foreground">
            No certificates yet. Complete a module&rsquo;s drills to earn one.
          </p>
          <Link
            to="/tracks"
            className="mt-4 inline-block rounded-md bg-primary px-4 py-2 font-mono text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Browse tracks
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map(([moduleId, issuedAt]) => {
            const module = getModule(moduleId);
            const title = module?.title ?? moduleId;
            const track = trackContainingModule(moduleId);
            const course = courseContainingModule(moduleId);
            const issued = new Date(issuedAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            });
            return (
              <Link
                key={moduleId}
                to="/certificates/$moduleId"
                params={{ moduleId }}
                className="block rounded-lg border border-border bg-card p-5 hover:border-primary/50 transition"
              >
                <p className="font-mono text-[11px] uppercase tracking-widest text-primary">
                  Module
                </p>
                <h3 className="mt-1 text-base font-semibold">{title}</h3>
                <p className="mt-2 text-xs text-muted-foreground">
                  {course?.title ?? track?.title ?? "Learning path"}
                </p>
                <p className="mt-3 font-mono text-xs text-muted-foreground">
                  Issued {issued}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
