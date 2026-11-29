import { useState } from "react";

export default function PasswordField({ label = "Password", name = "password", value, onChange, autoComplete = "current-password", error, hint }) {
  const [visible, setVisible] = useState(false);
  return <div className="field-wrap"><label htmlFor={name}>{label}</label><div className={`input-shell${error ? " input-error" : ""}`}><input id={name} name={name} type={visible ? "text" : "password"} value={value} onChange={onChange} autoComplete={autoComplete} required minLength={8} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}/><button className="show-password" type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? "Hide password" : "Show password"}>{visible ? "HIDE" : "SHOW"}</button></div>{error && <small id={`${name}-error`} className="field-error">{error}</small>}{hint && !error && <small id={`${name}-hint`} className="field-hint">{hint}</small>}</div>;
}
