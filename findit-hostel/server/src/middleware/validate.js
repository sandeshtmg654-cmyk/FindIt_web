// Checks the request body BEFORE it reaches the controller.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\- ]{7,15}$/;

function validateRegister(req, res, next) {
  const { name, email, password, phone, room_no } = req.body || {};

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

module.exports = { validateRegister, validateLogin };
