import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, COUNTIES, GROUP_TYPES } from "../api";

const today = () => new Date().toISOString().slice(0, 10);

export default function PlantTrees() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [groupId, setGroupId] = useState("new");
  const [newGroup, setNewGroup] = useState({ name: "", type: "school", county: "" });
  const [site, setSite] = useState({
    site_name: "", county: "", species: "", number_planted: "", date_planted: today(),
  });
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/groups/")
      .then((data) => {
        const list = data.results ?? data;
        setGroups(list);
        if (list.length) setGroupId(String(list[0].id));
      })
      .catch((e) => setError(e.message));
  }, []);

  const setS = (k) => (e) => setSite({ ...site, [k]: e.target.value });
  const setG = (k) => (e) => setNewGroup({ ...newGroup, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      let gid = groupId;
      if (groupId === "new") {
        const g = await api("/groups/", { method: "POST", body: newGroup });
        gid = g.id;
      }
      const form = new FormData();
      form.append("group", gid);
      Object.entries(site).forEach(([k, v]) => form.append(k, v));
      if (photo) form.append("photo", photo);
      const created = await api("/sites/", { method: "POST", form });
      navigate(`/sites/${created.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="page narrow">
      <h1>Plant trees</h1>
      <p className="muted lead">Record what you planted. Come back in about 3 months to count how many are alive.</p>

      <form onSubmit={submit} className="form">
        <fieldset>
          <legend>Group</legend>
          <label>
            Which group is planting?
            <select value={groupId} onChange={(e) => setGroupId(e.target.value)}>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>{g.name} ({g.county})</option>
              ))}
              <option value="new">Add a new group…</option>
            </select>
          </label>

          {groupId === "new" && (
            <>
              <label>
                Group name
                <input required value={newGroup.name} onChange={setG("name")} placeholder="Kiserian Primary School" />
              </label>
              <div className="row">
                <label>
                  Type
                  <select value={newGroup.type} onChange={setG("type")}>
                    {GROUP_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </label>
                <label>
                  County
                  <input required list="counties" value={newGroup.county} onChange={setG("county")} />
                </label>
              </div>
            </>
          )}
        </fieldset>

        <fieldset>
          <legend>Planting</legend>
          <label>
            Site name
            <input required value={site.site_name} onChange={setS("site_name")} placeholder="School field" />
          </label>
          <div className="row">
            <label>
              County
              <input required list="counties" value={site.county} onChange={setS("county")} />
            </label>
            <label>
              Tree species
              <input required value={site.species} onChange={setS("species")} placeholder="Grevillea" />
            </label>
          </div>
          <div className="row">
            <label>
              Number planted
              <input required type="number" min="1" inputMode="numeric" value={site.number_planted} onChange={setS("number_planted")} />
            </label>
            <label>
              Date planted
              <input required type="date" max={today()} value={site.date_planted} onChange={setS("date_planted")} />
            </label>
          </div>
          <label>
            Photo (optional)
            <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0] || null)} />
          </label>
        </fieldset>

        <datalist id="counties">{COUNTIES.map((c) => <option key={c} value={c} />)}</datalist>

        {error && <p className="alert" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save planting"}</button>
      </form>
    </div>
  );
}
