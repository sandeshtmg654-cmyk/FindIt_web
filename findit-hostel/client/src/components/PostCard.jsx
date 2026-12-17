import { Link } from "react-router-dom";

export default function PostCard({ post, currentUser, onDelete, onResolve }) {
  const currentId = currentUser ? String(currentUser._id || currentUser.id) : null;
  const ownerId = post.user && post.user._id ? post.user._id : post.user;
  const isOwner = currentId && String(ownerId) === currentId;
  const isWarden = currentUser && currentUser.role === "warden";
  const canManage = isOwner || isWarden;
  const ownerName = post.user && post.user.name ? post.user.name : "You";

  return (
    <div className={`post-card ${post.is_urgent ? "post-card-urgent" : ""}`}>
      <div className="post-card-top">
        <span className={`badge badge-${post.type}`}>{post.type.toUpperCase()}</span>
        {post.is_urgent && <span className="badge badge-urgent">URGENT</span>}
        <span className={`badge badge-${post.status}`}>{post.status}</span>

      </div>

      <h3>{post.title}</h3>
      {post.description && <p className="post-desc">{post.description}</p>}

      <ul className="post-meta">
        <li>Category: {post.category}</li>
        <li>Zone: {post.zone}</li>
        <li>Date: {new Date(post.event_date).toLocaleDateString()}</li>
        <li>Posted by: {ownerName}</li>
      </ul>

      {canManage && (
        <div className="post-actions">
          <Link to={`/posts/${post._id}/edit`} className="btn btn-small">
            Edit

          </Link>
          {onResolve && post.status === "posted" && (
            <button className="btn btn-small btn-green" onClick={() => onResolve(post)}>
              Mark resolved
            </button>
          )}
          <button className="btn btn-small btn-red" onClick={() => onDelete(post)}>
            Delete
          </button>
        </div>
      )}
    </div>
  );
}