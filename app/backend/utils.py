"""
TrustPulse - Utility Functions
Helper functions for audit logging, safety guardrails, and common operations
"""

import json
import os
from datetime import datetime
from typing import Dict, List, Any, Optional

# Audit log storage (in-memory for demo, would be database in production)
AUDIT_LOG: List[Dict] = []

# Safety guardrails - hard-coded restrictions
FORBIDDEN_ACTIONS = [
    "auto_post_responses",
    "access_personal_customer_data",
    "make_financial_promises",
    "blame_individuals",
    "use_absolute_certainty",
    "act_without_human_approval"
]

REQUIRED_ELEMENTS = [
    "confidence_score_display",
    "reasoning_explanation",
    "human_approval_checkpoint",
    "audit_trail_logging",
    "uncertainty_acknowledgment"
]

# Official Mashreq domains and contacts
OFFICIAL_DOMAINS = ["mashreqbank.com", "mashreq.ae", "mashreq.com"]
OFFICIAL_EMAILS = ["@mashreqbank.com", "@mashreq.ae"]
OFFICIAL_PHONES = ["+971-4-XXX-XXXX", "800-MASHREQ", "04-XXX-XXXX"]

def get_current_timestamp() -> str:
    """Get current timestamp in ISO format"""
    return datetime.now().isoformat()

def log_audit_event(
    event_type: str, 
    details: Dict, 
    user: str = "system",
    session_id: str = None,
    ip_address: str = None
) -> Dict:
    """
    Log an event to the audit trail with enhanced context
    
    Args:
        event_type: Type of event (e.g., "ALERT_ACTION", "AUTH_FAILED")
        details: Event-specific details
        user: User who triggered the event
        session_id: Optional session identifier
        ip_address: Optional client IP address
    """
    event_id = f"EVT_{datetime.now().strftime('%Y_%m_%d')}_{len(AUDIT_LOG) + 1:03d}"
    
    # Determine severity based on event type
    severity_map = {
        "AUTH_FAILED": "WARN",
        "ESCALATED": "HIGH",
        "SCAM_DETECTED": "HIGH",
        "CRISIS_DETECTED": "HIGH",
        "AI_SOLUTIONS_GENERATED": "INFO",
        "AI_SOLUTIONS_FALLBACK": "WARN",
        "ALERT_ACTION": "INFO",
        "RESPONSE_APPROVED": "INFO",
        "RESPONSE_REJECTED": "WARN",
    }
    severity = severity_map.get(event_type, "INFO")
    
    audit_entry = {
        "event_id": event_id,
        "timestamp": get_current_timestamp(),
        "event_type": event_type,
        "severity": severity,
        "user": user,
        "session_id": session_id or "N/A",
        "ip_address": ip_address or "N/A",
        "details": details
    }
    
    AUDIT_LOG.append(audit_entry)
    return audit_entry

def get_audit_log(limit: int = 50) -> List[Dict]:
    """Get recent audit log entries"""
    return list(reversed(AUDIT_LOG[-limit:]))

def clear_audit_log():
    """Clear audit log (for demo reset)"""
    global AUDIT_LOG
    AUDIT_LOG = []

def validate_output(alert: Dict) -> Dict:
    """
    Validate that an alert meets all safety requirements
    Returns validation result with any issues found
    """
    issues = []
    
    # Check for required elements
    if "confidence" not in alert:
        issues.append("Missing confidence score")
    if "reasoning" not in alert:
        issues.append("Missing reasoning explanation")
    if "requires_approval" not in alert or not alert.get("requires_approval"):
        issues.append("Must require human approval")
    
    # Check for forbidden content
    text_content = json.dumps(alert).lower()
    if "100%" in text_content or "definitely" in text_content or "certainly" in text_content:
        issues.append("Contains absolute certainty language")
    
    return {
        "valid": len(issues) == 0,
        "issues": issues
    }

