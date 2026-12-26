import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPost } from "../services/postService.js";
import getErrorMessage from "../utils/getErrorMessage.js";
import PostForm from "../components/PostForm.jsx";
import "../styles/posts.css";

export default function CreatePost() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const handleSubmit = async (values) => {
    setError("");
    try {
      const { image_file, ...rest } = values;
      if (image_file) {
        // multipart/form-data so the photo travels with the fields
        const data = new FormData();
        Object.entries(rest).forEach(([key, value]) => data.append(key, value));
        data.append("image", image_file);
        await createPost(data);
      } else {
        await createPost(rest);
      }
      navigate("/my-posts");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="posts-page narrow">
      <h1>Report an item</h1>
      {error && <p className="form-error">{error}</p>}
      <PostForm onSubmit={handleSubmit} submitLabel="Create post" />
    </div>
  );
}