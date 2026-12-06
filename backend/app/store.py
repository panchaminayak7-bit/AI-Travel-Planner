from typing import Any
from .config import SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

_memory: dict[str, dict[str, Any]] = {}
_client = None

def _supabase():
    global _client
    if not (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY):
        return None
    if _client is None:
        from supabase import create_client
        _client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    return _client

def save_trip(trip: dict):
    client = _supabase()
    if client:
        client.table("trips").upsert(trip).execute()
    else:
        _memory[trip["id"]] = trip
    return trip

def list_trips():
    client = _supabase()
    if client:
        result = client.table("trips").select("*").order("created_at", desc=True).execute()
        return result.data or []
    return sorted(_memory.values(), key=lambda x: x.get("created_at", ""), reverse=True)

def get_trip(trip_id: str):
    client = _supabase()
    if client:
        result = client.table("trips").select("*").eq("id", trip_id).limit(1).execute()
        return result.data[0] if result.data else None
    return _memory.get(trip_id)

def delete_trip(trip_id: str):
    client = _supabase()
    if client:
        client.table("trips").delete().eq("id", trip_id).execute()
    else:
        _memory.pop(trip_id, None)
