import json
import sys
from pathlib import Path

from data_store.local_data_store import LocalDataStore
from fastapi.testclient import TestClient
import logging

TEST_FILE = Path(__file__).resolve()
REPO_ROOT = TEST_FILE.parents[4]
SERVER_SRC = TEST_FILE.parents[2]
sys.path.insert(0, str(REPO_ROOT))
sys.path.insert(0, str(SERVER_SRC))

import main
from utils.logger_config import JsonFormatter

client = TestClient(main.app)


# Mock functions for tests

def mock_request_id():
    return "test-request-id"

def raise_unexpected_error(self):
        raise RuntimeError("internal detail that should not reach the client")

# Tests for main app
def test_app_metadata():
    assert main.app.title == "Boston Circular Economy API"
    assert main.app.description == "API for interacting with server-side functionalities"
    assert main.app.version == "0.1.0"

def test_ping():
    response = client.get("/api/v1/ping")

    assert response.status_code == 200
    assert response.json() == {"message": "pong"}

# Error Handler Tests
def test_feedback_submission_error(monkeypatch):
    monkeypatch.setattr(
        main.uuid,
        "uuid4",
        mock_request_id,
    )

    response = client.post(
        "/api/v1/feedback",
        json={
            "reaction": "like",
            "message": "A test feedback message",
        },
    )

    assert response.status_code == 501
    assert response.json() == {
        "code": "SERVICE_UNAVAILABLE",
        "message": "Feedback submission is not implemented yet.",
        "request_id": "test-request-id",
        "retryable": False,
        "details": None,
    }
    assert "internal detail that should not reach the client" not in str(response.json())

def test_file_not_found(monkeypatch):
    monkeypatch.setattr(
            main.uuid,
            "uuid4",
            mock_request_id,
        )

    response = client.get("/api/v1/search")

    assert response.status_code == 503
    assert response.json() == {
        "code" : "LOCATION_DATA_UNAVAILABLE",
        "message": "Location data is not available yet.",
        "request_id": "test-request-id",
        "retryable": False,
        "details": None,
    }

def test_request_validation_handler(monkeypatch):
    monkeypatch.setattr(
            main.uuid,
            "uuid4",
            mock_request_id,
        )
    response = client.post("/api/v1/feedback", json={"invalid": "data"})
 
    assert response.status_code == 422
    assert response.json() == {
            "code": "INVALID_INPUT",
            "message": "Request validation failed",
            "request_id": "test-request-id",
            "retryable": True,
            "details": None,
        }

def test_generic_error_handler(monkeypatch):

    monkeypatch.setattr(
        LocalDataStore,
        "read_output_locations",
        raise_unexpected_error,
    )

    monkeypatch.setattr(
            main.uuid,
            "uuid4",
            mock_request_id,
        )

    # Return an HTTP response even if the app doesn't handle the exception.
    test_client = TestClient(main.app, raise_server_exceptions=False)
    response = test_client.get("/api/v1/search")

    assert response.status_code == 500
    assert response.json() == {
        "code": "INTERNAL_SERVER_ERROR",
        "message": "An unexpected error occurred",
        "request_id": "test-request-id",
        "retryable": False,
        "details": None,
    }


# Middleware tests
def test_middleware_sets_header_on_successful_requests(monkeypatch):
    monkeypatch.setattr(
        main.uuid,
        "uuid4",
        mock_request_id,
    )

    response = client.get("/api/v1/ping")

    assert response.status_code == 200
    assert response.headers["X-Request-ID"] == "test-request-id"

def test_middleware_sets_header_on_error_responses(monkeypatch):
    monkeypatch.setattr(
        main.uuid,
        "uuid4",
        mock_request_id,
    )

    monkeypatch.setattr(
            LocalDataStore,
            "read_output_locations",
            raise_unexpected_error,
        )

    test_client = TestClient(main.app, raise_server_exceptions=False)
    response = test_client.get("/api/v1/search")

    assert response.status_code == 500
    assert response.headers["X-Request-ID"] == "test-request-id"

# Logger tests
def test_logging_generic_handler(monkeypatch, caplog):
    monkeypatch.setattr(
           LocalDataStore,
           "read_output_locations",
           raise_unexpected_error,
       )
   
    monkeypatch.setattr(
            main.uuid,
            "uuid4",
            mock_request_id,
        )
   
    test_client = TestClient(main.app, raise_server_exceptions=False)
    caplog.set_level(logging.ERROR)
    test_client.get("/api/v1/search")

    records = [
        record
        for record in caplog.records
        if record.name == "main"
        and record.getMessage() == "Unhandled request exception"
    ]
    assert len(records) == 1
    record = records[0]
    assert record.request_id == "test-request-id"
    assert record.method == "GET"
    assert record.path == "/api/v1/search"
    assert record.error_code == "INTERNAL_SERVER_ERROR"
    assert record.exc_info is not None

    
    
def test_logging_input_validation(monkeypatch, caplog):
    monkeypatch.setattr(
         main.uuid,
         "uuid4",
         mock_request_id,
    )
    caplog.set_level(logging.INFO, logger="main")
    client.post("/api/v1/feedback", json={"invalid": "data"})
    
    records = [
        record
        for record in caplog.records
        if record.name == "main"
        and record.getMessage() == "Request validation failed"
    ]
    assert len(records) == 1
    
    record = records[0]
    assert record.request_id == "test-request-id"
    assert record.method == "POST"
    assert record.path == "/api/v1/feedback"
    assert record.error_code == "INVALID_INPUT"

def test_logging_file_not_found(monkeypatch, caplog):
    monkeypatch.setattr(
            main.uuid,
            "uuid4",
            mock_request_id,
        )
    caplog.set_level(logging.INFO, logger="main")
    client.get("/api/v1/search")

    records = [
        record
        for record in caplog.records
        if record.name == "main"
        and record.getMessage() == "Location data is not available yet."
    ]
    assert len(records) == 1

    record = records[0]
    assert record.request_id == "test-request-id"
    assert record.method == "GET"
    assert record.path == "/api/v1/search"
    assert record.error_code == "LOCATION_DATA_UNAVAILABLE"

def test_logging_formatter():
    record = logging.LogRecord(
        name="server.test",
        level=logging.INFO,
        pathname=__file__,
        lineno=1,
        msg="Request succeeded",
        args=(),
        exc_info=None,
    )
    record.request_id = "test-request-id"
    record.method = "GET"
    record.path = "/api/v1/search"
    record.status = 200
    record.error_code = "OK"
    record.duration_ms = 12.5

    formatted = JsonFormatter().format(record)
    log_entry = json.loads(formatted)

    assert log_entry["level"] == "INFO"
    assert log_entry["logger"] == "server.test"
    assert log_entry["message"] == "Request succeeded"
    assert log_entry["request_id"] == "test-request-id"
    assert log_entry["method"] == "GET"
    assert log_entry["path"] == "/api/v1/search"
    assert log_entry["status"] == 200
    assert log_entry["error_code"] == "OK"
    assert log_entry["duration_ms"] == 12.5
    assert "timestamp" in log_entry