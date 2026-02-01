"""
TrustPulse - Database Persistence Layer
SQLite database for storing alerts, responses, and audit logs
"""

import sqlite3
import json
import os
from datetime import datetime
from typing import Dict, List, Optional
from contextlib import contextmanager

# Database file path
DB_PATH = os.environ.get("TRUSTPULSE_DB_PATH", "trustpulse.db")


@contextmanager
def get_db_connection():
    """Context manager for database connections"""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()


def init_database():
    """Initialize database tables"""
    with get_db_connection() as conn:
        cursor = conn.cursor()
        
        # Alerts table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS alerts (
                id TEXT PRIMARY KEY,
                type TEXT NOT NULL,
                status TEXT DEFAULT 'pending',
                confidence REAL,
                platform TEXT,
                data JSON,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Responses table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS responses (
                id TEXT PRIMARY KEY,
                alert_id TEXT,
                approved INTEGER DEFAULT 0,
                data JSON,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (alert_id) REFERENCES alerts(id)
            )
        """)
        
        # Audit logs table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                event_type TEXT NOT NULL,
                event_data JSON,
                user_id TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Timeline events table (for War Room)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS timeline_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                alert_id TEXT,
                event_type TEXT NOT NULL,
                description TEXT,
                icon TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (alert_id) REFERENCES alerts(id)
            )
        """)
        
        # Configuration table (for dynamic weights)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS config (
                key TEXT PRIMARY KEY,
                value TEXT,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        conn.commit()
        print("✅ Database initialized successfully")


# ==================== ALERT OPERATIONS ====================

def save_alert(alert: Dict) -> bool:
    """Save or update an alert"""
    try:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            
            # Check if alert exists
            cursor.execute("SELECT id FROM alerts WHERE id = ?", (alert.get("id"),))
            exists = cursor.fetchone()
            
            if exists:
                # Update existing alert
                cursor.execute("""
                    UPDATE alerts 
                    SET status = ?, confidence = ?, data = ?, updated_at = ?
                    WHERE id = ?
                """, (
                    alert.get("status", "pending"),
                    alert.get("confidence", 0),
                    json.dumps(alert),
                    datetime.now().isoformat(),
                    alert.get("id")
                ))
            else:
                # Insert new alert
                cursor.execute("""
                    INSERT INTO alerts (id, type, status, confidence, platform, data)
                    VALUES (?, ?, ?, ?, ?, ?)
                """, (
                    alert.get("id"),
                    alert.get("type", "UNKNOWN"),
                    alert.get("status", "pending"),
                    alert.get("confidence", 0),
                    alert.get("platform"),
                    json.dumps(alert)
                ))
                
                # Add timeline event for new alert
                add_timeline_event(
                    alert.get("id"),
                    "alert_created",
                    f"Alert detected: {alert.get('type', 'Unknown')}",
                    "🔍"
                )
            
            conn.commit()
            return True
    except Exception as e:
        print(f"❌ Error saving alert: {e}")
        return False


def get_alert(alert_id: str) -> Optional[Dict]:
    """Get a single alert by ID"""
    try:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT data FROM alerts WHERE id = ?", (alert_id,))
            row = cursor.fetchone()
            if row:
                return json.loads(row["data"])
            return None
    except Exception as e:
        print(f"❌ Error getting alert: {e}")
        return None


def get_alerts_by_status(status: str = None) -> List[Dict]:
    """Get alerts filtered by status"""
    try:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            
            if status:
                cursor.execute(
                    "SELECT data FROM alerts WHERE status = ? ORDER BY created_at DESC",
                    (status,)
                )
            else:
                cursor.execute("SELECT data FROM alerts ORDER BY created_at DESC")
            
            rows = cursor.fetchall()
            return [json.loads(row["data"]) for row in rows]
    except Exception as e:
        print(f"❌ Error getting alerts: {e}")
        return []


def update_alert_status(alert_id: str, status: str, user: str = None) -> bool:
    """Update an alert's status"""
    try:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            
            # Get current alert data
            cursor.execute("SELECT data FROM alerts WHERE id = ?", (alert_id,))
            row = cursor.fetchone()
            if row:
                alert = json.loads(row["data"])
                alert["status"] = status
                alert["updated_at"] = datetime.now().isoformat()
                
                cursor.execute("""
                    UPDATE alerts SET status = ?, data = ?, updated_at = ?
                    WHERE id = ?
                """, (status, json.dumps(alert), datetime.now().isoformat(), alert_id))
                
                # Add timeline event
                add_timeline_event(
                    alert_id,
                    f"status_{status}",
                    f"Status changed to {status}" + (f" by {user}" if user else ""),
                    "✅" if status == "verified" else "🚨" if status == "escalated" else "❌"
                )
                
                conn.commit()
                return True
            return False
    except Exception as e:
        print(f"❌ Error updating alert status: {e}")
        return False


def clear_alerts() -> bool:
    """Clear all alerts (for demo reset)"""
    try:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM alerts")
            cursor.execute("DELETE FROM timeline_events")
            conn.commit()
            return True
    except Exception as e:
        print(f"❌ Error clearing alerts: {e}")
        return False


