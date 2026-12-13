const rateLimit = require("express-rate-limit");

const make = (minutes, limit, message) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message },
  });

// Slows down password guessing on login
const loginLimiter = make(15, 30, "Too many login attempts. Please try again later.");
// Stops one person from creating hundreds of accounts
const registerLimiter = make(60, 20, "Too many accounts created. Please try again later.");

module.exports = { loginLimiter, registerLimiter };
