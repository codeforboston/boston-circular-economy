from utils.config import DATA_DIR
from data_store import LocalDataStore
from fastapi import APIRouter, HTTPException, status

from .schema import FeedbackInput, SearchResponse, SearchResult, ErrorResponse

router = APIRouter()


@router.get("/ping")
async def ping():
    return {"message": "pong"}


@router.get(
    "/search",
    response_model=SearchResponse,
    responses={
        status.HTTP_503_SERVICE_UNAVAILABLE: {
            "description": "Location data not ready.",
            "model": ErrorResponse,
        },
        status.HTTP_500_INTERNAL_SERVER_ERROR: {
            "description": "Unexpected error.",
            "model": ErrorResponse
        }
    },
)
def search():
    data_store = LocalDataStore(DATA_DIR)
    try:
        locations = data_store.read_output_locations()
    except FileNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Location data is not available yet.",
        )
    output = [SearchResult.from_location(location) for location in locations]

    return SearchResponse(results=output)


@router.post(
    "/feedback",
    status_code=status.HTTP_201_CREATED,
    responses={
        status.HTTP_501_NOT_IMPLEMENTED: {
            "description": "Feedback submission is not implemented yet.",
            "model": ErrorResponse
        },
        status.HTTP_500_INTERNAL_SERVER_ERROR: {
                "description": "Unexpected error.",
                "model": ErrorResponse
        },
        status.HTTP_422_UNPROCESSABLE_CONTENT:{
            "description": "Invalid input.",
            "model": ErrorResponse
        }
    },
)
# FastApi will reject any input that doesn't match the FeedbackInput schema, throwing 422
# handled in main.py
async def submit_user_feedback(feedback: FeedbackInput):
    # TODO: Store feedback once the backend database is set up, then return 201.
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Feedback submission is not implemented yet.",
    )
