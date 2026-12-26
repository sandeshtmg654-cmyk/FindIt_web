const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const Post = require("../models/Post");
const { removeFile } = require("../middleware/upload");

// Fields anyone may read about themselves or about other users
const PUBLIC_FIELDS = "name email room_no phone role points profile_pic created_at updated_at";

function publicUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    room_no: u.room_no,
    phone: u.phone,
    role: u.role,
    points: u.points,
    profile_pic: u.profile_pic || "",
    created_at: u.created_at,
    updated_at: u.updated_at,
  };
}

const isValidId = (id) => mongoose.isValidObjectId(id);

// Removes an uploaded file from disk when the picture is replaced or the account goes away
function cleanPicture(profilePic) {
  if (profilePic && profilePic.startsWith("/uploads/")) removeFile(profilePic);
}

// Deletes every post (and its image) that belongs to a user
async function deleteUserPosts(userId) {
  const posts = await Post.find({ user: userId }).select("image");
  await Post.deleteMany({ user: userId });
  posts.forEach((p) => cleanPicture(p.image));
}

// ---------------------------------------------------------------------------
// User side - a user manages their own account
// ---------------------------------------------------------------------------

// GET /api/users/me
async function getMe(req, res) {
  const user = await User.findById(req.user._id).select(PUBLIC_FIELDS);
  res.json({ user: publicUser(user) });
}

// PUT /api/users/me  (multipart/form-data when a new picture is sent)
async function updateMe(req, res) {
  const user = await User.findById(req.user._id);
  if (!user) return res.status(401).json({ message: "Account no longer exists." });

  const { name, email, room_no, phone } = req.body || {};

  if (email !== undefined) {
    const cleanEmail = email.trim().toLowerCase();
    const taken = await User.findOne({ email: cleanEmail, _id: { $ne: user._id } });
    if (taken) return res.status(409).json({ message: "This email is already in use." });
    user.email = cleanEmail;
  }
  if (name !== undefined) user.name = name.trim();
  if (room_no !== undefined) user.room_no = room_no;
  if (phone !== undefined) user.phone = phone;

  if (req.file) {
    cleanPicture(user.profile_pic);
    user.profile_pic = `/uploads/avatars/${req.file.filename}`;
  }

  await user.save();
  res.json({ message: "Profile updated.", user: publicUser(user) });
}

// PUT /api/users/me/password
async function changePassword(req, res) {
  const { current_password, new_password } = req.body || {};

  const user = await User.findById(req.user._id).select("+password_hash");
  const ok = await bcrypt.compare(current_password, user.password_hash);
  if (!ok) return res.status(401).json({ message: "Current password is incorrect." });

  user.password_hash = await bcrypt.hash(new_password, 10);
  await user.save();
  res.json({ message: "Password changed." });
}

// DELETE /api/users/me  - the user closes their own account
async function deleteMe(req, res) {
  const { current_password } = req.body || {};

  const user = await User.findById(req.user._id).select("+password_hash");
  if (!user) return res.status(401).json({ message: "Account no longer exists." });

  const ok = await bcrypt.compare(current_password || "", user.password_hash);
  if (!ok) return res.status(401).json({ message: "Password is incorrect." });

  await deleteUserPosts(user._id);
  cleanPicture(user.profile_pic);
  await user.deleteOne();

  res.clearCookie("token");
  res.json({ message: "Account deleted." });
}

// ---------------------------------------------------------------------------
// Admin (warden) side - the warden manages every account
// ---------------------------------------------------------------------------

// GET /api/users  (warden only)
async function listUsers(req, res) {
  const users = await User.find().select(PUBLIC_FIELDS).sort({ created_at: -1 });
  res.json({ count: users.length, users: users.map(publicUser) });
}

// GET /api/users/:id  (warden only)
async function getUser(req, res) {
  if (!isValidId(req.params.id)) return res.status(400).json({ message: "Invalid user id." });

  const user = await User.findById(req.params.id).select(PUBLIC_FIELDS);
  if (!user) return res.status(404).json({ message: "User not found." });

  const posts = await Post.find({ user: user._id }).sort({ created_at: -1 }).limit(50);
  res.json({ user: publicUser(user), posts });
}

// PUT /api/users/:id  (warden only)
async function updateUser(req, res) {
  if (!isValidId(req.params.id)) return res.status(400).json({ message: "Invalid user id." });

  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found." });

  const { name, email, room_no, phone, role, points } = req.body || {};

  if (email !== undefined) {
    const cleanEmail = email.trim().toLowerCase();
    const taken = await User.findOne({ email: cleanEmail, _id: { $ne: user._id } });
    if (taken) return res.status(409).json({ message: "This email is already in use." });
    user.email = cleanEmail;
  }
  if (name !== undefined) user.name = name.trim();
  if (room_no !== undefined) user.room_no = room_no;
  if (phone !== undefined) user.phone = phone;
  if (role !== undefined) user.role = role;
  if (points !== undefined) user.points = points;

  if (req.file) {
    cleanPicture(user.profile_pic);
    user.profile_pic = `/uploads/avatars/${req.file.filename}`;
  }

  await user.save();
  res.json({ message: "User updated.", user: publicUser(user) });
}

// DELETE /api/users/:id  (warden only)
async function deleteUser(req, res) {
  if (!isValidId(req.params.id)) return res.status(400).json({ message: "Invalid user id." });

  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found." });

  await deleteUserPosts(user._id);
  cleanPicture(user.profile_pic);
  await user.deleteOne();

  res.json({ message: "User and their posts deleted." });
}

module.exports = {
  getMe,
  updateMe,
  changePassword,
  deleteMe,
  listUsers,
  getUser,
  updateUser,
  deleteUser,
};
