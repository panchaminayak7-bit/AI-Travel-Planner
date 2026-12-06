import json
from datetime import timedelta
from urllib.parse import quote_plus
import httpx
from .config import GEMINI_API_KEY, GEMINI_MODEL, OPENAI_API_KEY, OPENAI_MODEL, OPENAI_BASE_URL

# Curated, recognizable attractions for common destinations. AI generation can
# provide a broader set; these keep demo mode useful without external API keys.
DESTINATIONS = {
    "goa": [
        ("Fort Aguada", "Historic fort", "Explore the 17th-century Portuguese fort and its sea views."),
        ("Basilica of Bom Jesus", "Heritage", "Visit the UNESCO-listed church in Old Goa."),
        ("Fontainhas", "Culture", "Walk through Panaji's colorful Latin Quarter."),
        ("Dona Paula Viewpoint", "Scenic viewpoint", "Enjoy coastal views over the Arabian Sea."),
        ("Anjuna Flea Market", "Shopping", "Browse local crafts, clothing, and souvenirs."),
        ("Baga Beach", "Beach", "Spend time along one of North Goa's lively beaches."),
        ("Chapora Fort", "History and viewpoint", "See the fort ruins and broad coastal scenery."),
        ("Palolem Beach", "Relaxation", "Enjoy the quieter crescent-shaped beach in South Goa.")
    ],
    "udupi": [
        ("Sri Krishna Matha", "Heritage", "Visit the famous Krishna temple and surrounding temple town."),
        ("Malpe Beach", "Beach", "Relax by the Arabian Sea and enjoy the waterfront."),
        ("St. Mary's Island", "Nature", "Explore the island's distinctive columnar basalt formations; check ferry operations."),
        ("Kaup Beach and Lighthouse", "Scenic viewpoint", "Visit the lighthouse and coastal viewpoint."),
        ("Hasta Shilpa Heritage Village", "Culture", "Explore traditional architecture and heritage exhibits."),
        ("Manipal End Point", "Nature", "Walk along the viewpoint overlooking the Swarna River valley.")
    ],
    "bengaluru": [
        ("Lalbagh Botanical Garden", "Nature", "Explore the historic botanical garden and glass house."),
        ("Bangalore Palace", "Heritage", "Discover the palace architecture and grounds."),
        ("Cubbon Park", "Nature", "Enjoy a walk through the green heart of the city."),
        ("Vidhana Soudha", "Architecture", "See the landmark legislative building from the public area."),
        ("National Gallery of Modern Art", "Art and culture", "Explore modern and contemporary Indian art."),
        ("Commercial Street", "Shopping", "Browse shops and local street food.")
    ],
    "mangalore": [
        ("Panambur Beach", "Beach", "Visit the popular beach and waterfront promenade."),
        ("Tannirbhavi Beach", "Beach", "Enjoy a quieter coastal stretch; check ferry access if relevant."),
        ("Kadri Manjunath Temple", "Heritage", "Visit the historic temple and its surroundings."),
        ("St. Aloysius Chapel", "Architecture", "See the chapel's notable interior paintings."),
        ("Sultan Battery", "History", "Explore the historic watchtower near the Gurupura River."),
        ("Pilikula Nisargadhama", "Nature and culture", "Explore the regional park and cultural attractions.")
    ],
    "mysore": [
        ("Mysuru Palace", "Heritage", "Visit the royal palace and its historic interiors."),
        ("Chamundi Hill", "Scenic viewpoint", "See the city from the hilltop and visit the temple area."),
        ("Brindavan Gardens", "Garden", "Walk through the landscaped gardens near the dam."),
        ("St. Philomena's Church", "Architecture", "Admire the neo-Gothic church architecture."),
        ("Devaraja Market", "Local market", "Explore the flower, spice, and produce stalls.")
    ],
    "jaipur": [
        ("Amber Fort", "Heritage", "Explore the hilltop fort and its courtyards."),
        ("Hawa Mahal", "Architecture", "See Jaipur's iconic Palace of Winds façade."),
        ("City Palace Jaipur", "Museum and heritage", "Discover the royal complex and museum."),
        ("Jantar Mantar Jaipur", "Science and heritage", "Explore the historic astronomical instruments."),
        ("Johari Bazaar", "Shopping", "Browse traditional jewelry and local crafts.")
    ],
    "mumbai": [
        ("Gateway of India", "Landmark", "Visit the waterfront monument in South Mumbai."),
        ("Chhatrapati Shivaji Maharaj Vastu Sangrahalaya", "Museum", "Explore art, archaeology, and natural history collections."),
        ("Marine Drive", "Waterfront", "Take a promenade walk along the sea-facing boulevard."),
        ("Chhatrapati Shivaji Maharaj Terminus", "Architecture", "Admire the UNESCO-listed railway station exterior."),
        ("Siddhivinayak Temple", "Heritage", "Visit the well-known temple.")
    ],
    "delhi": [
        ("Qutub Minar", "Heritage", "Explore the UNESCO-listed minaret complex."),
        ("Humayun's Tomb", "Heritage", "Visit the Mughal garden-tomb complex."),
        ("India Gate", "Landmark", "Walk around the ceremonial avenue and memorial."),
        ("Red Fort", "History", "Explore the historic Mughal fort complex."),
        ("Lotus Temple", "Architecture", "See the distinctive Baháʼí House of Worship.")
    ],
    "kerala": [
        ("Alleppey Backwaters", "Nature", "Experience the waterways and village landscapes."),
        ("Fort Kochi", "Culture", "Explore heritage streets and waterfront landmarks."),
        ("Mattancherry Palace", "Heritage", "Visit the historic palace and mural collections."),
        ("Munnar Tea Gardens", "Nature", "Enjoy the rolling tea-estate scenery."),
        ("Kovalam Beach", "Beach", "Spend time along the coastal promenade.")
    ],
    "ooty": [
        ("Government Botanical Garden", "Nature", "Walk through the landscaped gardens."),
        ("Ooty Lake", "Lake", "Enjoy the lakefront and boating area."),
        ("Doddabetta Peak", "Scenic viewpoint", "Take in views from the Nilgiris' high point."),
        ("Nilgiri Mountain Railway", "Scenic railway", "Experience the heritage mountain railway; check schedules.")
    ],
    "paris": [
        ("Eiffel Tower", "Landmark", "Visit the landmark and surrounding Champ de Mars."),
        ("Louvre Museum", "Museum", "Explore the museum's collections; reserve entry where required."),
        ("Notre-Dame Cathedral", "Heritage", "See the cathedral and Île de la Cité."),
        ("Montmartre", "Culture", "Explore the hilltop neighborhood and Sacré-Cœur area."),
        ("Seine River", "Waterfront", "Enjoy a riverside walk.")
    ],
    "tokyo": [
        ("Senso-ji Temple", "Heritage", "Explore the temple and Nakamise shopping street."),
        ("Meiji Jingu", "Culture", "Walk through the forested shrine grounds."),
        ("Shibuya Crossing", "Landmark", "Experience the famous pedestrian crossing."),
        ("Ueno Park", "Nature and culture", "Explore the park and nearby museums."),
        ("teamLab Planets", "Art experience", "Experience the immersive digital art exhibits.")
    ],
    "kyoto": [
        ("Fushimi Inari Taisha", "Heritage", "Walk through the shrine's famous torii gates."),
        ("Kiyomizu-dera", "Heritage", "Visit the hillside temple and wooden terrace."),
        ("Arashiyama Bamboo Grove", "Nature", "Walk through the bamboo grove."),
        ("Nishiki Market", "Food and culture", "Sample local specialties and browse food stalls."),
        ("Gion", "Culture", "Explore Kyoto's historic district respectfully.")
    ],
    "singapore": [
        ("Gardens by the Bay", "Nature", "Explore the waterfront gardens and conservatories."),
        ("Merlion Park", "Landmark", "See the iconic waterfront statue and skyline."),
        ("Singapore Botanic Gardens", "Nature", "Visit the UNESCO-listed tropical garden."),
        ("Chinatown", "Culture and food", "Explore heritage streets and local food centers."),
        ("Sentosa Island", "Leisure", "Choose from beaches and visitor attractions.")
    ],
}

