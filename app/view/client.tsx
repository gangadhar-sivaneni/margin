"use client";

import Link from "next/link";
import { useState } from "react";
import { day, entryNo, type Role } from "@/fields";
import type { Entry } from "@/supabase";

const FILTERS: [Role | "all", string][] = [["all", "All"], ["student", "Students"], ["faculty", "Faculty"]];

export function Register({ entries }: { entries: Entry[] }) {
  const [filter, setFilter] = useState<Role | "all">("all");
  const [q, setQ] = useState("");
  const count = (r: Role | "all") => (r === "all" ? entries.length : entries.filter((e) => e.role === r).length);
  const needle = q.trim().toLowerCase();
  const rows = entries.filter(
    (e) => (filter === "all" || e.role === filter) && `${e.name} ${e.department} ${e.place}`.toLowerCase().includes(needle),
  );

  return (
    <section className="view on">
      <div className="vwrap">
        <div className="vhead">
          <div>
            <span className="note pop">psst… you found the secret page</span>
            <h1>THE REGISTER</h1>
            <p>everyone who&apos;s signed so far. tap a row to meet them 👀</p>
          </div>
          <div className="stats mono">
            <div className="stat"><b>{count("all")}</b>entries</div>
            <div className="stat"><b>{count("student")}</b>students</div>
            <div className="stat"><b>{count("faculty")}</b>faculty</div>
          </div>
        </div>

        <div className="vtools">
          <div className="filters mono">
            {FILTERS.map(([key, label]) => (
              <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
                {label}<i>{count(key)}</i>
              </button>
            ))}
          </div>
          <label className="search">
            <span aria-hidden="true">🔍</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="find someone…" aria-label="Search by name, department or place" />
          </label>
        </div>

        <div className="vtable">
          <div className="vrow vth mono">
            <span>No.</span><span>Name</span><span>Role</span><span>Department</span><span>Place</span><span>Signed</span><span />
          </div>
          {rows.map((e) => (
            <Link key={`${e.role}-${e.id}`} className="vrow" href={`/view/${e.role}/${e.id}`}>
              <span className="mono">{entryNo(e.role, e.id)}</span>
              <span className="vname">{e.name}</span>
              <span><span className={`zig vchip ${e.role === "student" ? "c-b" : "c-y"}`}>{e.role === "student" ? "Student" : "Faculty"}</span></span>
              <span className="vdep">{e.department}</span>
              <span className="vplace">{e.place}</span>
              <span className="mono">{day(e.created_at)}</span>
              <span className="varr">→</span>
            </Link>
          ))}
          {!rows.length && (
            <p className="empty">{entries.length ? "no one by that name… yet 👀" : "nobody has signed yet. be the first! ✏️"}</p>
          )}
        </div>
      </div>
    </section>
  );
}
