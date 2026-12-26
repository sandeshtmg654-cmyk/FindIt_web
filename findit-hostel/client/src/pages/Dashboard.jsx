import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getAllUsers } from "../services/userService.js";
import { formatDateTime } from "../utils/formatDate.js";
import banner from "../assets/dashboard-banner.svg";

export default function Dashboard() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [usersError, setUsersError] = useState("");

  // Only wardens may call GET /api/users, so only they load this table
  useEffect(() => {
    if (user.role !== "warden") return;
    getAllUsers()
      .then((data) => setUsers(data.users))
      .catch((err) => setUsersError(err.message));
  }, [user.role]);

  const details = [
    ["Name", user.name],
    ["Role", <span className={`badge badge-${user.role}`} key="role">{user.role}</span>],
    ["Account created", formatDateTime(user.created_at)],
    ["Email", user.email],
    ["Room no.", user.room_no || "-"],
    ["Helper points", user.points],
  ];

  const quickLinks = [
    { to: "/posts", label: "Browse the board", text: "Search every lost and found post." },
    { to: "/my-posts", label: "My posts", text: "Edit, resolve or delete what you reported." },
    { to: "/profile", label: "My profile", text: "Change your photo, details or password." },
  ];

  return (
    <>
      <section className="dash-banner">
        <img src={banner} alt="" />
        <div className="dash-banner-copy">
          <h1>Welcome back, {user.name.split(" ")[0]}</h1>
          <p>Here is your FindIt Hostel account at a glance.</p>
        </div>
      </section>

      <div className="dash-me">
        {user.profile_pic ? (
          <img className="dash-avatar" src={user.profile_pic} alt={user.name} />
        ) : (
          <span className="avatar-letter big">{user.name[0].toUpperCase()}</span>
        )}
        <div>
          <strong>{user.name}</strong>
          <span className="muted">{user.email}</span>
        </div>
        <Link to="/profile" className="btn btn-small btn-navy btn-inline-label">Edit profile</Link>
      </div>

      <div className="grid grid-3 dash">
        {details.map(([label, value]) => (
          <div className="stat" key={label}>
            <span className="stat-label">{label}</span>
            <span className="stat-value">{value}</span>
          </div>
        ))}
      </div>

      <section>
        <h2 className="section-title">Jump back in</h2>
        <div className="grid grid-3">
          {quickLinks.map((q) => (
            <Link to={q.to} className="tile tile-link" key={q.to}>
              <h3>{q.label} &rarr;</h3>
              <p>{q.text}</p>
            </Link>
          ))}
        </div>
      </section>

      {user.role === "warden" && (
        <section className="table-box">
          <div className="table-head">
            <h2>All users ({users.length})</h2>
            <Link to="/admin" className="btn btn-small btn-navy btn-inline-label">Open admin panel</Link>
          </div>
          {usersError && <div className="error">{usersError}</div>}
          <div className="table-scroll">
            <table>
              <thead>
                <tr><th>Name</th><th>Email</th><th>Role</th><th>Room</th><th>Created</th></tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                    <td>{u.room_no || "-"}</td>
                    <td>{formatDateTime(u.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
