import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Requests starting with /api go to the Express server, so cookies work without CORS trouble
// /uploads serves the photos that were uploaded through the API
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://127.0.0.1:5000",
      "/uploads": "http://127.0.0.1:5000",
    },
  },
});
