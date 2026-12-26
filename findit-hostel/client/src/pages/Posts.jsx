import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getPosts, deletePost } from "../services/postService";
import getErrorMessage from "../utils/getErrorMessage";
import { ZONES, CATEGORIES } from "../utils/constants";
import PostCard from "../components/PostCard";
import emptyArt from "../assets/empty-state.svg";
import "../styles/posts.css";

export default function Posts() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [filters, setFilters] = useState({ q: "", type: "", zone: "", category: "", status: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPosts = async (activeFilters) => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      Object.entries(activeFilters).forEach(([key, value]) => {
        if (value) params[key] = value;
      });
      const data = await getPosts(params);
      setPosts(data.posts);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts(filters);
  }, [filters.type, filters.zone, filters.category, filters.status]);

  const handleChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadPosts(filters);
  };

  const handleDelete = async (post) => {
    if (!window.confirm(`Delete "${post.title}"?`)) return;
    try {
      await deletePost(post._id);
      setPosts((prev) => prev.filter((p) => p._id !== post._id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const canCreate = user && user.role !== "reception";

  return (
    <div className="posts-page">
      <div className="posts-header">
        <h1>Lost &amp; Found Posts</h1>
        {canCreate && (
          <Link to="/posts/new" className="btn">
            + New post
          </Link>
        )}
      </div>

      <form className="filters" onSubmit={handleSearch}>
        <input name="q" value={filters.q} onChange={handleChange} placeholder="Search title or description" />
        <select name="type" value={filters.type} onChange={handleChange}>
          <option value="">Lost and Found</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>
        <select name="zone" value={filters.zone} onChange={handleChange}>
          <option value="">All zones</option>
          {ZONES.map((z) => (
            <option key={z} value={z}>
              {z}
            </option>
          ))}
        </select>
        <select name="category" value={filters.category} onChange={handleChange}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select name="status" value={filters.status} onChange={handleChange}>
          <option value="">Any status</option>
          <option value="posted">Posted</option>
          <option value="resolved">Resolved</option>
        </select>
        <button type="submit" className="btn">
          Search
        </button>
      </form>

      {error && <p className="form-error">{error}</p>}
      {loading && <p>Loading posts...</p>}
      {!loading && posts.length === 0 && (
        <div className="empty-state">
          <img src={emptyArt} alt="" />
          <div>
            <h3>Nothing pinned here yet</h3>
            <p className="muted">
              {filters.q || filters.type || filters.zone || filters.category || filters.status
                ? "No post matches your filters. Try a wider search."
                : "Be the first to report a lost or found item in the hostel."}
            </p>
            {canCreate && (
              <Link to="/posts/new" className="btn btn-inline">+ Create a post</Link>
            )}
          </div>
        </div>
      )}

      <div className="post-grid">
        {posts.map((post) => (
          <PostCard key={post._id} post={post} currentUser={user} onDelete={handleDelete} />
        ))}
      </div>
    </div>
  );
}