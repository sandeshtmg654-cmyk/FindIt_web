import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { getAllUsers } from "../services/authService.js";
import { formatDateTime } from "../utils/formatDate.js";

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

  return (
    <>
      <h1 className="page-title">Welcome, {user.name.split(" ")[0]}</h1>
      <p className="muted">Here are the details of your FindIt Hostel account.</p>

      <div className="grid grid-3 dash">
        {details.map(([label, value]) => (
          <div className="stat" key={label}>
            <span className="stat-label">{label}</span>
            <span className="stat-value">{value}</span>
          </div>
        ))}
      </div>

      <div className="tile note">
        <strong>What is next?</strong> Posting Lost and Found items, hostel zones and search will appear here in the next sprints.
      </div>

      {user.role === "warden" && (
        <section className="table-box">
          <h2>All users ({users.length})</h2>
          {usersError && <div className="error">{usersError}</div>}
          <div className="table-scroll">
            <table>
              <thead>
                <tr><th>Name</th><th>Email</th><th>Role</th><th>Room</th><th>Created</th></tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id || u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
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
