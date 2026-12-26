import { Link } from "react-router-dom";
import notFoundArt from "../assets/not-found.svg";

export default function NotFound() {
  return (
    <section className="nf-split">
      <div className="nf-copy">
        <span className="kicker">Error 404</span>
        <h1>This notice fell off the board</h1>
        <p className="muted">
          The page you are looking for does not exist — maybe it was resolved, renamed or
          never pinned in the first place.
        </p>
        <div className="hero-actions">
          <Link to="/" className="btn btn-inline">
            Back to home
          </Link>
          <Link to="/posts" className="btn btn-inline btn-outline">
            Browse the board
          </Link>
        </div>
      </div>
      <div className="nf-art">
        <img src={notFoundArt} alt="A notice board with a missing poster and a magnifying glass" />
      </div>
    </section>
  );
}
