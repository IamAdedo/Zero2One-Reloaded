import type { SupabaseClient } from "@supabase/supabase-js";
import type { Drill } from "@/lib/domain/types";
import { moduleUuid } from "@/lib/content/content-id";

export interface ProgressUpsert {
  user_id: string;
  module_id: string; // Supabase UUID column — always a UUID v5 derived from the seed slug
  is_completed: boolean;
  completed_at: string;
}

export type SyncResult =
  | { synced: true }
  | { synced: false; reason: string };

/**
 * Best-effort remote completion record. Skips (with an explicit reason)
 * when there is no signed-in user or no Supabase client. Module ids are
 * deterministic UUID v5 values derived from the seed slug, so seed
 * curriculum no longer trips the non-UUID guard — remote progress sync is
 * unblocked once `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` are set.
 */
export async function syncPassToRemote(
  supabase: SupabaseClient | null,
  userId: string | null,
  drill: Drill,
): Promise<SyncResult> {
  if (!supabase) return { synced: false, reason: "supabase-unconfigured" };
  if (!userId) return { synced: false, reason: "anonymous" };
  const moduleId = moduleUuid(drill.moduleId);
  const { error } = await supabase.from("user_progress").upsert(
    buildProgressUpsert(userId, moduleId),
    { onConflict: "user_id,module_id" },
  );
  if (error) return { synced: false, reason: error.message };
  return { synced: true };
}

export function buildProgressUpsert(
  userId: string,
  moduleId: string,
  now: Date = new Date(),
): ProgressUpsert {
  return {
    user_id: userId,
    module_id: moduleId,
    is_completed: true,
    completed_at: now.toISOString(),
  };
}
