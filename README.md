# Daily Progress Tracker — Frontend (`todo-frontend`)

React + Vite frontend for the To-Do & Habit Tracker. Communicates exclusively with `todo-backend` via REST APIs.

## Features

- Landing page with **Create New User** (`CG-XXXXXX` code) & **Login With Code**
- **Today's Tasks** with dynamic sub-options & time windows
- **Dynamic Sub-options** (add unlimited custom sub-options & reusable presets)
- **Calendar** view with daily drill-down
- **Monthly Tracker** interactive matrix grid
- **Statistics** (14-day completion chart, streaks, category & status breakdown)
- **Sleep** & **Mood** trackers
- **Settings** (Dark/Light theme, access code management, custom sub-option presets, JSON backup)

## Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL=http://localhost:10000` in `.env` for local development.

## Render Deployment

1. Push this repository (`todo-frontend`) to GitHub.
2. Create a **Render Static Site** pointing to `todo-frontend`:
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
3. Set environment variable:
   - `VITE_API_URL=https://your-backend.onrender.com`
