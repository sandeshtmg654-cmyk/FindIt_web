import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import hero from "../assets/hero.svg";

const steps = [
  { n: 1, title: "Post", text: "Report a lost or found item with a photo and your hostel zone." },
  { n: 2, title: "Prove", text: "Owners answer a secret question that only the real owner knows." },
  { n: 3, title: "Match", text: "New found posts automatically suggest similar lost posts." },
  { n: 4, title: "Reunite", text: "Get your item back directly or through the warden desk." },
];

const features = [
  { title: "Secret proof question", text: "A wrong answer never unlocks contact details." },
  { title: "Hidden contact", text: "Phone numbers stay private until proof or warden approval." },
  { title: "Hostel zones", text: "Search by Block A, B, C, Mess, Laundry, Terrace and more." },
  { title: "Urgent items first", text: "Room keys, IDs, laptops and ATM cards are listed on top." },
  { title: "Warden handover desk", text: "Finders can leave items at reception for safe collection." },
  { title: "Helper points", text: "Honest helpers earn points and badges. No money involved." },
];

const zones = ["Block A", "Block B", "Block C", "Mess", "Common room", "Corridor/stairs", "Laundry", "Terrace", "Reception"];

export default function Landing() {
  const { user } = useAuth();

  return (
    <>
      {/* two-column hero: the words on the left, the notice board on the right */}
      <section className="hero-split">
        <div className="hero-copy">
          <span className="kicker">Lost &amp; found, hostel edition</span>
          <h1>Lost something in the hostel?</h1>
          <p className="hero-tagline">
            Post it, prove it, match it, reunite. No more shouting down the corridor
            or digging through buried WhatsApp messages.
          </p>
          <div className="hero-actions">
            {user ? (
              <Link to="/dashboard" className="btn btn-inline">Go to dashboard</Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-inline">Get started free</Link>
                <Link to="/login" className="btn btn-inline btn-outline">Log in</Link>
              </>
            )}
            <Link to="/about" className="btn btn-inline btn-plain">How it works &rarr;</Link>
          </div>
          <ul className="hero-stats">
            <li><strong>9</strong><span>hostel zones</span></li>
            <li><strong>24h</strong><span>warden desk</span></li>
            <li><strong>0</strong><span>rupees involved</span></li>
          </ul>
        </div>
        <img className="hero-art" src={hero} alt="A hostel notice board covered with lost and found notes" />
      </section>

      <section>
        <h2 className="section-title">How it works</h2>
        <div className="grid grid-4">
          {steps.map((s) => (
            <div className="tile tile-step" key={s.n}>
              <span className="step">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="section-title">Built for hostel life</h2>
        <div className="grid grid-3">
          {features.map((f) => (
            <div className="tile" key={f.title}>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="section-title">Search by hostel zone</h2>
        <div className="chips">
          {zones.map((z) => <span className="chip" key={z}>{z}</span>)}
        </div>
      </section>

      {!user && (
        <section className="cta">
          <h2>Ready to find your things?</h2>
          <p>One account, one photo, and your items start finding their way home.</p>
          <Link to="/register" className="btn btn-inline">Create a free account</Link>
        </section>
      )}
    </>
  );
}
