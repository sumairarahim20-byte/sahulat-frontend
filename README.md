# Sahulat Frontend (React + Vite + Tailwind CSS)

Independent single-page frontend for **Sahulat – One App for Everyday Services**.

## Environment Variables

Copy `.env.example` to `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

## Development & Build Commands

```bash
npm install
npm run dev       # Starts Vite dev server on http://localhost:5173
npm run build     # Outputs production static bundle to dist/
npm run preview   # Previews production bundle locally
```

## Deployment (Vercel / Netlify)

- Includes `vercel.json` and `netlify.toml` configured for SPA fallback routing to `index.html`.
- Set `VITE_API_URL` in your hosting environment to your deployed backend URL (e.g., `https://your-backend.onrender.com/api`).
- Ensure the backend's `FRONTEND_URL` environment variable matches your deployed frontend origin.
