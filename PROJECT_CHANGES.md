# Project changes

This version keeps the existing React + Vite frontend and FastAPI backend. It is aligned to the three supplied scenarios and the Skill Wallet epics without adding login, booking, or other unnecessary systems.

## Included
- Solo, couple, and group planning with group-size validation.
- Destination, dates, total trip/group budget, interests, pace, accommodation, and extra notes.
- Transportation preference: public transport, private cab/car, rental, or mixed.
- Day-wise activities, dining, accommodation, transportation guidance, Google Maps links, and illustrative photos.
- Approximate daily cost categories: food, accommodation, transport, activities, and total.
- Edit activity names and notes; add or remove activities; regenerate a day.
- Save and manage trips through Supabase when configured (temporary in-memory storage otherwise).
- Share a saved itinerary using a share link; print the complete itinerary or save it as PDF from the browser print dialog.
- Supabase schema includes a safe migration for the transportation preference column.

## Honest limitations
- Without a Gemini/OpenAI API key, the app uses the included local demo itinerary generator.
- Local demo destinations outside its curated list use generic suggestions; verify places yourself.
- Prices, routes, and schedules are estimates, not live transport or booking data.
- Group trips support shared planning inputs and sharing a saved itinerary, not simultaneous multi-user editing.
- For share links to work reliably after a backend restart or deployment, configure Supabase persistence.
- No login or booking/payment integration is included.

## Setup
Follow `START_HERE.txt` or `README.md`. Do not commit real `.env` files or API keys.
