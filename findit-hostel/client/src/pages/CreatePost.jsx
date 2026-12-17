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
      await createPost(values);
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