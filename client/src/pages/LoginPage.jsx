import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import PasswordField from "../components/PasswordField.jsx";
import { api } from "../api/client.js";
import { useAuth } from "../state/AuthContext.jsx";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" }); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const { refreshUser } = useAuth(); const navigate = useNavigate(); const location = useLocation();
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  async function submit(event) {
    event.preventDefault(); setError(""); setBusy(true);
    try { await api("/auth/login", { method: "POST", body: JSON.stringify(form) }); const user = await refreshUser(); navigate(user?.githubConnected ? "/dashboard" : "/connect-github", { replace: true, state: { from: location.state?.from } }); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <AuthLayout eyebrow="WELCOME BACK" title={<>Good to have<br/>you <em>here.</em></>} subtitle="Pick up where your team left off.">
    <form className="auth-form login-form" onSubmit={submit}>
      <div className="field-wrap"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" value={form.email} onChange={change} autoComplete="email" placeholder="you@yourteam.com" required/></div>
      <PasswordField value={form.password} onChange={change}/>
      {error && <div className="form-alert" role="alert">{error}</div>}
      <button className="primary-button" disabled={busy}>{busy ? <><span className="button-spinner"/>Signing in…</> : <>Sign in <span>→</span></>}</button>
    </form>
    <p className="auth-switch">New to Studioo? <Link to="/signup">Create an account</Link></p>
  </AuthLayout>;
}
