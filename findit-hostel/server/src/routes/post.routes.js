const router = require("express").Router();
const {
  createPost,
  listPosts,
  myPosts,
  getPost,
  updatePost,
  deletePost,
} = require("../controllers/post.controller");
const { protect, authorizeRoles } = require("../middleware/auth");

router.get("/", protect, listPosts);
router.get("/mine", protect, authorizeRoles("hosteller", "warden"), myPosts);
router.get("/:id", protect, getPost);
router.post("/", protect, authorizeRoles("hosteller", "warden"), createPost);
router.put("/:id", protect, authorizeRoles("hosteller", "warden"), updatePost);

router.delete("/:id", protect, authorizeRoles("hosteller", "warden"), deletePost);

module.exports = router;