def calculate_sentiment_score(text: str) -> str:
    """Simple sentiment analysis based on keywords"""
    text_lower = text.lower()
    
    negative_keywords = [
        "not working", "failed", "error", "stuck", "down", "broken",
        "angry", "frustrated", "terrible", "worst", "scam", "fraud",
        "😤", "😡", "😠", "💢", "👎"
    ]
    
    positive_keywords = [
        "great", "excellent", "thank", "love", "awesome", "amazing",
        "helpful", "fixed", "resolved", "works", "good",
        "😊", "👍", "❤️", "🎉", "✨"
    ]
    
    negative_count = sum(1 for kw in negative_keywords if kw in text_lower)
    positive_count = sum(1 for kw in positive_keywords if kw in text_lower)
    
    if negative_count > positive_count:
        return "negative"
    elif positive_count > negative_count:
        return "positive"
    else:
        return "neutral"

def extract_locations(text: str) -> List[str]:
    """Extract location mentions from text - comprehensive UAE coverage"""
    locations = [
        # Dubai Areas
        "Dubai Mall", "Mall of Emirates", "Business Bay", "Downtown Dubai", "Downtown",
        "DIFC", "Dubai Marina", "Marina", "JBR", "Jumeirah Beach", "Jumeirah",
        "Palm Jumeirah", "The Palm", "Al Barsha", "Deira", "Bur Dubai",
        "Silicon Oasis", "DSO", "Sports City", "Motor City", "Dubai Hills",
        "Mirdif", "Al Qusais", "Al Nahda", "Karama", "Satwa", "Trade Centre",
        "Festival City", "Creek", "Dubai Creek", "Ibn Battuta", "Discovery Gardens",
        "JLT", "Jumeirah Lake Towers", "Tecom", "Internet City", "Media City",
        "Knowledge Village", "Healthcare City", "Academic City", "Production City",
        "Al Quoz", "Ras Al Khor", "Warqa", "Muhaisnah",
        # Abu Dhabi
        "Abu Dhabi", "Al Reem Island", "Yas Island", "Saadiyat", "Corniche",
        "Khalidiya", "Mushrif", "Mussafah", "Al Ain", "Madinat Zayed",
        # Other Emirates
        "Sharjah", "Al Majaz", "Sahara Centre", "Al Nahda Sharjah",
        "Ajman", "RAK", "Ras Al Khaimah", "Fujairah", "UAQ", "Umm Al Quwain",
        # Generic/Online
        "online", "mobile", "app", "website", "all branches", "nationwide"
    ]
    
    found = []
    text_lower = text.lower()
    for loc in locations:
        if loc.lower() in text_lower:
            found.append(loc)
    
    return found

def extract_urls(text: str) -> List[str]:
    """Extract URLs from text"""
    import re
    url_pattern = r'https?://[^\s]+|[a-zA-Z0-9-]+\.[a-zA-Z]{2,}[^\s]*'
    urls = re.findall(url_pattern, text)
    return [url.rstrip('.,!?') for url in urls]

def is_official_domain(url: str) -> bool:
    """Check if URL is an official Mashreq domain"""
    url_lower = url.lower()
    return any(domain in url_lower for domain in OFFICIAL_DOMAINS)

def format_confidence_bar(confidence: float, width: int = 10) -> str:
    """Create a visual confidence bar"""
    filled = int(confidence * width)
    empty = width - filled
    return "█" * filled + "░" * empty

def get_urgency_level(confidence: float, is_system_wide: bool = False) -> Dict:
    """Determine urgency level based on confidence and scope"""
    if confidence >= 0.9 or is_system_wide:
        return {
            "level": "CRITICAL",
            "response_window": "30 minutes",
            "color": "red"
        }
    elif confidence >= 0.7:
        return {
            "level": "HIGH",
            "response_window": "1 hour",
            "color": "orange"
        }
    elif confidence >= 0.5:
        return {
            "level": "MEDIUM",
            "response_window": "4 hours",
            "color": "yellow"
        }
    else:
        return {
            "level": "LOW",
            "response_window": "Monitor only",
            "color": "green"
        }

def get_confidence_label(confidence: float) -> str:
    """Get human-readable confidence label"""
    if confidence >= 0.91:
        return "Very High"
    elif confidence >= 0.71:
        return "High"
    elif confidence >= 0.41:
        return "Medium"
    else:
        return "Low"
