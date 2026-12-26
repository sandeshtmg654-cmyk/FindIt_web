import { Link } from "react-router-dom";
import noPhoto from "../assets/no-photo.svg";

export default function PostCard({ post, currentUser, onDelete, onResolve }) {
  const currentId = currentUser ? String(currentUser.id || currentUser._id) : null;
  const ownerId = post.user && (post.user.id || post.user._id) ? post.user.id || post.user._id : post.user;
  const isOwner = currentId && String(ownerId) === currentId;
  const isWarden = currentUser && currentUser.role === "warden";
  const canManage = isOwner || isWarden;
  const ownerName = post.user && post.user.name ? post.user.name : "You";
  const ownerPic = post.user && post.user.profile_pic;

  return (
    <article className={`post-card ${post.is_urgent ? "post-card-urgent" : ""}`}>
      <div className="post-photo-wrap">
        <img
          className="post-photo"
          src={post.image || noPhoto}
          alt={post.image ? post.title : "No photo"}
        />
        <div className="post-card-top">
          <span className={`badge badge-${post.type}`}>{post.type.toUpperCase()}</span>
          {post.is_urgent && <span className="badge badge-urgent">URGENT</span>}
          <span className={`badge badge-${post.status}`}>{post.status}</span>
        </div>
      </div>

      <div className="post-card-body">
        <h3>{post.title}</h3>
        {post.description && <p className="post-desc">{post.description}</p>}

        <ul className="post-meta">
          <li><span>Category</span>{post.category}</li>
          <li><span>Zone</span>{post.zone}</li>
          <li><span>Date</span>{new Date(post.event_date).toLocaleDateString()}</li>
        </ul>

        <div className="post-owner">
          {ownerPic ? (
            <img className="row-avatar" src={ownerPic} alt="" />
          ) : (
            <span className="avatar-letter small">{ownerName[0].toUpperCase()}</span>
          )}
          <span>{ownerName}</span>
        </div>

        {canManage && (
          <div className="post-actions">
            <Link to={`/posts/${post._id}/edit`} className="btn btn-small btn-navy btn-inline-label">
              Edit
            </Link>
            {onResolve && post.status === "posted" && (
              <button className="btn btn-small btn-green btn-inline-label" onClick={() => onResolve(post)}>
                Mark resolved
              </button>
            )}
            <button className="btn btn-small btn-red btn-inline-label" onClick={() => onDelete(post)}>
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
