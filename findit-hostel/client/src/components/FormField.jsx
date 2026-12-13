export default function FormField({ label, hint, children }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
      {hint && <small className="muted">{hint}</small>}
    </div>
  );
}
