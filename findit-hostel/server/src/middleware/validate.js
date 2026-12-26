// Checks the request body BEFORE it reaches the controller.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\- ]{7,15}$/;

function validateRegister(req, res, next) {
  const { name, email, password, phone, room_no } = req.body || {};

  // Hostellers must upload a profile picture (admins/wardens are seeded without one)
  if (!req.file) {
    return res.status(400).json({ message: "A profile picture is required (JPG, PNG or WEBP, max 2 MB)." });
  }
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60) {
    return res.status(400).json({ message: "Name must be 2 to 60 characters." });
  }
  if (typeof email !== "string" || !EMAIL_RE.test(email)) {
    return res.status(400).json({ message: "Please enter a valid email address." });
  }
  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters." });
  }
  if (phone && !PHONE_RE.test(phone)) {
    return res.status(400).json({ message: "Phone number format is not valid." });
  }
  if (room_no && String(room_no).length > 10) {
    return res.status(400).json({ message: "Room number is too long." });
  }
  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }
  next();
}

// PUT /api/users/me - a user edits their own profile (all fields optional)
function validateUpdateMe(req, res, next) {
  const { name, room_no, phone, email } = req.body || {};

  if (name !== undefined && (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60)) {
    return res.status(400).json({ message: "Name must be 2 to 60 characters." });
  }
  if (email !== undefined && (typeof email !== "string" || !EMAIL_RE.test(email))) {
    return res.status(400).json({ message: "Please enter a valid email address." });
  }
  if (phone !== undefined && phone !== "" && !PHONE_RE.test(phone)) {
    return res.status(400).json({ message: "Phone number format is not valid." });
  }
  if (room_no !== undefined && String(room_no).length > 10) {
    return res.status(400).json({ message: "Room number is too long." });
  }
  next();
}

// PUT /api/users/me/password
function validateChangePassword(req, res, next) {
  const { current_password, new_password } = req.body || {};
  if (typeof current_password !== "string" || !current_password) {
    return res.status(400).json({ message: "Current password is required." });
  }
  if (typeof new_password !== "string" || new_password.length < 8) {
    return res.status(400).json({ message: "New password must be at least 8 characters." });
  }
  next();
}

// PUT /api/users/:id - warden edits another user
function validateAdminUpdateUser(req, res, next) {
  const { name, role, points, room_no, phone } = req.body || {};
  const ROLES = ["hosteller", "warden", "reception"];

  if (name !== undefined && (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60)) {
    return res.status(400).json({ message: "Name must be 2 to 60 characters." });
  }
  if (role !== undefined && !ROLES.includes(role)) {
    return res.status(400).json({ message: "Role must be hosteller, warden or reception." });
  }
  if (points !== undefined && (typeof points !== "number" || points < 0)) {
    return res.status(400).json({ message: "Points must be a number of 0 or more." });
  }
  if (phone !== undefined && phone !== "" && !PHONE_RE.test(phone)) {
    return res.status(400).json({ message: "Phone number format is not valid." });
  }
  if (room_no !== undefined && String(room_no).length > 10) {
    return res.status(400).json({ message: "Room number is too long." });
  }
  next();
}

module.exports = {
  validateRegister,
  validateLogin,
  validateUpdateMe,
  validateChangePassword,
  validateAdminUpdateUser,
};
