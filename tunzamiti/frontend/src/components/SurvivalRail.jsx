import { fmt, pct } from "../api";

// A growth-card style bar: survival fill plus three ticks for the 3, 6 and 12 month visits.
export default function SurvivalRail({ planted, alive, checks = 0, showNumbers = true }) {
  const checked = alive !== null && alive !== undefined;
  const rate = checked ? (alive / planted) * 100 : 0;
  return (
    <div className="rail-wrap">
      <div
        className="rail"
        role="img"
        aria-label={checked ? `${pct(rate)} of trees alive at the latest check` : "Awaiting first check"}
      >
        <div className="rail-fill" style={{ width: `${rate}%` }} />
      </div>
      <div className="rail-meta">
        <span className="ticks" aria-label={`${Math.min(checks, 3)} of 3 recommended visits done`}>
          {["3", "6", "12"].map((m, i) => (
            <span key={m} className={i < checks ? "tick done" : "tick"} title={`${m} month visit`}>{m}</span>
          ))}
          <span className="ticks-unit">months</span>
        </span>
        {showNumbers && (
          <span className="rail-nums">
            {checked ? `${fmt(alive)} of ${fmt(planted)} alive` : `${fmt(planted)} planted`}
          </span>
        )}
      </div>
    </div>
  );
}
