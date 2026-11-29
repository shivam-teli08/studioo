import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import PasswordField from "../components/PasswordField.jsx";
import { api } from "../api/client.js";
import { useAuth } from "../state/AuthContext.jsx";

export default function SignupPage() {
  const [form, setForm] = useState({ username: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState(""); const [fieldError, setFieldError] = useState(""); const [busy, setBusy] = useState(false);
  const navigate = useNavigate(); const { refreshUser } = useAuth();
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  async function submit(event) {
    event.preventDefault(); setError(""); setFieldError("");
    if (form.password !== form.confirmPassword) { setFieldError("Passwords don’t match."); return; }
    if (form.password.length < 8) { setFieldError("Use at least 8 characters."); return; }
    setBusy(true);
    try { await api("/auth/signup", { method: "POST", body: JSON.stringify({ username: form.username.trim(), email: form.email.trim(), password: form.password }) }); await refreshUser(); navigate("/connect-github", { replace: true }); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <AuthLayout eyebrow="A GOOD PLACE TO START" title={<>Make progress<br/>feel <em>easy.</em></>} subtitle="Create your Studioo account and bring your team’s work together.">
    <form className="auth-form" onSubmit={submit}>
      <div className="field-wrap"><label htmlFor="username">Username</label><input id="username" name="username" value={form.username} onChange={change} autoComplete="username" placeholder="How teammates know you" required minLength={2}/></div>
      <div className="field-wrap"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" value={form.email} onChange={change} autoComplete="email" placeholder="you@yourteam.com" required/></div>
      <PasswordField label="Create password" name="password" value={form.password} onChange={change} autoComplete="new-password" hint="At least 8 characters."/>
      <PasswordField label="Confirm password" name="confirmPassword" value={form.confirmPassword} onChange={change} autoComplete="new-password" error={fieldError}/>
      {error && <div className="form-alert" role="alert">{error}</div>}
      <button className="primary-button" disabled={busy}>{busy ? <><span className="button-spinner"/>Creating account…</> : <>Create your account <span>→</span></>}</button>
    </form>
    <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
  </AuthLayout>;
}
