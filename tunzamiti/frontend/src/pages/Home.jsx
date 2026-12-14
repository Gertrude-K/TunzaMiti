import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, fmt, fmtDate, pct } from "../api";
import SurvivalRail from "../components/SurvivalRail.jsx";

export default function Home() {
  const [summary, setSummary] = useState(null);
  const [sites, setSites] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    Promise.all([api("/summary/"), api("/sites/")])
      .then(([s, list]) => {
        setSummary(s);
        setSites(list.results ?? list);
      })
      .catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <h1>How many of the trees we plant are still alive?</h1>
            <p className="tagline">Plant trees, care for trees.</p>
            <p>Record each planting, return to count the survivors, and see the real result.</p>
            <div className="actions">
              <Link className="btn btn-light" to="/plant">Plant trees</Link>
              <Link className="btn btn-outline" to="/about">How it works</Link>
            </div>
          </div>

          <div aria-live="polite">
            {error ? (
              <div className="alert-card" role="alert">
                <p>{error}</p>
                <button className="btn btn-ghost" onClick={load}>Try again</button>
              </div>
            ) : summary ? (
              <div className="card summary-card">
                <h2>Overall survival</h2>
                <p className="big">{pct(summary.survival_rate)}</p>
                <p className="muted">
                  {summary.survival_rate === null
                    ? "No follow-up checks yet."
                    : `across ${summary.checked_sites} checked ${summary.checked_sites === 1 ? "site" : "sites"}`}
                </p>
                <SurvivalRail
                  planted={summary.checked_planted}
                  alive={summary.survival_rate === null ? null : summary.total_alive}
                  showNumbers={false}
                />
                <dl className="stats">
                  <div><dt>Trees planted</dt><dd>{fmt(summary.total_planted)}</dd></div>
                  <div><dt>Alive at latest check</dt><dd>{fmt(summary.total_alive)}</dd></div>
                  <div><dt>Planting sites</dt><dd>{fmt(summary.sites)}</dd></div>
                </dl>
              </div>
            ) : (
              <div className="card"><p className="muted">Loading…</p></div>
            )}
          </div>
        </div>
      </section>

      <section className="page">
        <h2>Planting sites</h2>
        <p className="on-dark lead">
          Each row shows the latest survival rate. The 3, 6 and 12 marks show which follow-up visits are done.
        </p>

        {sites && sites.length === 0 && (
          <div className="card empty">
            <p>No plantings yet.</p>
            <Link className="btn btn-primary" to="/plant">Plant the first trees</Link>
          </div>
        )}

        {sites && sites.length > 0 && (
          <div className="card table-scroll">
            <table className="sites">
              <thead>
                <tr>
                  <th>Site</th>
                  <th>Group</th>
                  <th>Species</th>
                  <th>Planted</th>
                  <th className="col-rail">Survival</th>
                  <th className="num">Rate</th>
                </tr>
              </thead>
              <tbody>
                {sites.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <Link to={`/sites/${s.id}`} className="site-link">{s.site_name}</Link>
                      <div className="muted small">{s.county}</div>
                    </td>
                    <td>{s.group_name}</td>
                    <td>{s.species}</td>
                    <td>
                      {fmt(s.number_planted)}
                      <div className="muted small">{fmtDate(s.date_planted)}</div>
                    </td>
                    <td className="col-rail">
                      <SurvivalRail planted={s.number_planted} alive={s.number_alive} checks={s.checks.length} showNumbers={false} />
                    </td>
                    <td className="num">
                      {s.status === "checked" ? <strong>{pct(s.survival_rate)}</strong> : <span className="pill">Awaiting first check</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
