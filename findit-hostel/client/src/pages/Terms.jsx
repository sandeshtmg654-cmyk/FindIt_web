const sections = [
  {
    title: "1. Who can use FindIt Hostel",
    text: "FindIt Hostel is for residents of this hostel, the warden and the reception desk. By creating an account you confirm that the details you give are true.",
  },
  {
    title: "2. Your account",
    text: "Keep your password private. You are responsible for everything done through your account. Tell the warden if you think someone else has used it.",
  },
  {
    title: "3. Posting items",
    text: "Post only real Lost or Found items. Use clear photos and the correct hostel zone. Do not post spam, jokes, advertisements, or anything offensive or unrelated to lost and found.",
  },
  {
    title: "4. Secret proof question and claims",
    text: "When you post a Lost item you may set a secret question that only the owner can answer. Do not try to guess answers or claim items that are not yours. Wrong answers do not unlock contact details, and repeated wrong attempts may be limited.",
  },
  {
    title: "5. Privacy and contact details",
    text: "Your phone number stays hidden until a claim is verified by the proof question or approved by the owner or the warden. We use your details only to run this service and return lost items. We do not sell or share them.",
  },
  {
    title: "6. Warden handover desk",
    text: "A finder may leave an item at the reception desk. The item is handed over only after the claimant passes the proof check. The warden's decision is final in any dispute.",
  },
  {
    title: "7. Helper points and badges",
    text: "Points and badges recognise honest helpers. They have no cash value and cannot be exchanged for money or coupons. Points can be removed if a post is deleted as spam.",
  },
  {
    title: "8. Warden and admin actions",
    text: "The warden or admin may review, hide or delete posts, close spam, and view users and point logs to keep the service safe. Accounts that misuse the service may be restricted.",
  },
  {
    title: "9. No guarantee",
    text: "We help people connect but cannot promise that every item will be found or returned. Meet in public hostel areas or use the warden desk when handing over items.",
  },
  {
    title: "10. Changes",
    text: "These terms may change as the service grows. The latest version is always on this page.",
  },
];

export default function Terms() {
  return (
    <article className="card wide terms">
      <h1>Terms and Conditions</h1>
      <p className="muted">Last updated: December 2026. FindIt Hostel is a student project built for hostel use.</p>
      {sections.map((s) => (
        <section key={s.title}>
          <h3>{s.title}</h3>
          <p>{s.text}</p>
        </section>
      ))}
    </article>
  );
}
