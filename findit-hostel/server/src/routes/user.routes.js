const router = require("express").Router();
const {
  getMe,
  updateMe,
  changePassword,
  deleteMe,
  listUsers,
  getUser,
  updateUser,
  deleteUser,
} = require("../controllers/user.controller");
const { protect, authorizeRoles } = require("../middleware/auth");
const {
  validateUpdateMe,
  validateChangePassword,
  validateAdminUpdateUser,
} = require("../middleware/validate");
const { avatarUpload } = require("../middleware/upload");

// --- user side: manage your own account (must be logged in) ---
// "/me" routes are declared before "/:id" so they are not captured by the id pattern
router.get("/me", protect, getMe);
router.put("/me", protect, avatarUpload.single("profile_pic"), validateUpdateMe, updateMe);
router.put("/me/password", protect, validateChangePassword, changePassword);
router.delete("/me", protect, deleteMe);

// --- admin (warden) side: manage every account ---
router.get("/", protect, authorizeRoles("warden"), listUsers);
router.get("/:id", protect, authorizeRoles("warden"), getUser);
router.put("/:id", protect, avatarUpload.single("profile_pic"), validateAdminUpdateUser, updateUser);
router.delete("/:id", protect, authorizeRoles("warden"), deleteUser);

module.exports = router;
