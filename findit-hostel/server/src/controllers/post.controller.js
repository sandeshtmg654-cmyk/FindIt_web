const mongoose = require("mongoose");
const Post = require("../models/Post");

const EDITABLE_FIELDS = ["type", "title", "description", "category", "zone", "is_urgent", "status", "event_date"];

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const canModify = (post, user) => user.role === "warden" || post.user.equals(user._id);

async function createPost(req, res) {
  const { type, title, description, category, zone, is_urgent, event_date } = req.body;
  const post = await Post.create({
    type,
    title,
    description,
    category,
    zone,
    is_urgent,
    event_date,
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
    .populate("user", "name room_no")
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
  const post = await Post.findById(req.params.id).populate("user", "name room_no");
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
  res.json({ message: "Post deleted." });
}

module.exports = { createPost, listPosts, myPosts, getPost, updatePost, deletePost };