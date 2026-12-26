import { api } from "./api.js";

// --- user side: your own account ---

export const getMyProfile = () => api("/users/me");

// profileData may contain a "profile_pic" File, which is sent as multipart/form-data
export const updateMyProfile = (profileData) => api("/users/me", { method: "PUT", body: profileData });

export const changeMyPassword = (passwords) => api("/users/me/password", { method: "PUT", body: passwords });

export const deleteMyAccount = (current_password) =>
  api("/users/me", { method: "DELETE", body: { current_password } });

// --- admin (warden) side: manage every account ---

export const getAllUsers = () => api("/users"); // warden only

export const getUserById = (id) => api(`/users/${id}`); // warden only

export const updateUserById = (id, userData) => api(`/users/${id}`, { method: "PUT", body: userData }); // warden only

export const deleteUserById = (id) => api(`/users/${id}`, { method: "DELETE" }); // warden only