IMAGE_BY_CATEGORY = {
    "heritage": "photo-1511818966892-d7d671e672a2",
    "historic": "photo-1564507592333-c60657eea523",
    "history": "photo-1564507592333-c60657eea523",
    "fort": "photo-1564507592333-c60657eea523",
    "culture": "photo-1518005020951-eccb494ad742",
    "nature": "photo-1441974231531-c6227db76b6e",
    "beach": "photo-1507525428034-b723cf961d3e",
    "food": "photo-1504674900247-0877df9cc836",
    "shopping": "photo- shopping",
    "museum": "photo-1565060169194-19fabf63012e",
    "landmark": "photo-1533105079780-92b9be482077",
    "architecture": "photo-1480714378408-67cf0d13bc1b",
    "default": "photo-1464822759023-fed622ff2c3b",
}

def _maps_url(place: str, destination: str) -> str:
    return "https://www.google.com/maps/search/?api=1&query=" + quote_plus(f"{place}, {destination}")

def _image_url(category: str) -> str:
    key = category.lower()
    photo_id = next((v for k, v in IMAGE_BY_CATEGORY.items() if k in key), IMAGE_BY_CATEGORY["default"])
    if photo_id == "photo- shopping":
        photo_id = "photo-1441986300917-64674bd600d8"
    return f"https://images.unsplash.com/{photo_id}?auto=format&fit=crop&w=1200&q=80"

