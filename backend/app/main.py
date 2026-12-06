from datetime import datetime, timezone
from uuid import uuid4
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .config import FRONTEND_ORIGINS
from .models import TripRequest
from .planner import generate_itinerary
from .store import save_trip, list_trips, get_trip, delete_trip

app = FastAPI(title="Personalized Travel Itinerary Planner API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def now_iso():
    return datetime.now(timezone.utc).isoformat()

@app.get("/")
def root():
    return {"message": "Travel Planner API is running", "docs": "/docs"}

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "travel-planner-api"}

@app.post("/api/trips/generate")
async def generate_trip(request: TripRequest):
    payload = request.model_dump()
    try:
        itinerary, source = await generate_itinerary(payload)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Could not generate itinerary: {str(exc)[:250]}")
    trip_id = str(uuid4())
    title = f"{payload['destination']} getaway"
    estimated = sum(float(day.get("costs", {}).get("total", 0) or 0) for day in itinerary)
    trip = {
        "id": trip_id,
        "title": title,
        "destination": payload["destination"],
        "start_date": payload["start_date"].isoformat(),
        "end_date": payload["end_date"].isoformat(),
        "budget": payload["budget"],
        "currency": payload["currency"].upper(),
        "traveler_type": payload["traveler_type"],
        "group_size": payload["group_size"],
        "transport_mode": payload["transport_mode"],
        "preferences": {
            "pace": payload["pace"],
            "accommodation": payload["accommodation"],
            "transport_mode": payload["transport_mode"],
            "interests": payload["interests"],
            "notes": payload["notes"]
        },
        "itinerary": itinerary,
        "estimated_total": estimated,
        "created_at": now_iso(),
        "updated_at": now_iso(),
        "generation_source": source
    }
    try:
        save_trip(trip)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Trip generated but could not be saved: {str(exc)[:200]}")
    return trip

@app.get("/api/trips")
def trips():
    try:
        return list_trips()
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Could not load trips: {str(exc)[:200]}")

@app.get("/api/trips/{trip_id}")
def trip_detail(trip_id: str):
    trip = get_trip(trip_id)
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found.")
    return trip

@app.put("/api/trips/{trip_id}")
def update_trip(trip_id: str, body: dict):
    trip = get_trip(trip_id)
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found.")
    if "itinerary" in body:
        trip["itinerary"] = body["itinerary"]
    trip["updated_at"] = now_iso()
    try:
        save_trip(trip)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Could not update trip: {str(exc)[:200]}")
    return trip

@app.post("/api/trips/{trip_id}/regenerate/{day_number}")
async def regenerate_day(trip_id: str, day_number: int):
    trip = get_trip(trip_id)
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found.")
    payload = {
        "destination": trip["destination"],
        "start_date": datetime.fromisoformat(trip["start_date"]).date(),
        "end_date": datetime.fromisoformat(trip["end_date"]).date(),
        "budget": trip["budget"],
        "currency": trip["currency"],
        "traveler_type": trip["traveler_type"],
        "group_size": trip["group_size"],
        "pace": trip["preferences"].get("pace", "balanced"),
        "accommodation": trip["preferences"].get("accommodation", "comfortable"),
        "transport_mode": trip["preferences"].get("transport_mode", "mixed"),
        "interests": trip["preferences"].get("interests", ["sightseeing"]),
        "notes": trip["preferences"].get("notes", "")
    }
    try:
        new_days, source = await generate_itinerary(payload)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Could not regenerate day: {str(exc)[:200]}")
    if day_number < 1 or day_number > len(trip["itinerary"]):
        raise HTTPException(status_code=404, detail="Day number is outside this itinerary.")
    replacement = new_days[day_number - 1]
    replacement["day"] = day_number
    trip["itinerary"][day_number - 1] = replacement
    trip["updated_at"] = now_iso()
    trip["generation_source"] = source
    save_trip(trip)
    return trip

@app.delete("/api/trips/{trip_id}")
def remove_trip(trip_id: str):
    if not get_trip(trip_id):
        raise HTTPException(status_code=404, detail="Trip not found.")
    delete_trip(trip_id)
    return {"deleted": True}
