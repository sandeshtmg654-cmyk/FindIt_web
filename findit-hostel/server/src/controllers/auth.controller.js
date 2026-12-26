const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

function setTokenCookie(res, token) {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, room_no: u.room_no, phone: u.phone, role: u.role, points: u.points, profile_pic: u.profile_pic || "", created_at: u.created_at };
}

// POST /api/auth/register  (multipart/form-data with a "profile_pic" file)
async function register(req, res) {
  const { name, email, password, room_no, phone } = req.body || {};

  const cleanEmail = email.trim().toLowerCase();
  const exists = await User.findOne({ email: cleanEmail });
  if (exists) {
    return res.status(409).json({ message: "This email is already registered." });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  // Anyone who registers is a hosteller. Wardens are created by the seed script only.
  // Hostellers must upload a profile picture (checked by validateRegister).
  const user = await User.create({
    name: name.trim(),
    email: cleanEmail,
    password_hash: passwordHash,
    room_no: room_no || undefined,
    phone: phone || undefined,
    profile_pic: req.file ? `/uploads/avatars/${req.file.filename}` : "",
  });

  const token = signToken(user);
  setTokenCookie(res, token);
  res.status(201).json({ message: "Registration successful.", user: publicUser(user), token });
}

// POST /api/auth/login
async function login(req, res) {
  const { email, password } = req.body || {};

  // password_hash is hidden by default, so we ask for it with +password_hash
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password_hash");

  // Same message for both cases so nobody can find out which emails exist
  const ok = user && (await bcrypt.compare(password, user.password_hash));
  if (!ok) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const token = signToken(user);
  setTokenCookie(res, token);
  res.json({ message: "Login successful.", user: publicUser(user), token });
}

// POST /api/auth/logout
function logout(req, res) {
  res.clearCookie("token");
  res.json({ message: "Logged out successfully." });
}

// GET /api/auth/me
function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

module.exports = { register, login, logout, me };
