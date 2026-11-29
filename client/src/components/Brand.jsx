export default function Brand({ compact = false }) {
  return <a className={`brand${compact ? " brand-compact" : ""}`} href="/" aria-label="Studioo home"><span className="brand-mark">s</span><span>studioo</span></a>;
}
