import sys
from pathlib import Path

from data_store.local_data_store import LocalDataStore
from fastapi.testclient import TestClient
import uuid

TEST_FILE = Path(__file__).resolve()
REPO_ROOT = TEST_FILE.parents[4]
SERVER_SRC = TEST_FILE.parents[2]
sys.path.insert(0, str(REPO_ROOT))
sys.path.insert(0, str(SERVER_SRC))

import main


client = TestClient(main.app)

def test_app_metadata():
    assert main.app.title == "Boston Circular Economy API"
    assert main.app.description == "API for interacting with server-side functionalities"
    assert main.app.version == "0.1.0"


def test_ping():
    response = client.get("/api/v1/ping")

    assert response.status_code == 200
    assert response.json() == {"message": "pong"}

def mock_request_id():
    return "test-request-id"

def raise_unexpected_error(self):
        raise RuntimeError("internal detail that should not reach the client")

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

def test_all_other_errors(monkeypatch):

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

