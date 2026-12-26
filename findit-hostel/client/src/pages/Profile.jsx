import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
  deleteMyAccount,
} from "../services/userService.js";
import getErrorMessage from "../utils/getErrorMessage.js";
import { formatDateTime } from "../utils/formatDate.js";

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB, same rule as the server
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(user);
  const [form, setForm] = useState({
    name: user.name || "",
    email: user.email || "",
    room_no: user.room_no || "",
    phone: user.phone || "",
  });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [pw, setPw] = useState({ current_password: "", new_password: "" });
  const [confirmDelete, setConfirmDelete] = useState("");
  const [notice, setNotice] = useState({ kind: "", text: "" });
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  // Refresh from the server once so points and dates are up to date
  useEffect(() => {
    getMyProfile()
      .then((data) => {
        setProfile(data.user);
        setForm({
          name: data.user.name || "",
          email: data.user.email || "",
          room_no: data.user.room_no || "",
          phone: data.user.phone || "",
        });
      })
      .catch(() => {});
  }, []);

  const flash = (kind, text) => {
    setNotice({ kind, text });
    window.setTimeout(() => setNotice({ kind: "", text: "" }), 4000);
  };

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onPhoto = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) return flash("error", "Picture must be a JPG, PNG or WEBP image.");
    if (file.size > MAX_SIZE) return flash("error", "Picture must be 2 MB or smaller.");
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      // FormData only when a new picture was chosen, plain JSON otherwise
      let body = form;
      if (photo) {
        const fd = new FormData();
        Object.entries(form).forEach(([key, value]) => fd.append(key, value));
        fd.append("profile_pic", photo);
        body = fd;
      }
      const data = await updateMyProfile(body);
      setProfile(data.user);
      updateUser(data.user);
      setPhoto(null);
      if (fileRef.current) fileRef.current.value = "";
      setPreview("");
      flash("ok", "Profile saved.");
    } catch (err) {
      flash("error", getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await changeMyPassword(pw);
      setPw({ current_password: "", new_password: "" });
      flash("ok", data.message);
    } catch (err) {
      flash("error", getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const removeAccount = async (e) => {
    e.preventDefault();
    if (!window.confirm("Delete your account and every post you made? This cannot be undone.")) return;
    setBusy(true);
    try {
      await deleteMyAccount(confirmDelete);
      await logout();
      navigate("/");
    } catch (err) {
      flash("error", getErrorMessage(err));
      setBusy(false);
    }
  };

  const shown = profile || user;

  return (
    <div className="page">
      <h1 className="page-title">My profile</h1>
      <p className="muted">Your account details, picture and password.</p>

      {notice.text && <div className={`notice notice-${notice.kind}`}>{notice.text}</div>}

      <div className="profile-grid">
        {/* --- card 1: identity + edit form --- */}
        <section className="panel profile-card">
          <div className="profile-avatar">
            {preview || shown.profile_pic ? (
              <img src={preview || shown.profile_pic} alt={shown.name} />
            ) : (
              <span className="avatar-letter big">{shown.name[0].toUpperCase()}</span>
            )}
            <button type="button" className="btn btn-small btn-outline" onClick={() => fileRef.current && fileRef.current.click()}>
              Change photo
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onPhoto}
              hidden
            />
            {photo && <small className="muted">New photo selected: {photo.name}</small>}
          </div>

          <ul className="profile-facts">
            <li><span>Role</span><strong className={`badge badge-${shown.role}`}>{shown.role}</strong></li>
            <li><span>Helper points</span><strong>{shown.points}</strong></li>
            <li><span>Member since</span><strong>{formatDateTime(shown.created_at)}</strong></li>
          </ul>

          <form onSubmit={saveProfile} className="stack-form">
            <label>
              Full name
              <input name="name" value={form.name} onChange={onChange} minLength={2} maxLength={60} required />
            </label>
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={onChange} required />
            </label>
            <div className="row">
              <label>
                Room no.
                <input name="room_no" value={form.room_no} onChange={onChange} maxLength={10} placeholder="B-204" />
              </label>
              <label>
                Phone
                <input name="phone" value={form.phone} onChange={onChange} placeholder="98XXXXXXXX" />
              </label>
            </div>
            <button className="btn" disabled={busy}>{busy ? "Saving..." : "Save profile"}</button>
          </form>
        </section>

        {/* --- card 2: password + danger zone --- */}
        <div className="profile-side">
          <section className="panel">
            <h2>Change password</h2>
            <form onSubmit={savePassword} className="stack-form">
              <label>
                Current password
                <input
                  type="password"
                  value={pw.current_password}
                  onChange={(e) => setPw({ ...pw, current_password: e.target.value })}
                  autoComplete="current-password"
                  required
                />
              </label>
              <label>
                New password
                <input
                  type="password"
                  value={pw.new_password}
                  onChange={(e) => setPw({ ...pw, new_password: e.target.value })}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </label>
              <button className="btn btn-navy" disabled={busy}>Update password</button>
            </form>
          </section>

          <section className="panel panel-danger">
            <h2>Delete account</h2>
            <p className="muted">
              Removes your profile, your picture and all your posts. Type your password to confirm.
            </p>
            <form onSubmit={removeAccount} className="stack-form">
              <label>
                Your password
                <input
                  type="password"
                  value={confirmDelete}
                  onChange={(e) => setConfirmDelete(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </label>
              <button className="btn btn-danger" disabled={busy}>Delete my account</button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
