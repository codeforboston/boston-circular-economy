import logging
import logging.config

from api.public.router import router as public_router
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from api.public.schema import ErrorResponse
from utils.logger_config import CONFIG
from utils.constants import ERROR_CODES
import uuid

logger = logging.getLogger(__name__)

CONFIG = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "simple": {
          "format": (
                "%(levelname)8s %(name)s "
                "request_id=%(request_id)s "
                "method=%(method)s "
                "path=%(path)s "
                "error_code=%(error_code)s "
                "%(message)s"
            ),
            "defaults": {
                "request_id": "-",
                "method": "-",
                "path": "-",
                "error_code": "-",
            },
        }
    },
    "handlers": {
        "stdout": {
            "class": "logging.StreamHandler",
            "level": "INFO",
            "formatter": "simple",
            "stream": "ext://sys.stdout",
        },
        "stderr": {
            "class": "logging.StreamHandler",
            "level": "ERROR",
            "formatter": "simple",
            "stream": "ext://sys.stderr",
        }
    },
    "root": {
        "level": "INFO",
        "handlers": ["stdout", "stderr"]
    }
}

def filter_maker(level):
    level = getattr(logging, level)

    def filter(record):
        return record.levelno <= level

    return filter

logging.config.dictConfig(CONFIG)


def get_application() -> FastAPI:

    app = FastAPI(
        title="Boston Circular Economy API",
        description="API for interacting with server-side functionalities",
        version="0.1.0",
    )
    
    app.include_router(
        public_router,
        prefix="/api/v1",
        tags=["public"],
    )
    
    logger.info("App is running", extra={})

    return app


app = get_application()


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

    logger.info(
        str(error.detail),
        extra={
            "request_id": request.state.request_id,
            "method": request.method,
            "path": request.url.path,
            "error_code": ERROR_CODES.get(error.status_code, "UNKNOWN_ERROR"),
        },
        exc_info=(type(error), error, error.__traceback__),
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
        exc_info=(type(error), error, error.__traceback__),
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
