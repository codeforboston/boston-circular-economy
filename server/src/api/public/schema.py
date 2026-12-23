from typing import Literal

from contracts.domain import Address, Availability, Contact, Location, Service
from pydantic import BaseModel, Field


class SearchResult(BaseModel):
    id: str = Field(
        ...,
        description=(
            "Opaque application-level location identifier."
        ),
    )
    name: str
    lat: float
    lon: float
    address: Address
    services: list[Service]
    contact: Contact
    availability: Availability
    last_verified: str | None = None

    @classmethod
    def from_location(cls, location: Location) -> "SearchResult":
        return cls(**location.model_dump())

class SearchResponse(BaseModel):
    results: list[SearchResult] = Field(
        default_factory=list,
        description="A list of search results matching the search criteria.",
    )

class FeedbackInput(BaseModel):
    reaction: Literal["like", "dislike"] = Field(
        ..., description="The user's reaction, either 'like' or 'dislike'."
    )
    message: str | None = Field(
        default=None, description="The feedback message from the user."
    )

class ErrorResponse(BaseModel):
    code: str = Field(
        ...,
        description="The error code representing the type of error."
    )
    message: str = Field(
        ...,
        description="A human-readable message describing the error."
    )
    request_id: str | None = Field(
        default=None,
        description="The unique identifier for the request that caused the error."
    )
    retryable: bool = Field(
        default=False,
        description="Indicates whether the error is retryable."
    )
    details: dict[str, str] | None = Field(
        default=None,
        description="Additional details about the error."
    )