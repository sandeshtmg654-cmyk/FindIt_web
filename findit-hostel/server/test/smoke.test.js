// Quick automatic check of the API. Start the server first (npm run dev), then run: npm test
const BASE = process.env.BASE_URL || "http://localhost:5000";
let passed = 0;
let failed = 0;

// 1x1 transparent PNG, used as the sample profile picture / post photo
const TINY_PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

function check(name, condition) {
  if (condition) { passed++; console.log("  PASS", name); }
  else { failed++; console.log("  FAIL", name); }
}

async function call(method, path, body, token) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (body instanceof FormData) {
    // fetch sets the multipart boundary itself
    payload = body;
  } else if (body) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const res = await fetch(BASE + path, { method, headers, body: payload });
  let data = {};
  try { data = await res.json(); } catch { /* no body */ }
  return { status: res.status, data };
}

// Builds multipart bodies the way the browser does
function multipart(fields, fileField, fileName) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.append(key, value);
  if (fileField) {
    const bytes = Uint8Array.from(Buffer.from(TINY_PNG, "base64"));
    fd.append(fileField, new Blob([bytes], { type: "image/png" }), fileName || "sample.png");
  }
  return fd;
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

  console.log("Register (profile picture is mandatory)");
  r = await call("POST", "/api/auth/register", user);
  check("register without a profile picture returns 400", r.status === 400);

  r = await call("POST", "/api/auth/register", multipart(user, "profile_pic", "avatar.png"));
  check("register with a profile picture returns 201", r.status === 201);
  check("new user role is hosteller", r.data.user && r.data.user.role === "hosteller");
  check("password hash is never returned", r.data.user && !("password_hash" in r.data.user));
  check("profile picture path is stored", r.data.user && r.data.user.profile_pic.startsWith("/uploads/avatars/"));
  check("created_at date is returned", r.data.user && !isNaN(Date.parse(r.data.user.created_at)));
  const token = r.data.token;

  r = await call("POST", "/api/auth/register", multipart(user, "profile_pic"));
  check("duplicate email returns 409", r.status === 409);

  r = await call("POST", "/api/auth/register", multipart({ ...user, email: "x@y.com", password: "123" }, "profile_pic"));
  check("short password returns 400", r.status === 400);

  r = await call("POST", "/api/auth/register", multipart({ ...user, email: "not-an-email" }, "profile_pic"));
  check("bad email returns 400", r.status === 400);

  r = await call("POST", "/api/auth/register", multipart({ ...user, email: `role${Date.now()}@hostel.com`, role: "warden" }, "profile_pic"));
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

  r = await call("GET", "/api/users/me", null, token);
  check("GET /api/users/me returns own profile", r.status === 200 && r.data.user.email === email);
  check("own profile exposes profile picture", r.data.user.profile_pic.startsWith("/uploads/avatars/"));

  console.log("User profile CRUD");
  r = await call("PUT", "/api/users/me", { room_no: "C-101", phone: "9800000001" }, token);
  check("update own profile returns 200", r.status === 200 && r.data.user.room_no === "C-101");

  r = await call("PUT", "/api/users/me", { phone: "not-a-phone" }, token);
  check("invalid phone on profile update returns 400", r.status === 400);

  r = await call("PUT", "/api/users/me/password", { current_password: "wrong", new_password: "NewPass@123" }, token);
  check("wrong current password returns 401", r.status === 401);

  r = await call("PUT", "/api/users/me/password", { current_password: user.password, new_password: "NewPass@123" }, token);
  check("change password returns 200", r.status === 200);

  r = await call("POST", "/api/auth/login", { email, password: "NewPass@123" });
  check("login with the new password works", r.status === 200);

  console.log("Posts CRUD with photo upload");
  const postFields = { type: "lost", title: "Black wallet", description: "Near the mess", category: "Wallet", zone: "Mess", is_urgent: "true" };
  r = await call("POST", "/api/posts", multipart(postFields, "image", "wallet.png"), token);
  check("create post with a photo returns 201", r.status === 201);
  check("post photo path is stored", r.data.post && r.data.post.image.startsWith("/uploads/posts/"));
  const postId = r.data.post && r.data.post._id;

  r = await call("GET", "/api/posts/mine", null, token);
  check("GET /api/posts/mine returns own posts", r.status === 200 && r.data.count >= 1);

  r = await call("GET", `/api/posts/${postId}`, null, token);
  check("GET /api/posts/:id returns the post", r.status === 200 && r.data.post.title === "Black wallet");

  r = await call("PUT", `/api/posts/${postId}`, { title: "Black leather wallet" }, token);
  check("update own post returns 200", r.status === 200 && r.data.post.title === "Black leather wallet");

  r = await call("DELETE", `/api/posts/${postId}`, null, token);
  check("delete own post returns 200", r.status === 200);

  r = await call("GET", `/api/posts/${postId}`, null, token);
  check("deleted post is gone (404)", r.status === 404);

  // Optional: only runs if the warden account was created with npm run seed:warden
  const w = await call("POST", "/api/auth/login", { email: "warden@findit.local", password: "Warden@12345" });
  if (w.status === 200) {
    const wardenToken = w.data.token;

    console.log("Admin (warden) user CRUD");
    r = await call("GET", "/api/users", null, wardenToken);
    check("warden can list users (200)", r.status === 200 && Array.isArray(r.data.users));

    // create a throwaway account, then manage it like an admin
    const throwawayEmail = `throwaway${Date.now()}@hostel.com`;
    r = await call("POST", "/api/auth/register", multipart({ name: "Temp User", email: throwawayEmail, password: "Secret@123" }, "profile_pic"));
    check("create throwaway user returns 201", r.status === 201);
    const throwawayId = r.data.user.id;

    r = await call("GET", `/api/users/${throwawayId}`, null, wardenToken);
    check("warden can read one user with their posts", r.status === 200 && r.data.user.email === throwawayEmail && Array.isArray(r.data.posts));

    r = await call("PUT", `/api/users/${throwawayId}`, { role: "reception", points: 5 }, wardenToken);
    check("warden can update a user (role and points)", r.status === 200 && r.data.user.role === "reception" && r.data.user.points === 5);

    r = await call("PUT", `/api/users/${throwawayId}`, { points: -1 }, wardenToken);
    check("negative points are rejected (400)", r.status === 400);

    r = await call("GET", `/api/users/${throwawayId}`, null, token);
    check("hosteller cannot read another user (403)", r.status === 403);

    r = await call("DELETE", `/api/users/${throwawayId}`, null, wardenToken);
    check("warden can delete a user", r.status === 200);

    r = await call("GET", `/api/users/${throwawayId}`, null, wardenToken);
    check("deleted user is gone (404)", r.status === 404);
  } else {
    console.log("  SKIP warden checks (run npm run seed:warden first)");
  }

  console.log("Bad JSON");
  const bad = await fetch(BASE + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{ not json" });
  check("broken JSON returns 400 (not 500)", bad.status === 400);

  console.log("Close account");
  r = await call("DELETE", "/api/users/me", { current_password: "wrong-password" }, token);
  check("delete own account with wrong password returns 401", r.status === 401);

  r = await call("DELETE", "/api/users/me", { current_password: "NewPass@123" }, token);
  check("delete own account returns 200", r.status === 200);

  r = await call("GET", "/api/auth/me", null, token);
  check("deleted account cannot be used (401)", r.status === 401);

  console.log("Logout");
  r = await call("POST", "/api/auth/logout");
  check("logout returns 200", r.status === 200);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
