import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import FormField from "../components/FormField.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form);          // calls POST /api/auth/login
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card" onSubmit={onSubmit}>
      <h2>Welcome back</h2>
      <p className="muted">Log in to your FindIt Hostel account.</p>
      {error && <div className="error">{error}</div>}

      <FormField label="Email">
        <input name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" required />
      </FormField>
      <FormField label="Password">
        <input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={onChange} autoComplete="current-password" required />
      </FormField>
      <label className="check">
        <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
        Show password
      </label>

      <button className="btn" type="submit" disabled={busy}>{busy ? "Logging in..." : "Log in"}</button>
      <p className="muted">New here? <Link to="/register">Create an account</Link></p>
    </form>
  );
}
