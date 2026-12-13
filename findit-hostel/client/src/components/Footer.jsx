import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <span>FindIt Hostel: post, prove, match, reunite.</span>
      <Link to="/terms">Terms and Conditions</Link>
    </footer>
  );
}
