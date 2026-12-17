// Quick automatic check of the Sprint 1 API. Start the server first (npm run dev), then run: npm test
const BASE = process.env.BASE_URL || "http://localhost:5000";
let passed = 0;
let failed = 0;

function check(name, condition) {
  if (condition) { passed++; console.log("  PASS", name); }
  else { failed++; console.log("  FAIL", name); }
}

async function call(method, path, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  let data = {};
  try { data = await res.json(); } catch { /* no body */ }
  return { status: res.status, data };
}

(async () => {
  const email = `test${Date.now()}@hostel.com`;
  const user = { name: "Ram Shrestha", email, password: "Secret@123", room_no: "B-204" };

  console.log("Health");
  let r = await call("GET", "/api/health");
  check("GET /api/health returns 200", r.status === 200);

  console.log("Protected route without a token");
  r = await call("GET", "/api/auth/me");
  check("GET /api/auth/me without token returns 401", r.status === 401);

  console.log("Register");
  r = await call("POST", "/api/auth/register", user);
  check("register returns 201", r.status === 201);
  check("new user role is hosteller", r.data.user && r.data.user.role === "hosteller");
  check("password hash is never returned", r.data.user && !("password_hash" in r.data.user));
  check("created_at date is returned", r.data.user && !isNaN(Date.parse(r.data.user.created_at)));
  const token = r.data.token;

  r = await call("POST", "/api/auth/register", user);
  check("duplicate email returns 409", r.status === 409);

  r = await call("POST", "/api/auth/register", { ...user, email: "x@y.com", password: "123" });
  check("short password returns 400", r.status === 400);

  r = await call("POST", "/api/auth/register", { ...user, email: "not-an-email" });
  check("bad email returns 400", r.status === 400);

  r = await call("POST", "/api/auth/register", { ...user, email: `role${Date.now()}@hostel.com`, role: "warden" });
  check("cannot register yourself as warden", r.data.user && r.data.user.role === "hosteller");

  console.log("Login");
  r = await call("POST", "/api/auth/login", { email, password: "wrong-password" });
  check("wrong password returns 401", r.status === 401);

  r = await call("POST", "/api/auth/login", { email, password: user.password });
  check("login returns 200 and a token", r.status === 200 && !!r.data.token);

  console.log("Protected routes");
  r = await call("GET", "/api/auth/me", null, token);
  check("GET /api/auth/me with token returns 200", r.status === 200 && r.data.user.email === email);
  check("me returns role and created_at", r.data.user.role === "hosteller" && !isNaN(Date.parse(r.data.user.created_at)));

  r = await call("GET", "/api/users", null, token);
  check("hosteller cannot list users (403)", r.status === 403);

  // Optional: only runs if the warden account was created with npm run seed:warden
  const w = await call("POST", "/api/auth/login", { email: "warden@findit.local", password: "Warden@12345" });
  if (w.status === 200) {
    r = await call("GET", "/api/users", null, w.data.token);
    check("warden can list users (200)", r.status === 200 && Array.isArray(r.data.users));
  } else {
    console.log("  SKIP warden check (run npm run seed:warden first)");
  }

  console.log("Bad JSON");
  const bad = await fetch(BASE + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{ not json" });
  check("broken JSON returns 400 (not 500)", bad.status === 400);

  console.log("Logout");
  r = await call("POST", "/api/auth/logout");
  check("logout returns 200", r.status === 200);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