def _attach_place_links(itinerary: list, destination: str) -> list:
    for day in itinerary:
        for activity in day.get("activities", []):
            title = activity.get("title", destination)
            activity["maps_url"] = _maps_url(title, destination)
            activity.setdefault("image_url", _image_url(activity.get("category", "")))
    return itinerary

def _local_plan(payload: dict):
    start, end = payload["start_date"], payload["end_date"]
    days = (end - start).days + 1
    destination = payload["destination"]
    normalized = destination.lower()
    places = next((v for key, v in DESTINATIONS.items() if key in normalized), None)
    if not places:
        places = [
            (f"{destination} city centre", "Local exploration", "Explore the main visitor area and nearby landmarks."),
            (f"{destination} heritage district", "Culture", "Discover local history, architecture, and cultural sites."),
            (f"{destination} public garden", "Nature", "Take a relaxed walk through a local green space."),
            (f"{destination} local market", "Food and shopping", "Browse local products and try regional specialties."),
            (f"{destination} viewpoint", "Scenic viewpoint", "Look for a recognized viewpoint with a view over the area."),
            (f"{destination} museum", "Museum", "Explore local history and culture through museum exhibits.")
        ]
    pace = payload.get("pace", "balanced")
    selected_interests = [str(item).lower() for item in payload.get("interests", [])]
    if selected_interests:
        matches = [place for place in places if any(term in (place[1] + " " + place[0]).lower() for term in selected_interests)]
        # Keep a varied plan if the selected interests do not match this destination's labels.
        if matches:
            places = matches + [place for place in places if place not in matches]
    transport_mode = payload.get("transport_mode", "mixed")
    transport_guidance = {
        "public": "Prioritize public buses, trains, metro, and shared transport where available; verify routes and schedules before travel.",
        "private": "Prioritize private cabs or a hired car for convenient point-to-point travel; compare fares before booking.",
        "rental": "Suggest self-drive or two-wheeler rental only where suitable; remind travelers to verify licence, insurance, and local rules.",
        "mixed": "Combine walking for nearby stops with public transport and local cabs for longer distances. Compare routes before travel."
    }.get(transport_mode, "Combine walking and local transport based on distance.")
    per_day = 2 if pace == "relaxed" else (4 if pace == "packed" else 3)
    slots = ["09:30", "12:30", "16:00", "19:00"]
    itinerary = []
    for i in range(days):
        day_date = start + timedelta(days=i)
        activities = []
        for j in range(per_day):
            name, category, description = places[(i * per_day + j) % len(places)]
            activities.append({
                "id": f"d{i+1}-a{j+1}", "time": slots[j], "title": name,
                "category": category, "description": description,
                "estimated_cost": round((payload["budget"] * 0.20) / max(days * per_day, 1), 2), "notes": ""
            })
        itinerary.append({
            "day": i + 1, "date": day_date.isoformat(),
            "title": f"Day {i+1} · Explore {destination}",
            "activities": activities,
            "breakfast": "Breakfast at your accommodation or a nearby café",
            "lunch": "Try a well-reviewed local restaurant serving regional dishes",
            "dinner": "Choose a local specialty restaurant",
            "transport": transport_guidance,
            "stay": f"{payload.get('accommodation','comfortable').title()} accommodation in a convenient area",
            "traveler_note": ("Plan suitable for a solo traveler with practical, well-connected stops." if payload.get("traveler_type") == "solo" else "Plan suitable for two travelers with time for shared experiences." if payload.get("traveler_type") == "couple" else f"Plan suitable for a group of {payload.get('group_size', 3)}; confirm group reservations and allow time for everyone to regroup."),
            "costs": {
                "food": round(payload["budget"] * 0.25 / days, 2),
                "accommodation": round(payload["budget"] * 0.35 / days, 2),
                "transport": round(payload["budget"] * 0.15 / days, 2),
                "activities": round(payload["budget"] * 0.20 / days, 2),
                "total": round(payload["budget"] * 0.95 / days, 2)
            }
        })
    return _attach_place_links(itinerary, destination)

