"use client";

export default function ViewError({ reset }: { reset: () => void }) {
  return (
    <div className="empty">
      <p>the register fell off the table 🙀</p>
      <button className="back mono" style={{ marginTop: 16 }} onClick={reset}>Try again</button>
    </div>
  );
}
