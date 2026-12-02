import { listEntries } from "@/supabase";
import { Register } from "./client";

export default async function ViewPage() {
  return <Register entries={await listEntries()} />;
}
