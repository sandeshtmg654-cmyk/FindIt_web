const mongoose = require("mongoose");

// A "schema" describes what one user document looks like in the users collection
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true, select: false }, // hidden unless asked for
    room_no: { type: String, trim: true, maxlength: 10 },
    phone: { type: String, trim: true, maxlength: 15 },
    role: { type: String, enum: ["hosteller", "warden", "reception"], default: "hosteller" },
    points: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

module.exports = mongoose.model("User", userSchema);
