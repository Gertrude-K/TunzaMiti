import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, fmt, fmtDate, pct } from "../api";
import SurvivalRail from "../components/SurvivalRail.jsx";

const MILESTONES = [3, 6, 12];

function addMonths(dateStr, months) {
  const d = new Date(dateStr + "T00:00:00");
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

export default function SiteDetail() {
  const { id } = useParams();
  const [site, setSite] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () => api(`/sites/${id}/`).then(setSite).catch((e) => setError(e.message)),
    [id]
  );
  useEffect(() => { load(); }, [load]);

  if (error && !site) return <p className="page narrow alert" role="alert">{error}</p>;
  if (!site) return <p className="page narrow">Loading…</p>;

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="page">
      <p className="crumbs"><Link to="/">Dashboard</Link> / {site.site_name}</p>

      <div className="detail-head">
        <div>
          <h1>{site.site_name}</h1>
          <p className="muted">{site.group_name} ({site.group_type}), {site.county}</p>
          <p>
            {fmt(site.number_planted)} {site.species} planted on {fmtDate(site.date_planted)}
          </p>
          <SurvivalRail planted={site.number_planted} alive={site.number_alive} checks={site.checks.length} />
        </div>
        <div className="score">
          <p className="big">{site.status === "checked" ? pct(site.survival_rate) : "–"}</p>
          <p className="muted">{site.status === "checked" ? "alive at latest check" : "awaiting first check"}</p>
        </div>
      </div>

      {site.photo && <img className="site-photo" src={site.photo} alt={`Planting at ${site.site_name}`} />}

      <div className="two-col">
        <section>
          <h2>Recommended visits</h2>
          <ol className="milestones">
            {MILESTONES.map((m, i) => {
              const due = addMonths(site.date_planted, m);
              const done = site.checks.length > i;
              return (
                <li key={m} className={done ? "done" : due < todayStr ? "late" : ""}>
                  <strong>{m} months</strong>
                  <span>{done ? "Done" : due < todayStr ? `Overdue, was due ${fmtDate(due)}` : `Due ${fmtDate(due)}`}</span>
                </li>
              );
            })}
          </ol>

          <h2>Check history</h2>
          {site.checks.length === 0 ? (
            <p className="muted">No checks yet. Visit the site and record how many trees are alive.</p>
          ) : (
            <div className="table-scroll">
              <table className="sites">
                <thead><tr><th>Date</th><th className="num">Alive</th><th className="num">Rate</th><th>Notes</th></tr></thead>
                <tbody>
                  {site.checks.map((c) => (
                    <tr key={c.id}>
                      <td>{fmtDate(c.date_checked)}</td>
                      <td className="num">{fmt(c.number_alive)}</td>
                      <td className="num">{pct((c.number_alive / site.number_planted) * 100)}</td>
                      <td>{c.notes || <span className="muted">–</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section>
          <h2>Add a check</h2>
          <CheckForm site={site} onSaved={load} />
        </section>
      </div>
    </div>
  );
}

function CheckForm({ site, onSaved }) {
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({ date_checked: today, number_alive: "", notes: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (Number(form.number_alive) > site.number_planted) {
      setError(`Number alive cannot be more than the ${site.number_planted} trees planted.`);
      return;
    }
    setBusy(true);
    try {
      await api(`/sites/${site.id}/checks/`, { method: "POST", body: form });
      setForm({ date_checked: today, number_alive: "", notes: "" });
      await onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="form">
      <label>
        Date of visit
        <input type="date" required min={site.date_planted} max={today} value={form.date_checked} onChange={set("date_checked")} />
      </label>
      <label>
        Trees alive (out of {fmt(site.number_planted)})
        <input type="number" required min="0" max={site.number_planted} inputMode="numeric" value={form.number_alive} onChange={set("number_alive")} />
      </label>
      <label>
        Notes (optional)
        <textarea rows="3" value={form.notes} onChange={set("notes")} placeholder="Goats browsed the east side; replanting in March." />
      </label>
      {error && <p className="alert" role="alert">{error}</p>}
      <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save check"}</button>
    </form>
  );
}
