const User = require("../models/User");

// GET /api/users  (warden only)
async function listUsers(req, res) {
  const users = await User.find().select("name email room_no role points created_at").sort({ created_at: -1 });
  res.json({ count: users.length, users });
}

module.exports = { listUsers };
