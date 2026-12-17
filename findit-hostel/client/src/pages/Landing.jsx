import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const steps = [
  { n: 1, title: "Post", text: "Report a Lost or Found item with a photo and your hostel zone." },
  { n: 2, title: "Prove", text: "Owners answer a secret question that only the real owner knows." },
  { n: 3, title: "Match", text: "New Found posts automatically suggest similar Lost posts." },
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
      <section className="hero">
        <h1>Lost something in the hostel?<br /><span>Post, prove, match, reunite.</span></h1>
        <p>
          FindIt Hostel helps hostellers get back their IDs, wallets, keys and earphones.
          No more shouting in the corridor or buried WhatsApp posts.
        </p>
        <div className="hero-actions">
          {user ? (
            <Link to="/dashboard" className="btn btn-inline">Go to dashboard</Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-inline">Get started</Link>
              <Link to="/login" className="btn btn-inline btn-outline">Log in</Link>
            </>
          )}
        </div>
      </section>

      <section>
        <h2 className="section-title">How it works</h2>
        <div className="grid grid-4">
          {steps.map((s) => (
            <div className="tile" key={s.n}>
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
          <Link to="/register" className="btn btn-inline">Create a free account</Link>
        </section>
      )}
    </>
  );
}
