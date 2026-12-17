import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import FormField from "../components/FormField.jsx";

const empty = { name: "", email: "", password: "", confirm: "", room_no: "", phone: "" };

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // quick checks in the browser; the backend checks everything again
    if (form.password !== form.confirm) return setError("Passwords do not match.");
    if (!agree) return setError("Please accept the Terms and Conditions to continue.");

    setBusy(true);
    try {
      const { confirm, ...data } = form;   // do not send the confirm field
      await register(data);                 // calls POST /api/auth/register
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card" onSubmit={onSubmit}>
      <h2>Create your account</h2>
      <p className="muted">It takes less than a minute.</p>
      {error && <div className="error">{error}</div>}

      <FormField label="Full name">
        <input name="name" value={form.name} onChange={onChange} autoComplete="name" required />
      </FormField>
      <FormField label="Email">
        <input name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" required />
      </FormField>
      <div className="row">
        <FormField label="Password" hint="At least 8 characters">
          <input name="password" type="password" value={form.password} onChange={onChange} minLength={8} autoComplete="new-password" required />
        </FormField>
        <FormField label="Confirm password">
          <input name="confirm" type="password" value={form.confirm} onChange={onChange} autoComplete="new-password" required />
        </FormField>
      </div>
      <div className="row">
        <FormField label="Room no.">
          <input name="room_no" value={form.room_no} onChange={onChange} placeholder="B-204" maxLength={10} />
        </FormField>
        <FormField label="Phone" hint="Kept private until a claim is verified">
          <input name="phone" value={form.phone} onChange={onChange} placeholder="98XXXXXXXX" />
        </FormField>
      </div>

      <label className="check">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>I agree to the <Link to="/terms" target="_blank">Terms and Conditions</Link></span>
      </label>

      <button className="btn" type="submit" disabled={busy}>{busy ? "Creating account..." : "Register"}</button>
      <p className="muted">Already have an account? <Link to="/login">Log in</Link></p>
    </form>
  );
}
