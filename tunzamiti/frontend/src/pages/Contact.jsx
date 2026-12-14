import { useState } from "react";
import { api } from "../api";

export default function Contact() {
  const empty = { name: "", email: "", subject: "", message: "" };
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api("/contact/", { method: "POST", body: form });
      setSent(true);
      setForm(empty);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page narrow">
      <h1>Contact us</h1>
      <p className="muted lead">
        Want to pilot TunzaMiti with your school, church or group? Have a question or found a problem? Send a message.
      </p>

      {sent && (
        <p className="success" role="status">
          Message sent. We will reply to the email you gave.
        </p>
      )}

      <form onSubmit={submit} className="form">
        <div className="row">
          <label>Your name<input required value={form.name} onChange={set("name")} autoComplete="name" /></label>
          <label>Email<input required type="email" value={form.email} onChange={set("email")} autoComplete="email" /></label>
        </div>
        <label>Subject<input required value={form.subject} onChange={set("subject")} /></label>
        <label>Message<textarea required rows="6" maxLength="4000" value={form.message} onChange={set("message")} /></label>
        {error && <p className="alert" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
      </form>
    </div>
  );
}
