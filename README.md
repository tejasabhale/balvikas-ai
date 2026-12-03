# Balvikas AI

**Smart Growth Monitoring for Every Child**

Balvikas AI is an AI-powered child growth monitoring and nutrition management MVP built for Anganwadi workers in India using the MERN stack (MongoDB, Express.js, React + Vite, Node.js) and the official `@google/genai` SDK.

> **DEMO / PROTOTYPE NOTICE:** This application is a prototype and is not production-ready for real children's health records without authentication, authorization, consent workflows, and security review.

## Features

- **Dashboard:** Live MongoDB statistics (registered children, total measurements, follow-up flags), monthly growth monitoring overview chart, recent AI scans, and optional fictional demo dataset loader.
- **AI Record Scanner & Verification:** Upload JPG/JPEG/PNG/WEBP/PDF register pages or capture photos via device camera (max 10 MB, processed in memory). Gemini extracts multiple children's records into structured JSON and flags uncertain fields. Workers must explicitly review, edit, and choose **Create New Child & Save** or **Select Existing Child & Save**.
- **Children Directory & Profiles:** Searchable directory with unique application-generated IDs (`PS-YYYY-...`), manual child registration, chronological measurement history (never overwrites previous entries), and Recharts weight/height trend charts.
- **Nutrition Guidance:** Age-appropriate Indian home-food meal suggestions (Breakfast, Lunch, Evening Snacks, Dinner) using locally available foods, with strict non-diagnostic, non-prescriptive safety notices.

## Prerequisites

- Node.js 18+ (tested on v24.13.0)
- MongoDB running locally (`mongodb://127.0.0.1:27017/poshanscan`) or MongoDB Atlas URI
- Google Gemini API Key (`GEMINI_API_KEY`)

## Setup

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Configure environment variables:**
   Copy `server/.env.example` to `server/.env` and set your `GEMINI_API_KEY`:
   ```env
   PORT=4000
   NODE_ENV=development
   MONGO_URI=mongodb://127.0.0.1:27017/poshanscan
   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_MODEL=gemini-3.8-flash
   CORS_ORIGIN=http://localhost:5173
   ```

3. **Start both backend and frontend:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:4000`
   - Health check: `http://localhost:4000/api/health`

4. **Production build (Frontend):**
   ```bash
   npm run build
   ```
