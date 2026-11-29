import { useState } from "react";
import { Navigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import { API_URL_BASE } from "../api/client.js";
import { useAuth } from "../state/AuthContext.jsx";

export default function GitHubOnboardingPage() {
  const { user } = useAuth(); const [busy, setBusy] = useState(false);
  if (user?.githubConnected) return <Navigate to="/dashboard" replace/>;
  return <AuthLayout eyebrow="ONE QUICK CONNECTION" title={<>Let’s bring your<br/>code <em>into focus.</em></>} subtitle="Connect the GitHub account you use for your projects. Studioo will use your profile to personalise your workspace." step="STEP 2 OF 2">
    <div className="connect-card"><div className="github-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.75-1.32-3.75-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 .1.75 2.5 3.6 1.77.1-.73.4-1.23.69-1.52-2.48-.28-5.08-1.24-5.08-5.53 0-1.22.44-2.22 1.16-3-.12-.29-.5-1.42.11-2.96 0 0 .95-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.1-1.45 3.05-1.15 3.05-1.15.61 1.54.23 2.67.11 2.96.72.78 1.16 1.78 1.16 3 0 4.3-2.61 5.24-5.1 5.52.4.35.75 1.03.75 2.08v3.09c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg></div><div><strong>GitHub</strong><span>Connect your account securely</span></div><span className="connection-dot"/></div>
    <div className="permission-note"><span className="lock-icon">⌑</span><span>Your GitHub sign-in is handled securely by GitHub. Studioo only receives your public profile for this step.</span></div>
    <button className="primary-button github-button" disabled={busy} onClick={() => { setBusy(true); window.location.assign(`${API_URL_BASE}/auth/github`); }}>{busy ? <><span className="button-spinner"/>Opening GitHub…</> : <> <span className="github-button-mark">⌘</span> Connect GitHub <span>↗</span></>}</button>
    <p className="onboarding-footnote">You can review permissions on GitHub before continuing.</p>
  </AuthLayout>;
}
