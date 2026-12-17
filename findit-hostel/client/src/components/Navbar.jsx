import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import logo from "../assets/logo.svg";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const canPost = user && user.role !== "reception";

  return (

    <header className="navbar">
      <Link to="/" className="brand">
        <img src={logo} alt="" width="32" height="32" />
        <span>FindIt Hostel</span>
      </Link>
      <nav>
        <NavLink to="/terms">Terms</NavLink>
        {user ? (
          <>
            <NavLink to="/dashboard">Dashboard</NavLink>
            <NavLink to="/posts" end>All Posts</NavLink>
            {canPost && <NavLink to="/my-posts">My Posts</NavLink>}
            {canPost && (
              <Link to="/posts/new" className="btn btn-light">+ New Post</Link>
            )}
            <button className="btn btn-light" onClick={handleLogout}>Log out</button>

          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <Link to="/register" className="btn btn-light">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}