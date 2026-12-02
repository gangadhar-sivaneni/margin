export type Role = "student" | "faculty";
export type Field = { key: string; label: string; placeholder: string; max: number; area?: boolean };

// Keys are the Supabase column names (see supabase.sql); max matches the DB checks.
export const FIELDS: Record<Role, Field[]> = {
  student: [
    { key: "name", label: "Name", placeholder: "Your full name", max: 120 },
    { key: "place", label: "Place", placeholder: "Town or city", max: 120 },
    { key: "department", label: "Department", placeholder: "e.g. Computer Science", max: 120 },
    { key: "hobby", label: "Hobby", placeholder: "What you do for joy", max: 200 },
    { key: "aspiration", label: "Aspiration", placeholder: "Where you want to be, and why", max: 2000, area: true },
    { key: "expectations", label: "Expectations from Education", placeholder: "What should college give you?", max: 2000, area: true },
  ],
  faculty: [
    { key: "name", label: "Name", placeholder: "Your full name", max: 120 },
    { key: "place", label: "Place", placeholder: "Town or city", max: 120 },
    { key: "educational_background", label: "Educational Background", placeholder: "Degrees, institutions, research", max: 2000, area: true },
    { key: "role_in_college", label: "Role in College / University", placeholder: "e.g. Associate Professor", max: 200 },
    { key: "department", label: "Department", placeholder: "e.g. Mechanical Engineering", max: 120 },
  ],
};

export const TABLE: Record<Role, string> = { student: "students", faculty: "faculty" };
export const CHIP = ["c-y", "c-g", "c-p", "c-b"];
export const isRole = (r: string): r is Role => r === "student" || r === "faculty";
export const entryNo = (role: Role, id: number) => `${role === "student" ? "S" : "F"}-${String(id).padStart(4, "0")}`;
export const firstName = (n: string) => n.replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i, "").split(/\s+/)[0];
// Fixed to India time so the server and the browser print the same day.
export const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
