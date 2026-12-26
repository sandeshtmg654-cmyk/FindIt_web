import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getMyPosts, deletePost, updatePost } from "../services/postService";
import getErrorMessage from "../utils/getErrorMessage";
import PostCard from "../components/PostCard";
import emptyArt from "../assets/empty-state.svg";
import "../styles/posts.css";

export default function MyPosts() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getMyPosts();
        setPosts(data.posts);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDelete = async (post) => {
    if (!window.confirm(`Delete "${post.title}"?`)) return;
    try {
      await deletePost(post._id);

      setPosts((prev) => prev.filter((p) => p._id !== post._id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleResolve = async (post) => {
    try {
      const data = await updatePost(post._id, { status: "resolved" });
      setPosts((prev) => prev.map((p) => (p._id === post._id ? data.post : p)));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="posts-page">
      <div className="posts-header">
        <h1>My Posts</h1>
        <Link to="/posts/new" className="btn">
          + New post
        </Link>
      </div>

      {error && <p className="form-error">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && posts.length === 0 && (
        <div className="empty-state">
          <img src={emptyArt} alt="" />
          <div>
            <h3>Your board is empty</h3>
            <p className="muted">You have not posted anything yet. Report a lost or found item and the whole hostel can help.</p>
            <Link to="/posts/new" className="btn btn-inline">+ Create your first post</Link>
          </div>
        </div>
      )}

      <div className="post-grid">
        {posts.map((post) => (
          <PostCard
            key={post._id}

            post={post}
            currentUser={user}
            onDelete={handleDelete}
            onResolve={handleResolve}
          />
        ))}
      </div>
    </div>
  );
}