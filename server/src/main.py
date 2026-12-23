from api.public.router import router as public_router
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from api.public.schema import ErrorResponse
from utils.constants import ERROR_CODES
import uuid

app = FastAPI(
    title="Boston Circular Economy API",
    description="API for interacting with server-side functionalities",
    version="0.1.0",
)

"""Middleware to add a unique request ID header to each request and response."""
@app.middleware("http")
async def add_request_header(request: Request, call_next):
    request_id = str(uuid.uuid4())
    request.state.request_id = request_id
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response

"""This registers a custom exception handler for HTTPException.
The handler converts the HTTPException into a structured JSON response."""
@app.exception_handler(HTTPException)
def handle_HTTPException(request: Request, error: HTTPException) -> JSONResponse:
    error_response = ErrorResponse(
    code=ERROR_CODES.get(error.status_code, "UNKNOWN_ERROR"),
    message=str(error.detail),
    request_id=request.state.request_id,
    retryable=False,
    details=None,
    )
    # construct an instance of schema, convert resulting pydantic object into regular dictionary and return as JSON
    return JSONResponse(
        status_code=error.status_code,
        content=error_response.model_dump(),
    )


"""Handles request validation errors."""
@app.exception_handler(RequestValidationError)
def handle_request_validation_error(request: Request, error: RequestValidationError) -> JSONResponse:
    error_response = ErrorResponse(
        code=ERROR_CODES.get(422, "INVALID_INPUT"),
        message="Request validation failed",
        request_id=request.state.request_id,
        retryable=True,
        details=None,
    )
    # Error path will not be handled by the middleware, so we manually add the request ID header.
    return JSONResponse(
        status_code=422,
        content=error_response.model_dump(),
        headers={"X-Request-ID": request.state.request_id},
    )

"""This handles all other exceptions."""
@app.exception_handler(Exception)
def handle_generic_exception(request: Request, error: Exception) -> JSONResponse:
    error_response = ErrorResponse(
        code=ERROR_CODES.get(500, "INTERNAL_SERVER_ERROR"),
        message="An unexpected error occurred",
        request_id=request.state.request_id,
        retryable=False,
        details=None,
    )
    return JSONResponse(
        status_code=500,
        content=error_response.model_dump(),
        headers={"X-Request-ID": request.state.request_id},
    )

app.include_router(
    public_router,
    prefix="/api/v1",
    tags=["public"],
)