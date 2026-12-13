import { api } from "./api.js";

export const registerUser = (form) => api("/auth/register", { method: "POST", body: form });
export const loginUser = (form) => api("/auth/login", { method: "POST", body: form });
export const logoutUser = () => api("/auth/logout", { method: "POST" });
export const getCurrentUser = () => api("/auth/me");
export const getAllUsers = () => api("/users"); // warden only
