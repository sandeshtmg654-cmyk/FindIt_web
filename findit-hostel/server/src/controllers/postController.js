const Post = require("../models/Post");

const getUserId = (req) => String(req.user._id || req.user.id);

const handleError = (err, res, next) => {
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: errors[0], errors });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid post id" });
  }
  return next(err);
};

const createPost = async (req, res, next) => {

  try {
    const { type, title, description, category, zone, is_urgent, event_date } = req.body;
    const post = await Post.create({
      type,
      title,
      description,
      category,
      zone,
      is_urgent,
      event_date,
      user: getUserId(req),
    });
    res.status(201).json({ message: "Post created", post });
  } catch (err) {
    handleError(err, res, next);
  }

};

const getPosts = async (req, res, next) => {
  try {
    const { type, zone, category, status, q } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (zone) filter.zone = zone;
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ];
    }

    const posts = await Post.find(filter)
      .populate("user", "name")
      .sort({ is_urgent: -1, created_at: -1 });
    res.json({ count: posts.length, posts });
  } catch (err) {
    handleError(err, res, next);
  }
};

const getMyPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ user: getUserId(req) }).sort({ created_at: -1 });
    res.json({ count: posts.length, posts });
  } catch (err) {
    handleError(err, res, next);
  }

};

const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate("user", "name");
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json({ post });
  } catch (err) {
    handleError(err, res, next);
  }
};

const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });


    const isOwner = String(post.user) === getUserId(req);
    const isWarden = req.user.role === "warden";
    if (!isOwner && !isWarden) {
      return res.status(403).json({ message: "You can only edit your own post" });
    }

    const allowed = ["title", "description", "category", "zone", "is_urgent", "status", "event_date"];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) post[field] = req.body[field];
    });

    await post.save();
    res.json({ message: "Post updated", post });
  } catch (err) {
    handleError(err, res, next);

  }
};

const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const isOwner = String(post.user) === getUserId(req);
    const isWarden = req.user.role === "warden";
    if (!isOwner && !isWarden) {
      return res.status(403).json({ message: "You can only delete your own post" });
    }

    await post.deleteOne();
    res.json({ message: "Post deleted" });

  } catch (err) {
    handleError(err, res, next);
  }
};

module.exports = { createPost, getPosts, getMyPosts, getPostById, updatePost, deletePost };