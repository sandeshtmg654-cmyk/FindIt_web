import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import logo from "../assets/logo.svg";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  const handleLogout = async () => {
    close();
    await logout();
    navigate("/");
  };

  const canPost = user && user.role !== "reception";
  const isAdmin = user && user.role === "warden";
  const avatar = user && user.profile_pic;

  return (
    <header className="navbar">
      <Link to="/" className="brand" onClick={close}>
        <img src={logo} alt="" width="34" height="34" />
        <span>FindIt Hostel</span>
      </Link>

      {/* burger button only shows on small screens */}
      <button
        className={`nav-toggle ${open ? "is-open" : ""}`}
        aria-label="Toggle menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span /><span /><span />
      </button>

      <nav className={`nav-links ${open ? "is-open" : ""}`}>
        <NavLink to="/about" onClick={close}>About</NavLink>
        <NavLink to="/terms" onClick={close}>Terms</NavLink>

        {user ? (
          <>
            <NavLink to="/dashboard" onClick={close}>Dashboard</NavLink>
            <NavLink to="/posts" end onClick={close}>All Posts</NavLink>
            {canPost && <NavLink to="/my-posts" onClick={close}>My Posts</NavLink>}
            {isAdmin && <NavLink to="/admin" onClick={close}>Admin</NavLink>}
            {canPost && (
              <Link to="/posts/new" className="btn btn-nav" onClick={close}>+ New Post</Link>
            )}

            <Link to="/profile" className="nav-avatar" onClick={close} title="My profile">
              {avatar ? <img src={avatar} alt="" /> : <span className="avatar-letter">{user.name[0].toUpperCase()}</span>}
              <span className="nav-avatar-name">{user.name.split(" ")[0]}</span>
            </Link>

            <button className="btn btn-nav btn-ghost" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login" onClick={close}>Log in</NavLink>
            <Link to="/register" className="btn btn-nav" onClick={close}>Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
