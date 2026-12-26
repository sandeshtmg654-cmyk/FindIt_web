import { Link } from "react-router-dom";
import about from "../assets/about.svg";

const values = [
  {
    title: "Run by students, for students",
    text: "FindIt Hostel started as a class project and is maintained by the hostel IT team. Every feature is shaped by what hostellers actually lose and find.",
  },
  {
    title: "Privacy comes first",
    text: "Phone numbers stay hidden until a claim is verified. Your profile picture proves you are a real resident, not a bot.",
  },
  {
    title: "No money, only honesty",
    text: "There is no buying or selling here. Helper points simply recognise the people who return things.",
  },
];

const roles = [
  { name: "Hosteller", text: "Reports lost or found items, answers the proof question and earns points." },
  { name: "Warden (admin)", text: "Reviews the board, manages accounts and runs the handover desk." },
  { name: "Reception", text: "Keeps the desk log and helps with pickups. Cannot post on the board." },
];

export default function About() {
  return (
    <div className="page">
      <section className="about-hero">
        <div className="about-hero-text">
          <h1>The hostel that finds things</h1>
          <p className="lead">
            A corridor full of people, a lost ID card, three WhatsApp groups and still no answer.
            FindIt Hostel turns that chaos into one clear board for the whole hostel.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-inline">Join the board</Link>
            <Link to="/posts" className="btn btn-inline btn-outline">See the posts</Link>
          </div>
        </div>
        <img className="about-hero-img" src={about} alt="Warden handing a lost wallet back to a student" />
      </section>

      <section>
        <h2 className="section-title">What we believe</h2>
        <div className="grid grid-3">
          {values.map((v) => (
            <div className="tile" key={v.title}>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="section-title">Who does what</h2>
        <div className="grid grid-3">
          {roles.map((r) => (
            <div className="tile tile-role" key={r.name}>
              <h3>{r.name}</h3>
              <p>{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta">
        <h2>Lost something right now?</h2>
        <p>Post it before the corridor sweep. It takes a minute and a photo.</p>
        <Link to="/register" className="btn btn-inline">Create a free account</Link>
      </section>
    </div>
  );
}
