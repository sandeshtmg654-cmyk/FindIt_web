import { useEffect, useState } from "react";
import {
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
} from "../services/userService.js";
import getErrorMessage from "../utils/getErrorMessage.js";
import { formatDateTime } from "../utils/formatDate.js";

const ROLES = ["hosteller", "warden", "reception"];
const MAX_SIZE = 2 * 1024 * 1024;

const blank = { name: "", email: "", room_no: "", phone: "", role: "hosteller", points: 0 };

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ kind: "", text: "" });

  // editor state
  const [editing, setEditing] = useState(null); // user being edited
  const [form, setForm] = useState(blank);
  const [postCount, setPostCount] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);

  const flash = (kind, text) => {
    setNotice({ kind, text });
    window.setTimeout(() => setNotice({ kind: "", text: "" }), 4000);
  };

  const load = async () => {
    try {
      const data = await getAllUsers();
      setUsers(data.users);
    } catch (err) {
      flash("error", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.room_no || "").toLowerCase().includes(q) ||
      u.role.includes(q)
    );
  });

  const openEdit = async (u) => {
    setEditing(u);
    setForm({
      name: u.name,
      email: u.email,
      room_no: u.room_no || "",
      phone: u.phone || "",
      role: u.role,
      points: u.points || 0,
    });
    setPhoto(null);
    setPostCount(null);
    try {
      const data = await getUserById(u.id);
      setPostCount(data.posts.length);
    } catch {
      setPostCount("-");
    }
  };

  const closeEdit = () => {
    setEditing(null);
    setPhoto(null);
    setPostCount(null);
  };

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onPhoto = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return flash("error", "Picture must be JPG, PNG or WEBP.");
    if (file.size > MAX_SIZE) return flash("error", "Picture must be 2 MB or smaller.");
    setPhoto(file);
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      let body = { ...form, points: Number(form.points) };
      if (photo) {
        const fd = new FormData();
        Object.entries(body).forEach(([key, value]) => fd.append(key, value));
        fd.append("profile_pic", photo);
        body = fd;
      }
      const data = await updateUserById(editing.id, body);
      setUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
      flash("ok", `${data.user.name} updated.`);
      closeEdit();
    } catch (err) {
      flash("error", getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name} and all of their posts? This cannot be undone.`)) return;
    try {
      const data = await deleteUserById(u.id);
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
      if (editing && editing.id === u.id) closeEdit();
      flash("ok", data.message);
    } catch (err) {
      flash("error", getErrorMessage(err));
    }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Admin panel</h1>
          <p className="muted">Manage every hostel account: create is done through registration, here you read, update and delete.</p>
        </div>
        <span className="count-pill">{users.length} accounts</span>
      </div>

      {notice.text && <div className={`notice notice-${notice.kind}`}>{notice.text}</div>}

      <div className="admin-toolbar">
        <input
          className="search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email, room or role..."
        />
      </div>

      {loading && <p>Loading accounts...</p>}

      {!loading && (
        <div className="table-box">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Room</th>
                  <th>Points</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td>
                      {u.profile_pic ? (
                        <img className="row-avatar" src={u.profile_pic} alt="" />
                      ) : (
                        <span className="avatar-letter small">{u.name[0].toUpperCase()}</span>
                      )}
                    </td>
                    <td className="cell-strong">{u.name}</td>
                    <td>{u.email}</td>
                    <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                    <td>{u.room_no || "-"}</td>
                    <td>{u.points}</td>
                    <td>{formatDateTime(u.created_at)}</td>
                    <td className="cell-actions">
                      <button className="btn btn-small btn-navy" onClick={() => openEdit(u)}>Edit</button>
                      <button className="btn btn-small btn-red" onClick={() => remove(u)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan="8" className="center muted">No accounts match "{query}".</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- edit dialog --- */}
      {editing && (
        <div className="modal-backdrop" onClick={closeEdit}>
          <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>Edit {editing.name}</h2>
              <button className="modal-x" aria-label="Close" onClick={closeEdit}>×</button>
            </div>

            <div className="modal-user">
              {editing.profile_pic ? (
                <img src={photo ? URL.createObjectURL(photo) : editing.profile_pic} alt="" />
              ) : (
                <span className="avatar-letter">{editing.name[0].toUpperCase()}</span>
              )}
              <div>
                <label className="btn btn-small btn-outline btn-inline-label">
                  {photo ? photo.name : "Upload new picture"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPhoto} hidden />
                </label>
                <small className="muted">Posts made: {postCount === null ? "..." : postCount}</small>
              </div>
            </div>

            <form onSubmit={save} className="stack-form">
              <div className="row">
                <label>
                  Name
                  <input name="name" value={form.name} onChange={onChange} minLength={2} maxLength={60} required />
                </label>
                <label>
                  Email
                  <input name="email" type="email" value={form.email} onChange={onChange} required />
                </label>
              </div>
              <div className="row">
                <label>
                  Room no.
                  <input name="room_no" value={form.room_no} onChange={onChange} maxLength={10} />
                </label>
                <label>
                  Phone
                  <input name="phone" value={form.phone} onChange={onChange} />
                </label>
              </div>
              <div className="row">
                <label>
                  Role
                  <select name="role" value={form.role} onChange={onChange}>
                    {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </label>
                <label>
                  Helper points
                  <input name="points" type="number" min="0" value={form.points} onChange={onChange} />
                </label>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-small btn-outline btn-inline-label" onClick={closeEdit}>Cancel</button>
                <button className="btn btn-small btn-navy btn-inline-label" disabled={busy}>
                  {busy ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
