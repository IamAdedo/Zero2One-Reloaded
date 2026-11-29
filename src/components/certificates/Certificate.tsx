import type { Module } from "@/lib/domain/types";

export interface CertificateProps {
  learnerName: string;
  moduleTitle: string;
  moduleTrack?: string | null;
  moduleCourse?: string | null;
  issuedAt: string;
  certificateId: string;
}

/**
 * Print-friendly certificate of completion for a finished module.
 * Renders server-side and client-side identically (no browser-only deps).
 */
export function Certificate({
  learnerName,
  moduleTitle,
  moduleTrack,
  moduleCourse,
  issuedAt,
  certificateId,
}: CertificateProps) {
  const issued = new Date(issuedAt).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6">
      <div
        className="max-w-2xl border-2 border-border rounded-2xl bg-card p-8 shadow-2xl"
        style={{ pageBreakInside: "avoid" }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="font-mono text-2xl font-bold text-primary">
            0&#10148;1
          </div>
          <div className="font-mono text-xs text-muted-foreground">
            Certificate&nbsp;
            <span className="font-semibold">{certificateId}</span>
          </div>
        </div>

        <hr className="border-border/40 mb-8" />

        <h2 className="mb-1 text-center text-3xl font-bold tracking-tight">
          Certificate of Completion
        </h2>
        <p className="mb-8 text-center text-sm text-muted-foreground">
          Awarded upon successful completion of all module drills.
        </p>

        <p className="mb-2 text-base text-muted-foreground">
          This certifies that
        </p>
        <p className="mb-6 text-center text-2xl font-mono font-bold text-foreground">
          {learnerName}
        </p>

        <p className="mb-1 text-sm text-muted-foreground">
          has successfully completed the module
        </p>
        <p className="mb-4 text-center text-xl font-mono font-semibold text-foreground">
          {moduleTitle}
        </p>

        <p className="mb-1 text-sm text-muted-foreground">
          within{" "}
          <span className="font-semibold text-foreground">
            {moduleCourse ?? moduleTrack ?? "a learning path"}
          </span>
        </p>

        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-border/40 pt-8">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
              Date issued
            </p>
            <p className="font-mono text-sm text-foreground">{issued}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
              Verification
            </p>
            <p className="font-mono text-xs text-muted-foreground break-all">
              {certificateId}
            </p>
          </div>
        </div>

        <div className="mt-12 flex items-end justify-between">
          <div className="w-1/3 border-b border-border/40 pb-2">
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
              Learner signature
            </p>
          </div>
          <div className="w-1/3 border-b border-border/40 pb-2">
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
              Zero2One Reloaded
            </p>
          </div>
        </div>

        <p className="mt-8 text-center text-[10px] text-muted-foreground">
          Zero2One Reloaded — concept first, drill second. This certificate is
          issued locally; verify against the learner record for official
          credentials.
        </p>
      </div>
      <button
        onClick={() => window.print()}
        className="mt-6 rounded-md bg-primary px-4 py-2 font-mono text-sm font-semibold text-primary-foreground hover:bg-primary/90"
      >
        Print certificate
      </button>
    </div>
  );
}
