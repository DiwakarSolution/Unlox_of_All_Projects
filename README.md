# UNLOX — All Projects (React + MERN Analytics)

React conversion of the uploaded Diwakar showcase. Existing dark navy visual design, supplied CSS, images, logo and six project cards are retained. Tailwind CSS v4 is configured; the original stylesheet remains the visual source of truth to preserve the existing appearance.

## Stack
React + JavaScript + Vite, ESLint, Tailwind CSS, Node.js, Express, MongoDB, Mongoose, Axios and React Router.

## Requirements
Node.js 20.19+ (or 22.12+), MongoDB local or Atlas, MongoDB Compass optional.

## Run backend
```bash
cd server
npm install
```
Copy `.env.example` to `.env`. Set `MONGODB_URI`, a strong `ADMIN_PASSWORD`, a long random `JWT_SECRET`, and `CLIENT_ORIGIN=http://localhost:5173`.
Local MongoDB example: `mongodb://127.0.0.1:27017/unlox_analytics`
```bash
npm run dev
```

## Run frontend (second terminal)
```bash
cd client
npm install
npm run dev
```
Open http://localhost:5173. Admin dashboard: http://localhost:5173/admin.

## Analytics and privacy
Anonymous visitor IDs are stored locally in the browser. No name/email is collected automatically. Visitors may voluntarily submit name and email; admin sees those details only after explicit consent. Project duration counts foreground tab time, pauses while hidden, and periodically sends heartbeats. Source clicks and page views are tracked.

## Customize
Edit `client/src/data/projects.js` to change project titles, descriptions, technologies, demo URLs and source links. Do not commit `server/.env`. Configure HTTPS, production CORS and appropriate privacy/retention policies before public deployment.
