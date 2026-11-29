import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  courseContainingModule,
  getModule,
  trackContainingModule,
} from "@/data/seed";
import { Certificate } from "@/components/certificates/Certificate";
import { useAuth } from "@/lib/supabase/auth";
import { isModuleComplete, useWorkspaceStore } from "@/store/useWorkspaceStore";

export const Route = createFileRoute("/certificates/$moduleId")({
  loader: ({ params }) => {
    const module = getModule(params.moduleId);
    if (!module) throw notFound();
    return { module };
  },
  notFoundComponent: CertificateNotFound,
  component: CertificatePage,
});

function CertificateNotFound() {
  return (
    <div className="space-y-3 py-12 text-center">
      <p className="font-mono text-sm text-primary">404</p>
      <h1 className="text-2xl font-bold">Module not found</h1>
      <p className="text-sm text-muted-foreground">
        This module id does not exist in the seed registry.
      </p>
      <Link
        to="/certificates"
        className="inline-block rounded-md bg-primary px-4 py-2 font-mono text-sm font-semibold text-primary-foreground hover:bg-primary/90"
      >
        ← Certificates
      </Link>
    </div>
  );
}

function CertificatePage() {
  const { module } = Route.useLoaderData();
  const { user } = useAuth();
  const completedModules = useWorkspaceStore((s) => s.completedModules);
  const passedDrills = useWorkspaceStore((s) => s.passedDrills);
  const learnerName =
    user?.email ?? user?.user_metadata?.full_name ?? "Learner";
  const issued = completedModules[module.id] ?? new Date().toISOString();
  const track = trackContainingModule(module.id);
  const course = courseContainingModule(module.id);

  const earned =
    module.id in completedModules ||
    isModuleComplete(module.id, passedDrills);

  if (!earned) {
    return (
      <div className="space-y-3 py-12 text-center">
        <p className="font-mono text-sm text-primary">Not yet earned</p>
        <h1 className="text-2xl font-bold">{module.title}</h1>
        <p className="text-sm text-muted-foreground">
          Complete every drill in this module to unlock its certificate.
        </p>
        <Link
          to="/tracks"
          className="inline-block rounded-md bg-primary px-4 py-2 font-mono text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Browse tracks
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <nav className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">
          Home
        </Link>
        <span>/</span>
        <Link to="/certificates" className="hover:text-foreground">
          Certificates
        </Link>
        <span>/</span>
        <span className="text-foreground">{module.title}</span>
      </nav>
      <Certificate
        learnerName={learnerName}
        moduleTitle={module.title}
        moduleTrack={track?.title ?? null}
        moduleCourse={course?.title ?? null}
        issuedAt={issued}
        certificateId={`Z2O-${module.id.toUpperCase().replace(/[^A-Z0-9]/g, "-")}-${issued.slice(0, 10).replace(/-/g, "")}`}
      />
    </div>
  );
}
