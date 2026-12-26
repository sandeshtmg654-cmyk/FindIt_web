const mongoose = require("mongoose");

const ZONES = [
  "Block A",
  "Block B",
  "Block C",
  "Mess",
  "Common room",
  "Corridor/stairs",
  "Laundry",
  "Terrace",
  "Reception/warden office",
];
const CATEGORIES = ["ID card", "Wallet", "Key", "Electronics", "Clothes", "Bag", "Other"];

const postSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["lost", "found"], required: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 500 },
    category: { type: String, enum: CATEGORIES, required: true },
    zone: { type: String, enum: ZONES, required: true },
    is_urgent: { type: Boolean, default: false },
    status: { type: String, enum: ["posted", "resolved"], default: "posted" },
    event_date: { type: Date, default: Date.now },
    // Optional photo of the item, public path such as /uploads/posts/1700000-456.jpg
    image: { type: String, trim: true, default: "" },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

const Post = mongoose.model("Post", postSchema);
Post.ZONES = ZONES;
Post.CATEGORIES = CATEGORIES;

module.exports = Post;