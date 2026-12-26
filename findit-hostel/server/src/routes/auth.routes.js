const router = require("express").Router();
const { register, login, logout, me } = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth");
const { validateRegister, validateLogin } = require("../middleware/validate");
const { loginLimiter, registerLimiter } = require("../middleware/rateLimiter");
const { avatarUpload } = require("../middleware/upload");

// middleware runs from left to right, then the controller
// multer parses the profile picture before validation checks it
router.post("/register", registerLimiter, avatarUpload.single("profile_pic"), validateRegister, register);
router.post("/login", loginLimiter, validateLogin, login);
router.post("/logout", logout);
router.get("/me", protect, me);

module.exports = router;
