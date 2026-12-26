import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getPostById, updatePost } from "../services/postService";
import getErrorMessage from "../utils/getErrorMessage";
import PostForm from "../components/PostForm";
import "../styles/posts.css";

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getPostById(id);
        setPost(data.post);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };
    load();
  }, [id]);

  const handleSubmit = async (values) => {
    setError("");
    try {
      const { image_file, ...rest } = values;
      if (image_file) {
        // multipart/form-data so the new photo travels with the fields
        const data = new FormData();
        Object.entries(rest).forEach(([key, value]) => data.append(key, value));
        data.append("image", image_file);
        await updatePost(id, data);
      } else {
        await updatePost(id, rest);
      }
      navigate("/my-posts");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (!post) {
    return <div className="posts-page narrow">{error ? <p className="form-error">{error}</p> : <p>Loading...</p>}</div>;
  }

  const initialValues = {
    type: post.type,
    title: post.title,
    description: post.description || "",
    category: post.category,
    zone: post.zone,
    is_urgent: post.is_urgent,
    event_date: post.event_date.slice(0, 10),
    image: post.image || "",
  };

  return (
    <div className="posts-page narrow">
      <h1>Edit post</h1>
      {error && <p className="form-error">{error}</p>}
      <PostForm initialValues={initialValues} onSubmit={handleSubmit} submitLabel="Save changes" isEdit />
    </div>
  );
}