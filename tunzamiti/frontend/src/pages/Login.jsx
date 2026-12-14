import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";

export default function Login() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (user) return <Navigate to={from} replace />;

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "login") await login(form.username, form.password);
      else await register(form.username, form.email, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const isLogin = mode === "login";

  return (
    <div className="page narrow login-page">
      <h1>{isLogin ? "Log in to TunzaMiti" : "Create your account"}</h1>
      <p className="muted lead">
        {isLogin
          ? "Log in to see the dashboard and record plantings and checks."
          : "Create an account to track the trees your group plants."}
      </p>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={isLogin} className={isLogin ? "on" : ""} onClick={() => { setMode("login"); setError(""); }}>Log in</button>
        <button role="tab" aria-selected={!isLogin} className={!isLogin ? "on" : ""} onClick={() => { setMode("register"); setError(""); }}>Create account</button>
      </div>

      <form onSubmit={submit} className="form">
        <label>Username<input required value={form.username} onChange={set("username")} autoComplete="username" /></label>
        {!isLogin && (
          <label>Email<input required type="email" value={form.email} onChange={set("email")} autoComplete="email" /></label>
        )}
        <label>
          Password
          <input required type="password" minLength={isLogin ? undefined : 8} value={form.password} onChange={set("password")} autoComplete={isLogin ? "current-password" : "new-password"} />
        </label>
        {!isLogin && <p className="muted small">Use at least 8 characters, and not a common password.</p>}
        {error && <p className="alert" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Please wait…" : isLogin ? "Log in" : "Create account"}
        </button>
      </form>
    </div>
  );
}
