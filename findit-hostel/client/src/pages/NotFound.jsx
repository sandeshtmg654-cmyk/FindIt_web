import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="card center">
      <h2>Page not found</h2>
      <p className="muted">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-inline">Back to home</Link>
    </div>
  );
}
