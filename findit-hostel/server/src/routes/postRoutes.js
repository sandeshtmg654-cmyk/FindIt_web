const express = require("express");
const { protect, authorizeRoles } = require("../middleware/auth");
const {
  createPost,
  getPosts,
  getMyPosts,
  getPostById,
  updatePost,
  deletePost,
} = require("../controllers/postController");

const router = express.Router();

router.get("/", protect, getPosts);
router.get("/mine", protect, getMyPosts);
router.get("/:id", protect, getPostById);


router.post("/", protect, authorizeRoles("hosteller", "warden"), createPost);
router.put("/:id", protect, authorizeRoles("hosteller", "warden"), updatePost);
router.delete("/:id", protect, authorizeRoles("hosteller", "warden"), deletePost);

module.exports = router;