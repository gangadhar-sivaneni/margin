"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CHIP, FIELDS, TABLE, entryNo, firstName, type Role } from "@/fields";
import media from "@/media.json";
import { supabase } from "@/supabase";
import { Nav } from "./nav";

type View = "choose" | "sheet" | "done";

// Tuning knobs for the sounds.
const SOUND_BOOST = 3;          // 1 = normal loudness; raise for louder, lower if it crackles
const SOUND_LOCK_SECONDS = 5;   // the success sound can't be stopped before this
type Oops = { kind: "blank"; missing: string[] } | { kind: "save" } | null;

// Random item, never the same one twice in a row (when there's a choice).
const lastPick: Record<string, string> = {};
function pick(key: string, list: string[]) {
  const options = list.length > 1 ? list.filter((x) => x !== lastPick[key]) : list;
  const x = options[Math.floor(Math.random() * options.length)];
  if (x) lastPick[key] = x;
  return x;
}

const FOLDERS = [
  { role: "student", label: "Student", tape: "", lines: "6 lines · about 3 min",
    desc: "Where you're from, what you love doing, and what you hope education will give you.",
    chips: [["Name", "c-y"], ["Place", "c-g"], ["Department", "c-p"], ["Hobby", "c-b"], ["Aspiration", "c-y"], ["Expectations", "c-g"]] },
  // No yellow chips here: the Faculty card itself is yellow.
  { role: "faculty", label: "Faculty", tape: " y", lines: "5 lines · about 2 min",
    desc: "Your background, your role, and the department you shape every single term.",
    chips: [["Name", "c-b"], ["Place", "c-p"], ["Education", "c-g"], ["Role", "c-b"], ["Department", "c-p"]] },
] as const;

const SUB: Record<Role, string> = {
  student: "six lines. write them like you're meeting a new classmate.",
  faculty: "five lines. write them like it's the first day of term.",
};

// The two students who built Margin: shown in the intro and under the cards.
const DEVS = [
  { name: "Ramya Sri", roll: "2025005881", dept: "CSE Core", chip: "c-p", tape: "", r: "-3deg" },
  { name: "Pranavi", roll: "2025011105", dept: "CSE Core", chip: "c-b", tape: " y", r: "2.5deg" },
];
const INTRO_MS = 3000;

function Devs({ intro = false }) {
  return (
    <div className="devs">
      {DEVS.map((d, i) => (
        <div key={d.roll} className={`dev${intro ? " pop" : ""}`} style={{ "--r": d.r, "--d": 2 + i * 2 } as React.CSSProperties}>
          <span className={`tape${d.tape}`} aria-hidden="true" />
          <span className={`dev-ini zig ${d.chip}`} aria-hidden="true">{d.name[0]}</span>
          <b className="dev-name">{d.name}</b>
          <span className="mono dev-roll">Roll No. {d.roll}</span>
          <span className="zig c-y dev-dept">{d.dept}</span>
        </div>
      ))}
    </div>
  );
}

// Cross-fade between screens where the browser supports view transitions.
function go(update: () => void) {
  const run = () => { flushSync(update); window.scrollTo(0, 0); };
  if ("startViewTransition" in document) document.startViewTransition(run);
  else run();
}

