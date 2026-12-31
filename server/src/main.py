import logging
import logging.config
from contextlib import asynccontextmanager

from api.public.router import router as public_router
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from api.public.schema import ErrorResponse
from utils.logger_config import CONFIG
from utils.constants import ERROR_CODES
import uuid
import time

logger = logging.getLogger(__name__)
logging.config.dictConfig(CONFIG)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("App is running", extra={})
    yield

def get_application() -> FastAPI:

    app = FastAPI(
        title="Boston Circular Economy API",
        description="API for interacting with server-side functionalities",
        version="0.1.0",
        lifespan=lifespan,
    )
    
    app.include_router(
        public_router,
        prefix="/api/v1",
        tags=["public"],
    )
    
    return app


app = get_application()

"""Middleware to add a unique request ID header to each request and response."""
@app.middleware("http")
async def middleware(request: Request, call_next):
    # Before processing request
    start_time = time.perf_counter()
    # generate request id
    request_id = str(uuid.uuid4())
    request.state.request_id = request_id
    
    response = await call_next(request)
    
    # After processing request
    response_time = time.perf_counter() - start_time
    # add request id to response header
    response.headers["X-Request-ID"] = request_id
    
    # log request status and details
    extra={"status": response.status_code, "request_id": request_id, "method": request.method,"path": request.url.path, "duration_ms": round(response_time * 1000, 2)}

    if response.status_code >= 400:
        logger.error("Request failed", extra=extra)
    else:
        logger.info("Request succeeded", extra=extra)
    
    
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

    logger.info(
        str(error.detail),
        extra={
            "request_id": request.state.request_id,
            "method": request.method,
            "path": request.url.path,
            "error_code": ERROR_CODES.get(error.status_code, "UNKNOWN_ERROR"),
        },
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

    logger.info(
        "Request validation failed",
        extra={
            "request_id": request.state.request_id,
            "method": request.method,
            "path": request.url.path,
            "error_code": "INVALID_INPUT",
        },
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
    
    logger.error(
    "Unhandled request exception",
    extra={
        "request_id": request.state.request_id,
        "method": request.method,
        "path": request.url.path,
        "error_code": "INTERNAL_SERVER_ERROR",
    },
    exc_info=(type(error), error, error.__traceback__),
    )
    
    
    return JSONResponse(
        status_code=500,
        content=error_response.model_dump(),
        headers={"X-Request-ID": request.state.request_id},
    )
