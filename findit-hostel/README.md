# FindIt Hostel

Hostel Lost & Found: **post, prove, match, reunite.**
React + Node.js + Express + MongoDB (Mongoose).

## Folder structure

```
findit-hostel/
  server/
    server.js                 connects to MongoDB, then starts Express
    .env.example              copy to .env and fill in
    src/
      app.js                  express setup + middleware order
      config/db.js            MongoDB connection (mongoose)
      models/User.js          user schema
      controllers/            auth.controller.js, user.controller.js
      middleware/
        auth.js               protect (login check), authorizeRoles (role check)
        validate.js           validateRegister, validateLogin
        rateLimiter.js        loginLimiter, registerLimiter
        requestLogger.js      logs every request
        errorHandler.js       notFound + errorHandler
      routes/                 auth.routes.js, user.routes.js
      db/seedWarden.js        creates the warden account
    test/smoke.test.js        automatic API check
    postman/                  Postman collection
  client/
    src/
      assets/                 logo.svg
      components/             Navbar, Footer, FormField, ProtectedRoute
      context/                AuthContext.jsx (login state)
      pages/                  Landing, Login, Register, Terms, Dashboard, NotFound
      routes/                 AppRoutes.jsx
      services/               api.js, authService.js (all backend calls)
      styles/                 global.css
      utils/                  formatDate.js
      App.jsx, main.jsx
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
| POST | /api/auth/register | public | create hosteller account |
| POST | /api/auth/login | public | log in |
| POST | /api/auth/logout | public | log out |
| GET | /api/auth/me | logged in | current user (with created_at) |
| GET | /api/users | warden only | list users |

## Class sprints

**Sprint 2:** backend middleware (`server/src/middleware`), frontend folder structure (`client/src`), Landing, Login, Register and Terms pages.
**Sprint 3:** Login and Register connected to the backend (`services/authService.js`), Dashboard showing name, role and account created date and time.

Test with Postman: import `server/postman/FindIt_Hostel_Sprint1.postman_collection.json` and Run (10 requests, 15 checks), or run `npm test` in `server/`.

## Git

```bash
git checkout -b feature/sprint-2-middleware-pages
git add . && git commit -m "feat(server): add validate, rateLimiter, requestLogger and error middleware"
git commit -m "feat(client): create frontend folder structure"
git commit -m "feat(client): add Landing, Login, Register and Terms pages"
git push -u origin feature/sprint-2-middleware-pages
# test, then merge to main

git checkout main && git pull && git checkout -b feature/sprint-3-dashboard
git commit -m "feat(client): connect Login and Register to backend"
git commit -m "feat(client): add Dashboard with name, role and created date and time"
git push -u origin feature/sprint-3-dashboard
```
