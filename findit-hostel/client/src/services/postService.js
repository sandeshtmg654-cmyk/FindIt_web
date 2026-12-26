import { api } from "./api.js";

// Every post request in one place. A FormData body (with an optional "image"
// file) is sent as multipart/form-data, a plain object as JSON.

export const getPosts = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) query.set(key, value);
  });
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return api(`/posts${suffix}`);
};

export const getMyPosts = () => api("/posts/mine");

export const getPostById = (id) => api(`/posts/${id}`);

export const createPost = (data) => api("/posts", { method: "POST", body: data });

export const updatePost = (id, data) => api(`/posts/${id}`, { method: "PUT", body: data });

export const deletePost = (id) => api(`/posts/${id}`, { method: "DELETE" });