# ==================== RESPONSE OPERATIONS ====================

def save_response(response: Dict) -> bool:
    """Save or update a response package"""
    try:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            
            cursor.execute("SELECT id FROM responses WHERE id = ?", (response.get("id"),))
            exists = cursor.fetchone()
            
            if exists:
                cursor.execute("""
                    UPDATE responses 
                    SET approved = ?, data = ?, updated_at = ?
                    WHERE id = ?
                """, (
                    1 if response.get("approved") else 0,
                    json.dumps(response),
                    datetime.now().isoformat(),
                    response.get("id")
                ))
            else:
                cursor.execute("""
                    INSERT INTO responses (id, alert_id, approved, data)
                    VALUES (?, ?, ?, ?)
                """, (
                    response.get("id"),
                    response.get("based_on_alert"),
                    1 if response.get("approved") else 0,
                    json.dumps(response)
                ))
            
            conn.commit()
            return True
    except Exception as e:
        print(f"❌ Error saving response: {e}")
        return False


def get_response(response_id: str) -> Optional[Dict]:
    """Get a response by ID"""
    try:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT data FROM responses WHERE id = ?", (response_id,))
            row = cursor.fetchone()
            if row:
                return json.loads(row["data"])
            return None
    except Exception as e:
        print(f"❌ Error getting response: {e}")
        return None


# ==================== AUDIT LOG OPERATIONS ====================

def add_audit_log(event_type: str, event_data: Dict, user_id: str = None) -> bool:
    """Add an entry to the audit log"""
    try:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO audit_logs (event_type, event_data, user_id)
                VALUES (?, ?, ?)
            """, (event_type, json.dumps(event_data), user_id))
            conn.commit()
            return True
    except Exception as e:
        print(f"❌ Error adding audit log: {e}")
        return False


def get_audit_logs(limit: int = 50) -> List[Dict]:
    """Get recent audit logs"""
    try:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT event_type, event_data, user_id, timestamp
                FROM audit_logs
                ORDER BY timestamp DESC
                LIMIT ?
            """, (limit,))
            
            rows = cursor.fetchall()
            return [{
                "event_type": row["event_type"],
                "data": json.loads(row["event_data"]) if row["event_data"] else {},
                "user_id": row["user_id"],
                "timestamp": row["timestamp"]
            } for row in rows]
    except Exception as e:
        print(f"❌ Error getting audit logs: {e}")
        return []


# ==================== TIMELINE OPERATIONS ====================

def add_timeline_event(alert_id: str, event_type: str, description: str, icon: str = "📌") -> bool:
    """Add a timeline event for an alert"""
    try:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO timeline_events (alert_id, event_type, description, icon)
                VALUES (?, ?, ?, ?)
            """, (alert_id, event_type, description, icon))
            conn.commit()
            return True
    except Exception as e:
        print(f"❌ Error adding timeline event: {e}")
        return False


def get_timeline_events(alert_id: str = None) -> List[Dict]:
    """Get timeline events, optionally filtered by alert_id"""
    try:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            
            if alert_id:
                cursor.execute("""
                    SELECT id, alert_id, event_type, description, icon, timestamp
                    FROM timeline_events
                    WHERE alert_id = ?
                    ORDER BY timestamp ASC
                """, (alert_id,))
            else:
                cursor.execute("""
                    SELECT id, alert_id, event_type, description, icon, timestamp
                    FROM timeline_events
                    ORDER BY timestamp DESC
                    LIMIT 50
                """)
            
            rows = cursor.fetchall()
            return [{
                "id": row["id"],
                "alert_id": row["alert_id"],
                "event_type": row["event_type"],
                "description": row["description"],
                "icon": row["icon"],
                "timestamp": row["timestamp"]
            } for row in rows]
    except Exception as e:
        print(f"❌ Error getting timeline events: {e}")
        return []


# ==================== CONFIG OPERATIONS ====================

def get_config(key: str, default: str = None) -> Optional[str]:
    """Get a configuration value"""
    try:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT value FROM config WHERE key = ?", (key,))
            row = cursor.fetchone()
            if row:
                return row["value"]
            return default
    except Exception as e:
        print(f"❌ Error getting config: {e}")
        return default


def set_config(key: str, value: str) -> bool:
    """Set a configuration value"""
    try:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT OR REPLACE INTO config (key, value, updated_at)
                VALUES (?, ?, ?)
            """, (key, value, datetime.now().isoformat()))
            conn.commit()
            return True
    except Exception as e:
        print(f"❌ Error setting config: {e}")
        return False


def get_detection_weights() -> Dict:
    """Get detection weights from config or return defaults"""
    try:
        weights_json = get_config("detection_weights")
        if weights_json:
            return json.loads(weights_json)
    except:
        pass
    
    # Default weights
    return {
        "temporal": 0.3,
        "geographic": 0.25,
        "consistency": 0.2,
        "volume": 0.25
    }


def set_detection_weights(weights: Dict) -> bool:
    """Save detection weights to config"""
    return set_config("detection_weights", json.dumps(weights))


# Initialize database on import
init_database()
