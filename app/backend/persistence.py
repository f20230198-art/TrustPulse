"""
TrustPulse - Data Persistence Layer
File-based storage for alerts, responses, and audit logs
"""

import json
import os
from datetime import datetime
from typing import Dict, List, Optional, Any
from pathlib import Path
import threading

# Lock for thread-safe file operations
_file_lock = threading.Lock()

# Data directory for persistent storage
DATA_DIR = Path(__file__).parent.parent.parent / "data" / "persistence"

def ensure_data_dir():
    """Ensure the data directory exists"""
    DATA_DIR.mkdir(parents=True, exist_ok=True)


def _get_file_path(collection: str) -> Path:
    """Get the file path for a collection"""
    ensure_data_dir()
    return DATA_DIR / f"{collection}.json"


def _load_collection(collection: str) -> Dict:
    """Load a collection from file"""
    filepath = _get_file_path(collection)
    try:
        if filepath.exists():
            with open(filepath, 'r', encoding='utf-8') as f:
                return json.load(f)
    except (json.JSONDecodeError, IOError) as e:
        print(f"Warning: Could not load {collection}: {e}")
    return {}


def _save_collection(collection: str, data: Dict) -> bool:
    """Save a collection to file"""
    filepath = _get_file_path(collection)
    try:
        with _file_lock:
            with open(filepath, 'w', encoding='utf-8') as f:
                json.dump(data, f, indent=2, default=str)
        return True
    except IOError as e:
        print(f"Error saving {collection}: {e}")
        return False


# ==================== ALERTS ====================

def save_alert(alert_id: str, alert: Dict) -> bool:
    """Save an alert to persistent storage"""
    alerts = _load_collection("alerts")
    alert["last_updated"] = datetime.now().isoformat()
    alerts[alert_id] = alert
    return _save_collection("alerts", alerts)


def load_alerts() -> Dict:
    """Load all alerts from persistent storage"""
    return _load_collection("alerts")


def get_alert(alert_id: str) -> Optional[Dict]:
    """Get a specific alert"""
    alerts = _load_collection("alerts")
    return alerts.get(alert_id)


def delete_alert(alert_id: str) -> bool:
    """Delete an alert"""
    alerts = _load_collection("alerts")
    if alert_id in alerts:
        del alerts[alert_id]
        return _save_collection("alerts", alerts)
    return False


def clear_alerts() -> bool:
    """Clear all alerts"""
    return _save_collection("alerts", {})


# ==================== RESPONSES ====================

def save_response(response_id: str, response: Dict) -> bool:
    """Save a response to persistent storage"""
    responses = _load_collection("responses")
    response["last_updated"] = datetime.now().isoformat()
    responses[response_id] = response
    return _save_collection("responses", responses)


def load_responses() -> Dict:
    """Load all responses"""
    return _load_collection("responses")


def get_response(response_id: str) -> Optional[Dict]:
    """Get a specific response"""
    responses = _load_collection("responses")
    return responses.get(response_id)


def clear_responses() -> bool:
    """Clear all responses"""
    return _save_collection("responses", {})


# ==================== AUDIT LOGS ====================

def append_audit_log(event: Dict) -> bool:
    """Append an event to the audit log"""
    logs = _load_collection("audit_log")
    if "events" not in logs:
        logs["events"] = []
    
    event["logged_at"] = datetime.now().isoformat()
    logs["events"].append(event)
    
    # Keep only last 1000 events
    if len(logs["events"]) > 1000:
        logs["events"] = logs["events"][-1000:]
    
    return _save_collection("audit_log", logs)


def load_audit_log(limit: int = 50) -> List[Dict]:
    """Load recent audit log entries"""
    logs = _load_collection("audit_log")
    events = logs.get("events", [])
    return list(reversed(events[-limit:]))


def clear_audit_log() -> bool:
    """Clear the audit log"""
    return _save_collection("audit_log", {"events": []})


# ==================== SESSION STATE ====================

def save_session_state(state: Dict) -> bool:
    """Save session state (dashboard stats, etc.)"""
    state["saved_at"] = datetime.now().isoformat()
    return _save_collection("session_state", state)


def load_session_state() -> Dict:
    """Load session state"""
    return _load_collection("session_state")


# ==================== API TOKENS (Simple Auth) ====================

def save_api_token(token_id: str, token_data: Dict) -> bool:
    """Save an API token"""
    tokens = _load_collection("api_tokens")
    token_data["created_at"] = datetime.now().isoformat()
    tokens[token_id] = token_data
    return _save_collection("api_tokens", tokens)


def validate_api_token(token: str) -> Optional[Dict]:
    """Validate an API token and return token data"""
    tokens = _load_collection("api_tokens")
    for token_id, token_data in tokens.items():
        if token_data.get("token") == token and token_data.get("active", True):
            return token_data
    return None


def init_default_token():
    """Initialize a default demo token"""
    tokens = _load_collection("api_tokens")
    if not tokens:
        save_api_token("demo_token", {
            "token": "trustpulse-demo-2024",
            "name": "Demo Token",
            "role": "admin",
            "active": True
        })
        print("✅ Initialized default API token: trustpulse-demo-2024")


# Initialize on import
ensure_data_dir()
init_default_token()
