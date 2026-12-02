import Link from "next/link";

// Plain <a> to "/" on purpose: a full reload is the simplest way to reset the form.
export function Nav({ view }: { view?: boolean }) {
  return (
    <nav className="nav">
      <div className="nav-l">
        <a className="logo" href="/" aria-label="Margin home"><i>m</i></a>
        <a className={`item mono${view ? "" : " on"}`} href="/">★ Register</a>
        {view && <Link className="item mono on" href="/view">👀 Everyone</Link>}
      </div>
      <div className="nav-r">
        <div className="dots" aria-hidden="true">
          <span style={{ background: "var(--yellow)" }} />
          <span style={{ background: "var(--pink)" }} />
          <span style={{ background: "var(--green)" }} />
        </div>
        <span className="mono box-btn">● Vol. I</span>
      </div>
    </nav>
  );
}
