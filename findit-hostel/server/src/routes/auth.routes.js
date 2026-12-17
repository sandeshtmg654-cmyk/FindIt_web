const router = require("express").Router();
const { register, login, logout, me } = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth");
const { validateRegister, validateLogin } = require("../middleware/validate");
const { loginLimiter, registerLimiter } = require("../middleware/rateLimiter");

// middleware runs from left to right, then the controller
router.post("/register", registerLimiter, validateRegister, register);
router.post("/login", loginLimiter, validateLogin, login);
router.post("/logout", logout);
router.get("/me", protect, me);

module.exports = router;