export default function Home() {
  const [view, setView] = useState<View>("choose");
  const [role, setRole] = useState<Role>("student");
  const [values, setValues] = useState<Record<string, string>>({});
  const [invalid, setInvalid] = useState<string[]>([]);
  const [shake, setShake] = useState(0);
  const [saving, setSaving] = useState(false);
  const [oops, setOops] = useState<Oops>(null);
  const [saved, setSaved] = useState<{ no: string; row: Record<string, string>; image?: string } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [lockLeft, setLockLeft] = useState(0); // seconds before the success sound may be stopped
  const [intro, setIntro] = useState(true);
  const audio = useRef<HTMLAudioElement | null>(null);
  const ctx = useRef<AudioContext | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  // The success sound and picture are picked and downloaded while the form is being filled, so they start instantly.
  const ready = useRef<{ sound?: HTMLAudioElement; image?: string }>({});

  const fields = FIELDS[role];
  const val = (k: string) => values[`${role}.${k}`] ?? "";
  const written = fields.filter((f) => val(f.key).trim()).length;

  useEffect(() => { if (oops) dialog.current?.showModal(); }, [oops]);
  useEffect(() => { const t = setTimeout(() => setIntro(false), INTRO_MS); return () => clearTimeout(t); }, []);

  // Success-sound countdown: 5, 4, 3, 2, 1, then the Stop button unlocks.
  useEffect(() => {
    if (lockLeft <= 0) return;
    const t = setTimeout(() => setLockLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [lockLeft]);

  // Browsers only allow audio after a click, so open the audio engine during the Submit click itself.
  function unlockAudio() {
    ctx.current ??= new AudioContext();
    void ctx.current.resume();
  }

  // One sound at a time, at full volume and then boosted, so it's loud even with the device turned down.
  // A muted device can't be overridden by a website. Sound is a bonus: if it's blocked, the page still works.
  function play(src?: string | HTMLAudioElement, lock = 0) {
    stopSound();
    if (!src) return;
    const a = typeof src === "string" ? new Audio(src) : src;
    a.volume = 1;
    const c = ctx.current;
    if (c) {
      const gain = c.createGain();
      gain.gain.value = SOUND_BOOST;
      // The compressor keeps the boosted sound from crackling.
      c.createMediaElementSource(a).connect(gain).connect(c.createDynamicsCompressor()).connect(c.destination);
    }
    a.onended = () => { setPlaying(false); setLockLeft(0); };
    audio.current = a;
    // The countdown starts when the sound is actually heard, not while it's still loading.
    a.play().then(() => { setPlaying(true); setLockLeft(lock); }, () => setPlaying(false));
  }
  function stopSound() {
    audio.current?.pause();
    audio.current = null;
    setPlaying(false);
    setLockLeft(0);
  }

  function open(r: Role) {
    const sound = pick("win", media.successSounds), image = pick("winImg", media.successImages);
    ready.current = { sound: sound ? Object.assign(new Audio(sound), { preload: "auto" }) : undefined, image };
    if (image) new Image().src = image;
    go(() => { setRole(r); setInvalid([]); setView("sheet"); });
  }

  // After the pop-up closes, send the person straight to the first blank line.
  function closeOops() {
    const first = oops?.kind === "blank" ? oops.missing[0] : null;
    setOops(null);
    if (first) document.getElementById(`${role}-${first}`)?.focus();
  }

  function change(k: string, v: string) {
    setValues((s) => ({ ...s, [`${role}.${k}`]: v }));
    if (v.trim()) setInvalid((s) => s.filter((x) => x !== k));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    unlockAudio();
    const empty = fields.filter((f) => !val(f.key).trim()).map((f) => f.key);
    setInvalid(empty);
    if (empty.length) {
      setShake((n) => n + 1);
      play(pick("sad", media.sadSounds));
      setOops({ kind: "blank", missing: empty });
      return;
    }
    setSaving(true);
    const row = Object.fromEntries(fields.map((f) => [f.key, val(f.key).trim()]));
    const { data, error } = await supabase.from(TABLE[role]).insert(row).select("id").single();
    setSaving(false);
    if (error) {
      play(pick("sad", media.sadSounds));
      setOops({ kind: "save" });
      return;
    }
    const { sound, image } = ready.current;
    play(sound, SOUND_LOCK_SECONDS);
    go(() => { setSaved({ no: entryNo(role, data.id), row, image }); setView("done"); });
  }

  // Error sounds have no limit: they always play to the end, even if the person goes back.
  const back = () => go(() => setView("choose"));

  // Leaving the success screen ends the celebration, but never before the countdown is over.
  function again() {
    const a = audio.current;
    setTimeout(() => { if (audio.current === a) stopSound(); }, lockLeft * 1000);
    go(() => { setValues({}); setSaved(null); setView("choose"); });
  }

  const missingLabels = oops?.kind === "blank"
    ? fields.map((f, i) => ({ ...f, i })).filter((f) => oops.missing.includes(f.key))
    : [];

  return (
    <>
      {intro && (
        // Developers intro: shows for 3 seconds on every visit (tap to skip).
        <div className="intro on" onClick={() => setIntro(false)}>
          <div className="intro-in">
            <span className="note pop intro-note" style={{ "--r": "-4deg" } as React.CSSProperties}>a project by</span>
            <Devs intro />
            <p className="mono rise intro-for" style={{ "--d": 7 } as React.CSSProperties}>for <b>MARGIN</b> · the college register</p>
            <span className="intro-bar" aria-hidden="true" />
          </div>
        </div>
      )}
      <Nav />
      <main>
        {view === "choose" && (
          <section className="view on">
            <div className="hero">
              <span className="avatar v1" aria-hidden="true">🎓</span>
              <span className="avatar v2" aria-hidden="true">📚</span>
              <div className="myname hand pop" style={{ "--d": 0 } as React.CSSProperties}>
                welcome to
                <svg width="44" height="8" viewBox="0 0 44 8" fill="none" stroke="#161616" strokeWidth="1.3" strokeLinecap="round"><path d="M2 3c8-2 30-2 40 0M6 6c8-1 24-1 32 0" /></svg>
              </div>
              <br />
              <div className="name-wrap">
                <span className="tag mono pop t1" style={{ "--d": 3 } as React.CSSProperties}>Students</span>
                <span className="tag mono pop t2" style={{ "--d": 4 } as React.CSSProperties}>Faculty</span>
                <h1 className="wordmark">MARGIN</h1>
                <svg className="arrow a1" viewBox="0 0 30 24"><path d="M3 22C9 19 15 14 22 6M16 6h6v6" /></svg>
                <svg className="arrow a2" viewBox="0 0 30 24"><path d="M3 22C9 19 15 14 22 6M16 6h6v6" /></svg>
                <span className="note pop n1" style={{ "--d": 5 } as React.CSSProperties}>the college register</span>
                <span className="note pop n2" style={{ "--d": 6 } as React.CSSProperties}>vol. I · 2026</span>
              </div>
              <p className="mono status rise" style={{ "--d": 6 } as React.CSSProperties}><i /> Open for new entries this term</p>
              <h2 className="headline rise" style={{ "--d": 7 } as React.CSSProperties}>
                A register for everyone <span className="ico g" /><br />who makes a college. <span className="ico p">✿</span>
              </h2>
              <a className="btn mono rise" style={{ "--d": 8 } as React.CSSProperties} href="#pick"><span className="sq">↓</span> Pick your side</a>
            </div>

            <svg className="divider" viewBox="0 0 1080 40" preserveAspectRatio="none"><path d="M0 38C300 4 780 4 1080 38" /></svg>

            <div className="pick" id="pick">
              <span className="side-note hand">pick one!</span>
              <span className="pick-title">who are you?</span>
              <p className="pick-lede hand">Two kinds of people sign this register. Pick yours, then write a few honest lines about yourself ✏️</p>
              <div className="folders">
                {FOLDERS.map((f) => (
                  <button key={f.role} className={`folder f-${f.role}`} onClick={() => open(f.role)}>
                    <span className="ftab mono">✦ {f.label}</span>
                    <span className="fbody">
                      <span className={`tape${f.tape}`} aria-hidden="true" />
                      <span className="mono">● {f.lines}</span>
                      <span className="fname">{f.label}</span>
                      <span className="fdesc">{f.desc}</span>
                      <span className="link mono">Start writing ↗</span>
                      <span className="chips">
                        {f.chips.map(([c, color], i) => (
                          <span key={c} className={`zig ${color}`} style={{ "--i": i } as React.CSSProperties}>{c}</span>
                        ))}
                      </span>
                    </span>
                  </button>
                ))}
              </div>

              <div className="credits">
                <span className="pick-title">made by</span>
                <p className="pick-lede hand">the two CSE Core students who built this register ✿</p>
                <Devs />
              </div>
            </div>
          </section>
        )}

        {view === "sheet" && (
          <section className="view on">
            <div className={`sheet ${role}`}>
              <div className="sheet-top">
                <button className="back mono" onClick={back}>← Back</button>
                <span className={`count hand${written === fields.length ? " full" : ""}`} aria-live="polite">
                  {written === fields.length ? `all ${written} lines written ✓` : `${written} / ${fields.length} lines written`}
                </span>
              </div>
              <div className="card">
                <span className="tape t-a" aria-hidden="true" />
                <span className="tape y t-b" aria-hidden="true" />
                <div className="card-head">
                  <h1>{role === "student" ? "Student" : "Faculty"}</h1>
                  <p>{SUB[role]}</p>
                </div>
                <form onSubmit={submit} noValidate>
                  <ol className="rows">
                    {fields.map((f, i) => {
                      const id = `${role}-${f.key}`, bad = invalid.includes(f.key);
                      const props = {
                        id, name: f.key, placeholder: f.placeholder, maxLength: f.max, required: true,
                        value: val(f.key), "aria-invalid": bad, "aria-describedby": `${id}-err`,
                        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => change(f.key, e.target.value),
                      };
                      return (
                        <li key={id} className={`row${bad ? ` invalid shake${shake % 2}` : ""}`}>
                          <label className="side mono" htmlFor={id}>
                            <span className={`n zig ${CHIP[i % 4]}`}>{String(i + 1).padStart(2, "0")}</span>
                            <span className="h">{f.label}</span>
                          </label>
                          <div className="field">
                            {f.area ? <textarea rows={2} {...props} /> : <input type="text" autoComplete={f.key === "name" ? "name" : "off"} {...props} />}
                            <span className="line" />
                            <span className="err" id={`${id}-err`}>oops — this one&apos;s needed!</span>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                  <div className="submit-row">
                    <span className="hand">every line is needed ✓</span>
                    <button className={`submit mono${saving ? " loading" : ""}`} type="submit" disabled={saving}>
                      <span className="sq">✎</span>{saving ? "Submitting…" : "Submit"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </section>
        )}

        {view === "done" && saved && (
          <section className="view on">
            <div className="done">
              <span className="confetti pop" style={{ left: "6%", top: 30, "--d": 8, "--r": "-10deg", color: "var(--pink)" } as React.CSSProperties}>✿</span>
              <span className="confetti pop" style={{ left: "44%", top: 60, "--d": 9, "--r": "10deg", color: "var(--green)" } as React.CSSProperties}>●</span>
              <span className="confetti pop" style={{ right: "6%", top: 24, "--d": 10, "--r": "15deg", color: "var(--blue)" } as React.CSSProperties}>★</span>
              <span className="confetti pop" style={{ right: "40%", bottom: 40, "--d": 11, color: "var(--yellow)" } as React.CSSProperties}>◆</span>
              <div>
                <h1 className="rise">SIGNED!</h1>
                <p className="thanks hand rise" style={{ "--d": 1 } as React.CSSProperties}>
                  thanks, <b>{saved.row.name.replace(/\.$/, "")}</b> — you&apos;re in the register.
                </p>
                <p className="sub rise" style={{ "--d": 2 } as React.CSSProperties}>
                  Your lines now sit alongside everyone else&apos;s who makes this place what it is.
                </p>
                <div className="stamp"><b>ENTERED</b><span className="mono">No. {saved.no}</span></div>
                <div className="done-actions rise" style={{ "--d": 3 } as React.CSSProperties}>
                  <button className="btn mono" onClick={again}>
                    <span className="sq">✎</span> Write another entry
                  </button>
                  {playing && (
                    <button className="back mono stop" onClick={stopSound} disabled={lockLeft > 0} aria-live="polite">
                      {lockLeft > 0 ? <>🔊 Stop sound in <b className="tick" key={lockLeft}>{lockLeft}</b></> : "🔇 Stop sound"}
                    </button>
                  )}
                </div>
              </div>
              <div className="win-col">
                {saved.image && (
                  // eslint-disable-next-line @next/next/no-img-element -- local meme sticker
                  <img className="win pop" style={{ "--d": 2 } as React.CSSProperties} src={saved.image} alt="A happy cat giving a thumbs up" />
                )}
                <div className="sticky pop" style={{ "--d": 4 } as React.CSSProperties}>
                  <span className="tape" aria-hidden="true" />
                  <h2>{firstName(saved.row.name).toLowerCase()}&apos;s entry ↓</h2>
                  <dl className="receipt">
                    {FIELDS[role].map((f) => (
                      <div key={f.key}><dt className="mono">{f.label}</dt><dd>{saved.row[f.key]}</dd></div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* The error pop-up: blank lines, or a save that didn't go through. */}
      <dialog ref={dialog} className="oops" onClose={closeOops} onClick={(e) => e.target === dialog.current && dialog.current.close()}
        aria-labelledby="oops-title" aria-describedby="oops-text">
        {oops && (
          <div className="oops-card">
            <span className="tape" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element -- local meme */}
            <img className="oops-img" src="/error.jpg" alt="A confused cat holding its head" />
            <span className="note oops-note">wait… what?</span>
            {oops.kind === "blank" ? (
              <>
                <h2 id="oops-title">
                  {oops.missing.length === fields.length
                    ? "you left everything blank!"
                    : `you missed ${oops.missing.length} line${oops.missing.length > 1 ? "s" : ""}!`}
                </h2>
                <p id="oops-text">Every line needs an answer before you can submit. Fill these in:</p>
                <ul className="chips">
                  {missingLabels.map((f) => (
                    <li key={f.key} className={`zig ${CHIP[f.i % 4]}`}>{String(f.i + 1).padStart(2, "0")} · {f.label}</li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <h2 id="oops-title">that didn&apos;t save 😿</h2>
                <p id="oops-text">
                  Something went wrong while sending your entry. Check your internet connection and press Submit again.
                  Don&apos;t worry, nothing you typed is lost.
                </p>
              </>
            )}
            <form method="dialog">
              <button className="btn mono" autoFocus>
                <span className="sq">✎</span> {oops.kind === "blank" ? "Okay, I'll fill them" : "Okay, try again"}
              </button>
            </form>
          </div>
        )}
      </dialog>
    </>
  );
}
