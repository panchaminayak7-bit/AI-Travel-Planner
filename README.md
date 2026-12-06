# Personalized Travel Itinerary Planner

Full-stack starter application: React + Vite frontend, FastAPI backend, optional Supabase persistence, and Google Gemini itinerary generation (with a local demo fallback). A local generator keeps the core workflow usable without an AI key.

## Features
- Solo, couple, and group trip planning
- Destination, dates, budget, currency, interests, pace, and accommodation preferences
- Day-wise named attractions, meal ideas, transport, and accommodation guidance
- Destination photos and Google Maps links for activities
- Transportation preference (public, private, rental, or mixed)
- Daily estimated cost breakdown for food, stay, transport, and activities
- Share a trip summary and print/save the itinerary as PDF
- Gemini-powered itinerary generation, with a curated local demo mode
- Save trips, view saved trips, add/remove/edit activities, and regenerate a day
- Budget estimates and responsive dashboard
- Supabase persistence when configured; in-memory fallback otherwise

## Windows setup (recommended)

Use **Python 3.12** and **Node.js 18 or newer**.

### 1. Backend
Open a VS Code terminal and run:

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Keep this terminal open. Test the backend at http://127.0.0.1:8000/docs.

If PowerShell blocks virtual-environment activation, run this once in that terminal:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```
Then activate again.

### 2. Frontend
Open a **second** VS Code terminal:

```powershell
cd frontend
npm install
npm run dev
```

Keep this terminal open and open http://localhost:5173 in your browser.

### Important
- Start the backend and frontend in two separate terminals.
- If `py -3.12` is not recognized, install Python 3.12 from https://www.python.org/downloads/release/python-31210/ and select **Add Python to PATH** during installation.
- If `npm` is not recognized, install Node.js LTS from https://nodejs.org/ and restart VS Code.

## Optional Supabase persistence
1. Create a Supabase project.
2. Run `backend/supabase_schema.sql` in the Supabase SQL Editor.
3. Copy `backend/.env.example` to `backend/.env`.
4. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `backend/.env`.
5. Never expose the service-role key in frontend code.

Without Supabase, trips are stored in backend memory and disappear when the backend restarts. Configure Supabase for persistent saved trips and shareable trip links after deployment.

## Gemini AI generation
1. Copy `backend/.env.example` to `backend/.env`.
2. Add your Google AI Studio API key to `GEMINI_API_KEY`.
3. The default model is `gemini-2.5-flash`; change `GEMINI_MODEL` only if needed.
4. Restart the backend after editing `.env`.

Without a Gemini key, the app uses a curated local demo generator for several popular destinations. For other destinations it creates general suggestions and should not be treated as verified attraction research. An optional OpenAI-compatible fallback is also supported through `OPENAI_API_KEY`.

## Project limitations
Photos are illustrative category images, not guaranteed photographs of the exact attraction. Recommendations and prices are planning suggestions, not live-verified availability, route times, opening hours, or booking quotes. This simple project does not include login, real-time collaborative editing, live transport feeds, or booking integrations. Group trips are planned centrally using group size and shared preferences; sharing creates a link to the saved itinerary for other people to view. It does not provide simultaneous collaborative editing or user accounts. Add authentication, row-level security, rate limiting, HTTPS, and verified travel-data providers before production deployment.
