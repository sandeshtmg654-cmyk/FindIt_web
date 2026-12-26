const mongoose = require("mongoose");
const Post = require("../models/Post");
const { removeFile } = require("../middleware/upload");

const EDITABLE_FIELDS = ["type", "title", "description", "category", "zone", "is_urgent", "status", "event_date"];

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// multipart/form-data sends booleans as "true"/"false" strings
const asBool = (value) => value === true || value === "true";

const canModify = (post, user) => user.role === "warden" || post.user.equals(user._id);

// Uploaded photos live in /uploads/posts, so deleting a post or replacing a
// photo must also remove the old file from disk
function cleanImage(image) {
  if (image && image.startsWith("/uploads/")) removeFile(image);
}

async function createPost(req, res) {
  const { type, title, description, category, zone, is_urgent, event_date } = req.body;
  const post = await Post.create({
    type,
    title,
    description,
    category,
    zone,
    is_urgent: asBool(is_urgent),
    event_date,
    image: req.file ? `/uploads/posts/${req.file.filename}` : "",
    user: req.user._id,
  });
  res.status(201).json({ message: "Post created.", post });
}

async function listPosts(req, res) {
  const filter = {};
  for (const key of ["type", "zone", "category", "status"]) {
    if (typeof req.query[key] === "string" && req.query[key]) filter[key] = req.query[key];
  }
  if (typeof req.query.q === "string" && req.query.q.trim()) {
    filter.title = { $regex: escapeRegex(req.query.q.trim()), $options: "i" };
  }

  const posts = await Post.find(filter)
    .populate("user", "name room_no profile_pic")
    .sort({ is_urgent: -1, created_at: -1 })
    .limit(100);
  res.json({ count: posts.length, posts });
}

async function myPosts(req, res) {
  const posts = await Post.find({ user: req.user._id }).sort({ created_at: -1 });
  res.json({ count: posts.length, posts });
}

async function getPost(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid post id." });
  }
  const post = await Post.findById(req.params.id).populate("user", "name room_no profile_pic");
  if (!post) return res.status(404).json({ message: "Post not found." });
  res.json({ post });
}

async function updatePost(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid post id." });
  }
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found." });
  if (!canModify(post, req.user)) {
    return res.status(403).json({ message: "You can only edit your own posts." });
  }

  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined) post[field] = req.body[field];
  }
  if (req.body.is_urgent !== undefined) post.is_urgent = asBool(req.body.is_urgent);

  // A new photo replaces the old one
  if (req.file) {
    cleanImage(post.image);
    post.image = `/uploads/posts/${req.file.filename}`;
  }

  await post.save();
  res.json({ message: "Post updated.", post });
}

async function deletePost(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid post id." });
  }
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found." });
  if (!canModify(post, req.user)) {
    return res.status(403).json({ message: "You can only delete your own posts." });
  }

  await post.deleteOne();
  cleanImage(post.image);
  res.json({ message: "Post deleted." });
}

module.exports = { createPost, listPosts, myPosts, getPost, updatePost, deletePost };