def _ensure_costs(itinerary: list, payload: dict) -> list:
    """Attach simple planning estimates when an AI response omits a cost breakdown."""
    days = max(len(itinerary), 1)
    for day in itinerary:
        costs = day.get("costs") or {}
        defaults = {
            "food": round(float(payload["budget"]) * 0.25 / days, 2),
            "accommodation": round(float(payload["budget"]) * 0.35 / days, 2),
            "transport": round(float(payload["budget"]) * 0.15 / days, 2),
            "activities": round(float(payload["budget"]) * 0.20 / days, 2),
            "total": round(float(payload["budget"]) * 0.95 / days, 2),
        }
        for key, value in defaults.items():
            costs.setdefault(key, value)
        day["costs"] = costs
        day.setdefault("traveler_note", ("Plan suitable for a solo traveler with practical, well-connected stops." if payload.get("traveler_type") == "solo" else "Plan suitable for two travelers with time for shared experiences." if payload.get("traveler_type") == "couple" else f"Plan suitable for a group of {payload.get('group_size', 3)}; confirm group reservations and allow time for everyone to regroup."))
    return itinerary

async def _gemini_plan(payload: dict):
    prompt = f"""Create a realistic, geographically sensible travel itinerary for the supplied destination and dates.
Return ONLY a JSON array with exactly one object per trip day. Each day must contain:
day (integer), date (YYYY-MM-DD), title, activities (array), breakfast, lunch, dinner, transport, stay.
Each activity must contain id, time, title, category, description, estimated_cost, notes. Each day must also include costs with food, accommodation, transport, activities, and total numeric estimates.
IMPORTANT: Use real, named tourist attractions, neighborhoods, landmarks, museums, beaches or known local experiences in the destination. Do not invent place names. Spread nearby places on the same day. Include practical meal suggestions and transport guidance. Costs are estimates in the requested currency; keep the total reasonable for the stated budget. Do not claim live availability, current opening hours, or guaranteed prices.
Respect the selected transport preference ({payload.get('transport_mode', 'mixed')}) and traveler type/group size. For groups, avoid overly expensive or impractical solo-only suggestions. Keep total estimated costs within the stated total group budget and show approximate category costs. Preferences and trip details: {json.dumps(payload, default=str)}"""
    body = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.65, "responseMimeType": "application/json"}
    }
    async with httpx.AsyncClient(timeout=75) as client:
        response = await client.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent",
            params={"key": GEMINI_API_KEY}, json=body
        )
        response.raise_for_status()
        raw = response.json()["candidates"][0]["content"]["parts"][0]["text"]
    data = json.loads(raw.strip())
    if not isinstance(data, list) or len(data) != (payload["end_date"] - payload["start_date"]).days + 1:
        raise ValueError("Gemini returned an invalid itinerary or incorrect number of days.")
    return _attach_place_links(_ensure_costs(data, payload), payload["destination"]), "gemini"

async def _openai_plan(payload: dict):
    prompt = ("Create a practical travel itinerary with real, named attractions. Return ONLY valid JSON array. "
        "Each day object must have day,date,title,activities (id,time,title,category,description,estimated_cost,notes),"
        "breakfast,lunch,dinner,transport,stay. Do not claim live availability or verified opening hours.")
    body = {"model": OPENAI_MODEL, "messages": [
        {"role": "system", "content": prompt},
        {"role": "user", "content": json.dumps(payload, default=str)}], "temperature": 0.65}
    async with httpx.AsyncClient(timeout=75) as client:
        response = await client.post(f"{OPENAI_BASE_URL}/chat/completions",
            headers={"Authorization": f"Bearer {OPENAI_API_KEY}", "Content-Type": "application/json"}, json=body)
        response.raise_for_status()
        raw = response.json()["choices"][0]["message"]["content"].strip()
    if raw.startswith("```"):
        raw = raw.split("\n", 1)[1].rsplit("```", 1)[0].strip()
    data = json.loads(raw)
    if not isinstance(data, list) or len(data) != (payload["end_date"] - payload["start_date"]).days + 1:
        raise ValueError("AI returned an invalid itinerary or incorrect number of days.")
    return _attach_place_links(_ensure_costs(data, payload), payload["destination"]), "openai"

async def generate_itinerary(payload: dict):
    if GEMINI_API_KEY:
        return await _gemini_plan(payload)
    if OPENAI_API_KEY:
        return await _openai_plan(payload)
    return _ensure_costs(_local_plan(payload), payload), "local"
