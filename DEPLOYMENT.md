# Deployment Guide

## Backend (Render)

1. Push your project to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Settings:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node app.js`
5. Add Environment Variables:
   - `MONGO_URI` — your MongoDB Atlas connection string
   - `JWT_SECRET` — a long random secret
   - `FRONTEND_URL` — your Vercel frontend URL (add after deploying frontend)
   - `NODE_ENV` — `production`

## Frontend (Vercel)

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Settings:
   - **Root Directory**: `frontend`
   - **Framework**: Vite
4. Add Environment Variable:
   - `VITE_API_URL` — your Render backend URL (e.g. `https://your-app.onrender.com`)

## MongoDB Atlas

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create free cluster → Connect → Get connection string
3. Use that connection string as `MONGO_URI` on Render

## After Deployment

1. Copy the Render backend URL
2. Set it as `VITE_API_URL` in Vercel
3. Copy the Vercel frontend URL
4. Set it as `FRONTEND_URL` in Render
5. Trigger a new deploy on both services
