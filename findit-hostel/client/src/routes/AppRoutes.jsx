import { Route, Routes } from "react-router-dom";
import { GuestRoute, ProtectedRoute, RoleRoute } from "../components/ProtectedRoute.jsx";
import Landing from "../pages/Landing.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import Terms from "../pages/Terms.jsx";
import About from "../pages/About.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import NotFound from "../pages/NotFound.jsx";
import Posts from "../pages/Posts.jsx";
import MyPosts from "../pages/MyPosts.jsx";
import CreatePost from "../pages/CreatePost.jsx";
import EditPost from "../pages/EditPost.jsx";
import Profile from "../pages/Profile.jsx";
import Admin from "../pages/Admin.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/about" element={<About />} />
      <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/posts" element={<ProtectedRoute><Posts /></ProtectedRoute>} />
      <Route path="/posts/new" element={<ProtectedRoute><CreatePost /></ProtectedRoute>} />
      <Route path="/posts/:id/edit" element={<ProtectedRoute><EditPost /></ProtectedRoute>} />
      <Route path="/my-posts" element={<ProtectedRoute><MyPosts /></ProtectedRoute>} />
      {/* only the warden (admin) may open the panel */}
      <Route path="/admin" element={<ProtectedRoute><RoleRoute roles={["warden"]}><Admin /></RoleRoute></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
