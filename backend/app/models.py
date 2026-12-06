from datetime import date
from typing import Literal
from pydantic import BaseModel, Field, model_validator

class TripRequest(BaseModel):
    destination: str = Field(min_length=2, max_length=100)
    start_date: date
    end_date: date
    budget: float = Field(gt=0, le=100000000)
    currency: str = Field(default="INR", min_length=3, max_length=3)
    traveler_type: Literal["solo", "couple", "group"] = "solo"
    group_size: int = Field(default=1, ge=1, le=30)
    pace: Literal["relaxed", "balanced", "packed"] = "balanced"
    accommodation: Literal["budget", "comfortable", "premium"] = "comfortable"
    transport_mode: Literal["public", "private", "rental", "mixed"] = "mixed"
    interests: list[str] = Field(default_factory=lambda: ["sightseeing"], max_length=12)
    notes: str = Field(default="", max_length=1000)

    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date < self.start_date:
            raise ValueError("End date must be on or after start date.")
        days = (self.end_date - self.start_date).days + 1
        if days > 21:
            raise ValueError("Please choose a trip of 21 days or fewer.")
        if self.traveler_type == "solo":
            self.group_size = 1
        elif self.traveler_type == "couple":
            self.group_size = 2
        elif self.group_size < 3:
            raise ValueError("A group trip must include at least 3 travelers.")
        return self
