# myportfolio

Personal portfolio website for **Akkunoor Saicharan** — Frontend Developer, complete with a **Node.js + Express + MongoDB** backend and an **Admin Panel (`/admin`)** to manage all content and contact messages.

## Tech Stack
- **Frontend**: React.js, Vite, Framer Motion, Lucide React, React Router DOM, CSS3
- **Backend**: Node.js, Express, Mongoose (MongoDB), JWT Authentication, bcryptjs

## Environment Setup
1. Copy `.env.example` to `.env` and update `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
   - Use local MongoDB (`mongodb://127.0.0.1:27017/saicharan_portfolio`) or a MongoDB Atlas connection string.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run both frontend and backend together:
   ```bash
   npm run dev:full
   ```
   - Portfolio Frontend: `http://localhost:5173/`
   - Resume View: `http://localhost:5173/resume`
   - Admin Panel: `http://localhost:5173/admin`
   - Backend API: `http://localhost:5000/api/health`
