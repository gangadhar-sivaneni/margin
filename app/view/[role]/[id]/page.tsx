import Link from "next/link";
import { notFound } from "next/navigation";
import { CHIP, FIELDS, TABLE, day, entryNo, firstName, isRole } from "@/fields";
import media from "@/media.json";
import { listEntries, supabase } from "@/supabase";

const MEMES = [
  "certified legend", "main character energy", "no thoughts, just vibes", "chief snack officer",
  "powered by chai", "professional overthinker", "touch grass? never", "404: sleep not found",
];

export default async function PersonPage({ params }: PageProps<"/view/[role]/[id]">) {
  const { role, id } = await params;
  if (!isRole(role) || !/^\d+$/.test(id)) notFound();

  const [{ data: p, error }, all] = await Promise.all([
    supabase.from(TABLE[role]).select("*").eq("id", id).maybeSingle(),
    listEntries(),
  ]);
  if (error) throw error;
  if (!p) notFound();

  const i = all.findIndex((e) => e.role === role && e.id === p.id);
  const prev = all[(i - 1 + all.length) % all.length];
  const next = all[(i + 1) % all.length];
  const name = firstName(p.name);
  const chip = role === "student" ? "c-b" : "c-y";
  // Each person always gets the same cat from public/cat photos (students and faculty interleaved).
  const cat = media.cats[(p.id * 2 + (role === "faculty" ? 1 : 0)) % media.cats.length];

  return (
    <section className="view on">
      <div className="pwrap">
        <div className="ptop">
          <Link className="back mono" href="/view">← All entries</Link>
          <span className="mono meta">No. {entryNo(role, p.id)} · signed {day(p.created_at)}</span>
          <div className="pnav">
            <Link className="back mono" href={`/view/${prev.role}/${prev.id}`}>← Prev</Link>
            <Link className="back mono" href={`/view/${next.role}/${next.id}`}>Next →</Link>
          </div>
        </div>

        <div className="pgrid">
          <figure className="polaroid pop">
            <span className="tape" aria-hidden="true" />
            <div className="photo">
              {cat ? (
                // eslint-disable-next-line @next/next/no-img-element -- local cat photo
                <img src={cat} alt={`A cat standing in for ${name}`} />
              ) : (
                <span className="nocat" aria-hidden="true">🐱</span>
              )}            </div>
            <figcaption>this is {name}. probably.</figcaption>
            <span className="note meme1 pop" style={{ "--d": 3 } as React.CSSProperties}>100% real photo ✓</span>
            <span className="note meme2 pop" style={{ "--d": 4 } as React.CSSProperties}>{MEMES[p.id % MEMES.length]}</span>
          </figure>

          <div className="pinfo">
            <span className={`zig vchip ${chip}`}>{role === "student" ? "Student" : "Faculty"}</span>
            <h1>{p.name}</h1>
            <p className="from">from {p.place} · {p.department}</p>
            <ol className="rows">
              {FIELDS[role].map((f, j) => (
                <li key={f.key} className="row">
                  <span className="side mono">
                    <span className={`n zig ${CHIP[j % 4]}`}>{String(j + 1).padStart(2, "0")}</span>
                    <span className="h">{f.label}</span>
                  </span>
                  <div className="pval">{p[f.key]}</div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
