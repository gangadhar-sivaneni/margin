import { createClient } from "@supabase/supabase-js";
import type { Role } from "./fields";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

export type Entry = { role: Role; id: number; created_at: string; name: string; place: string; department: string };

// Loads every row; add paging if the register grows to thousands of entries.
export async function listEntries(): Promise<Entry[]> {
  const cols = "id,created_at,name,place,department";
  const [s, f] = await Promise.all([
    supabase.from("students").select(cols),
    supabase.from("faculty").select(cols),
  ]);
  if (s.error || f.error) throw s.error ?? f.error;
  return [
    ...s.data.map((e) => ({ ...e, role: "student" as const })),
    ...f.data.map((e) => ({ ...e, role: "faculty" as const })),
  ].sort((a, b) => b.created_at.localeCompare(a.created_at));
}
