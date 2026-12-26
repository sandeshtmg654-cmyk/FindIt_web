# FindIt Hostel

Hostel Lost & Found: **post, prove, match, reunite.**
React + Node.js + Express + MongoDB (Mongoose).

## Folder structure

```
findit-hostel/
  server/
    server.js                    connects to MongoDB, then starts Express
    .env.example                 copy to .env and fill in
    src/
      app.js                     express setup, middleware order, static /uploads
      config/db.js               MongoDB connection (mongoose)
      models/
        User.js                  user schema (profile_pic is mandatory for users)
        Post.js                  post schema (optional item photo)
      controllers/
        auth.controller.js       register (with picture), login, logout, me
        user.controller.js       own profile CRUD + warden user CRUD
        post.controller.js       post CRUD with photo upload
      middleware/
        auth.js                  protect (login check), authorizeRoles (role check)
        upload.js                multer: avatarUpload, postUpload, removeFile
        validate.js              register, login, profile, password, admin validators
        rateLimiter.js           loginLimiter, registerLimiter
        requestLogger.js         logs every request
        errorHandler.js          notFound + errorHandler (incl. upload errors)
      routes/                    auth.routes.js, user.routes.js, post.routes.js
      db/seedWarden.js           creates the warden (admin) account
    test/smoke.test.js           automatic API check (44 assertions)
    postman/                     Postman collections (Sprint 1 and Sprint 5)
  client/
    src/
      assets/                    hand-drawn SVG art: hero, about, banner, empty states
      components/                Navbar, Footer, FormField, PostCard, PostForm, ProtectedRoute
      context/AuthContext.jsx    login state
      pages/                     Landing, Login, Register, Terms, About, Dashboard,
                                 Profile, Admin, Posts, MyPosts, CreatePost, EditPost, NotFound
      routes/AppRoutes.jsx       all routes incl. admin-only guard
      services/                  api.js (shared fetch client), authService,
                                 userService, postService
      styles/                    global.css (design system), posts.css
      utils/                     constants, formatDate, getErrorMessage
      App.jsx, main.jsx
  uploads/                       photos saved by the API (avatars/, posts/, git-ignored)
```

## Run it

1. Get a MongoDB address (Atlas cloud or local) and put it in `server/.env`:
   `MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/findit_hostel?retryWrites=true&w=majority`
   (local: `mongodb://127.0.0.1:27017/findit_hostel`)
2. Backend:
   ```bash
   cd server
   npm install
   copy .env.example .env        # Mac/Linux: cp .env.example .env
   npm run seed:warden           # creates warden@findit.local / Warden@12345
   npm run dev                   # http://localhost:5000
   ```
3. Frontend (second terminal):
   ```bash
   cd client
   npm install
   npm run dev                   # http://localhost:5173
   ```

## API

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| GET | /api/health | public | server check |
| POST | /api/auth/register | public | create hosteller account (**profile picture required**) |
| POST | /api/auth/login | public | log in |
| POST | /api/auth/logout | public | log out |
| GET | /api/auth/me | logged in | current user |
| GET | /api/users/me | logged in | read own profile |
| PUT | /api/users/me | logged in | update own profile (optional new picture) |
| PUT | /api/users/me/password | logged in | change own password |
| DELETE | /api/users/me | logged in | delete own account (password confirmation) |
| GET | /api/users | warden | list users |
| GET | /api/users/:id | warden | read one user with their posts |
| PUT | /api/users/:id | warden | update a user (role, points, picture...) |
| DELETE | /api/users/:id | warden | delete a user and their posts |
| GET | /api/posts | logged in | list posts (filters: q, type, zone, category, status) |
| GET | /api/posts/mine | hosteller, warden | own posts |
| GET | /api/posts/:id | logged in | read one post |
| POST | /api/posts | hosteller, warden | create post (optional photo) |
| PUT | /api/posts/:id | owner or warden | update post (optional new photo) |
| DELETE | /api/posts/:id | owner or warden | delete post and its photo |
| GET | /uploads/... | public | served photos |

## Class sprints

**Sprint 2:** backend middleware (`server/src/middleware`), frontend folder structure (`client/src`), Landing, Login, Register and Terms pages.
**Sprint 3:** Login and Register connected to the backend (`services/authService.js`), Dashboard showing name, role and account created date and time.
**Sprint 4:** Posts management — full CRUD on posts from the user side, My Posts, Create Post and Edit Post pages.
**Sprint 5:** profile pictures (mandatory for users, optional for the admin), user and admin CRUD, file uploads for avatars and item photos, new pages (About, Profile, Admin panel), illustrated redesign that is fully responsive down to phones and up to wide screens, folder cleanup and the Sprint 5 Postman collection.

## Testing

- Automatic: start the server, then in `server/` run `npm test` (44 checks covering auth, profile CRUD, admin CRUD and post photos).
- Postman: import `server/postman/FindIt_Hostel_Sprint5.postman_collection.json` and press Run. Upload requests ask you to pick an image file first; the admin folder needs `npm run seed:warden`.
- The older `FindIt_Hostel_Sprint1.postman_collection.json` is kept for reference only: its register request predates the mandatory profile picture, so it will now report 400. Use the Sprint 5 collection.
