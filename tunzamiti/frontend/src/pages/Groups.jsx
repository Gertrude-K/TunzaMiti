import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, fmt, pct } from "../api";
import SurvivalRail from "../components/SurvivalRail.jsx";

export default function Groups() {
  const [groups, setGroups] = useState(null);
  const [sites, setSites] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    Promise.all([api("/groups/"), api("/sites/")])
      .then(([g, s]) => {
        setGroups(g.results ?? g);
        setSites(s.results ?? s);
      })
      .catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <div className="page">
      <h1>Groups</h1>
      <p className="on-dark lead">Schools, churches, community groups and organisations planting trees, and how their trees are doing.</p>

      {error && (
        <div className="alert-card" role="alert">
          <p>{error}</p>
          <button className="btn btn-ghost" onClick={load}>Try again</button>
        </div>
      )}
      {!groups && !error && <p className="on-dark">Loading…</p>}

      {groups && groups.length === 0 && (
        <div className="card empty">
          <p>No groups yet. A group is created when you plant trees.</p>
          <Link className="btn btn-primary" to="/plant">Plant trees</Link>
        </div>
      )}

      <div className="group-grid">
        {groups && groups.map((g) => {
          const mine = sites.filter((s) => s.group === g.id);
          const checked = mine.filter((s) => s.status === "checked");
          const checkedPlanted = checked.reduce((n, s) => n + s.number_planted, 0);
          const alive = checked.reduce((n, s) => n + s.number_alive, 0);
          const planted = mine.reduce((n, s) => n + s.number_planted, 0);
          const rate = checkedPlanted ? (alive / checkedPlanted) * 100 : null;
          return (
            <article className="card group-card" key={g.id}>
              <h2>{g.name}</h2>
              <p className="muted">{g.type_label}, {g.county}</p>
              <p className="group-rate">{pct(rate)} <span className="muted small">{rate === null ? "no checks yet" : "survival"}</span></p>
              <SurvivalRail planted={checkedPlanted} alive={rate === null ? null : alive} showNumbers={false} />
              <p className="small">{fmt(planted)} trees planted at {mine.length} {mine.length === 1 ? "site" : "sites"}</p>
              {mine.length > 0 && (
                <ul className="site-list">
                  {mine.map((s) => (
                    <li key={s.id}>
                      <Link to={`/sites/${s.id}`}>{s.site_name}</Link>
                      <span className="muted small">{s.species}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
