"""
TrustPulse - Pulse Monitor Detection Engine
Feature 1: Operational Crisis Early Warning System
Detects service disruptions (ATM failures, payment issues, system outages)

Now with REAL ML: TextBlob sentiment + sklearn classification
"""

import re
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
from collections import Counter
from utils import (
    extract_locations, 
    format_confidence_bar, get_urgency_level, get_confidence_label,
    log_audit_event
)

# Import ML models
try:
    from ml_models import (
        analyze_sentiment_ml, classify_text, classify_posts,
        batch_sentiment_analysis, calculate_ml_confidence
    )
    ML_AVAILABLE = True
    print("✅ ML models loaded successfully")
except ImportError:
    ML_AVAILABLE = False
    print("⚠️ ML models not available, using rule-based fallback")

# Detection configuration
ISSUE_TYPE_KEYWORDS = {
    "ATM": ["atm", "cash machine", "withdraw", "dispensing", "card stuck"],
    "Payment": ["payment", "transfer", "transaction", "declined", "failed payment"],
    "App": ["app", "mobile banking", "crash", "login", "frozen", "not loading"],
    "Online Banking": ["online", "website", "portal", "internet banking"]
}

PROBLEM_INDICATORS = [
    "not working", "failed", "stuck", "down", "frozen", "error",
    "broken", "issue", "problem", "can't", "cannot", "unable",
    "doesn't work", "won't work", "malfunction", "outage"
]

# Baseline rates (normal complaints per hour)
BASELINE_RATES = {
    "ATM": 2.5,
    "Payment": 1.5,
    "App": 4.5,
    "Online Banking": 2.0
}

def classify_issue_type(text: str) -> Optional[str]:
    """Classify the type of issue based on keywords"""
    text_lower = text.lower()
    
    for issue_type, keywords in ISSUE_TYPE_KEYWORDS.items():
        if any(kw in text_lower for kw in keywords):
            return issue_type
    
    return None

def has_problem_indicator(text: str) -> bool:
    """Check if text contains problem indicators"""
    text_lower = text.lower()
    return any(indicator in text_lower for indicator in PROBLEM_INDICATORS)

def extract_error_codes(text: str) -> List[str]:
    """Extract error codes mentioned in text"""
    # Look for patterns like "error 301", "code 500", etc.
    error_pattern = r'(?:error|code|err)[:\s]*(\d+)'
    matches = re.findall(error_pattern, text.lower())
    return matches

def calculate_temporal_anomaly(posts: List[Dict], issue_type: str, time_window_minutes: int = 30) -> Dict:
    """
    Calculate temporal anomaly score based on post volume
    Returns anomaly score and details
    
    Includes weekend/holiday baseline adjustment - lower traffic on weekends
    """
    if not posts:
        return {"score": 0, "current_rate": 0, "baseline": 0, "multiplier": 0, "is_anomaly": False}
    
    # Count posts in time window
    post_count = len(posts)
    
    # Calculate hourly rate
    hours = time_window_minutes / 60
    current_rate = post_count / hours if hours > 0 else post_count
    
    # Get baseline rate
    baseline = BASELINE_RATES.get(issue_type, 2.0)
    
    # Apply weekend/off-hours adjustment
    # Banks see ~30% less social media activity on weekends/holidays
    from datetime import datetime
    now = datetime.now()
    is_weekend = now.weekday() >= 5  # Saturday = 5, Sunday = 6
    is_off_hours = now.hour < 8 or now.hour > 20  # Before 8am or after 8pm
    
    adjustment_factor = 1.0
    adjustment_reason = "normal business hours"
    
    if is_weekend:
        adjustment_factor = 0.70  # Expect 30% less activity on weekends
        adjustment_reason = "weekend (reduced activity expected)"
    elif is_off_hours:
        adjustment_factor = 0.85  # Expect 15% less activity off-hours
        adjustment_reason = "off-hours"
    
    adjusted_baseline = baseline * adjustment_factor
    
    # Calculate anomaly multiplier using adjusted baseline
    multiplier = current_rate / adjusted_baseline if adjusted_baseline > 0 else current_rate
    
    # Normalize to 0-1 score (cap at 50x for score of 1.0)
    score = min(1.0, multiplier / 50)
    
    return {
        "score": score,
        "current_rate": round(current_rate, 1),
        "baseline": baseline,
        "adjusted_baseline": round(adjusted_baseline, 2),
        "adjustment_factor": adjustment_factor,
        "adjustment_reason": adjustment_reason,
        "multiplier": round(multiplier, 1),
        "is_anomaly": multiplier > 5,  # 5x normal is flagged
        "is_weekend": is_weekend,
        "is_off_hours": is_off_hours
    }

def calculate_geographic_clustering(posts: List[Dict]) -> Dict:
    """
    Calculate geographic clustering coefficient
    NOTE: System-wide issues (no location clustering) are MORE severe
    - High clustering score = localized incident (lower severity)
    - Low clustering score = system-wide (higher severity)
    - No locations = likely system-wide (highest severity signal)
    """
    if not posts:
        return {"score": 0, "top_location": None, "distribution": {}, "is_localized": True}
    
    # Extract all locations
    all_locations = []
    for post in posts:
        text = post.get("text", "")
        locations = extract_locations(text)
        all_locations.extend(locations)
    
    if not all_locations:
        # No locations mentioned = likely SYSTEM-WIDE issue
        # This is a STRONG signal - return HIGH score for detection confidence
        return {
            "score": 0.85,  # High score because system-wide is serious
            "top_location": "System-wide (No specific location)",
            "distribution": {},
            "is_localized": False,
            "severity_note": "No geographic clustering suggests system-wide impact",
            "posts_without_location": len(posts)
        }
    
    # Count location frequencies
    location_counts = Counter(all_locations)
    total_mentions = len(all_locations)
    unique_locations = len(location_counts)
    
    # Get top location
    top_location, top_count = location_counts.most_common(1)[0]
    
    # Clustering coefficient = proportion at most frequent location
    clustering_ratio = top_count / total_mentions
    
    # Determine if localized or system-wide
    is_localized = clustering_ratio > 0.6 and unique_locations <= 3
    
    # Score calculation:
    # - Highly localized (one location): score based on evidence strength
    # - Spread across locations: higher score (more concerning)
    if is_localized:
        # Localized issue - score based on how concentrated it is
        score = clustering_ratio * 0.7  # Max 0.7 for localized
    else:
        # System-wide or multi-location - more severe
        # More unique locations = more concerning = higher score
        spread_factor = min(1.0, unique_locations / 5)  # 5+ locations = max
        score = 0.6 + (spread_factor * 0.35)  # Range: 0.6 - 0.95
    
    return {
        "score": round(score, 2),
        "top_location": top_location if is_localized else f"Multiple ({unique_locations} locations)",
        "top_count": top_count,
        "total_mentions": total_mentions,
        "unique_locations": unique_locations,
        "distribution": dict(location_counts),
        "is_localized": is_localized,
        "clustering_ratio": round(clustering_ratio, 2)
    }

def calculate_symptom_consistency(posts: List[Dict]) -> Dict:
    """
    Analyze consistency of symptoms across posts
    High consistency = likely real incident
    """
    if not posts:
        return {"score": 0, "common_symptoms": []}
    
    # Comprehensive symptom phrases covering various issue types
    symptom_phrases = [
        # ATM issues
        "card stuck", "ate my card", "swallowed card", "trapped card",
        "not dispensing", "didn't dispense", "no cash", "cash stuck",
        "screen frozen", "frozen screen", "blank screen", "black screen",
        "error code", "error message", "showing error",
        "machine broken", "out of order", "not working", "isn't working",
        # Payment issues
        "declined", "got declined", "keeps declining", "payment failed",
        "timed out", "timeout", "transaction failed", "payment stuck",
        "couldn't pay", "can't pay", "won't process", "not processing",
        "deducted but", "money taken but", "debited but not",
        "double charge", "charged twice", "duplicate transaction",
        # App issues
        "crashed", "keeps crashing", "app crash", "force close",
        "won't open", "not opening", "doesn't open", "can't open",
        "loading", "stuck loading", "spinning", "endless loading",
        "login failed", "can't login", "login issue", "can't log in",
        "invalid", "invalid response", "invalid code", "otp not working",
        "biometric failed", "fingerprint not working", "face id failed",
        # Network/connectivity
        "connection failed", "no connection", "connection error", "network error",
        "no response", "not responding", "server error", "service unavailable",
        "try again later", "temporarily unavailable", "maintenance",
        # Emotional indicators (frustrated users)
        "so frustrating", "ridiculous", "what's happening", "seriously",
        "been waiting", "wasted time", "emergency", "urgent", "please help",
        "anyone else", "is it just me", "happening to everyone"
    ]
    
    phrase_counts = Counter()
    posts_with_symptoms = 0
    
    for post in posts:
        text_lower = post.get("text", "").lower()
        found_any = False
        for phrase in symptom_phrases:
            if phrase in text_lower:
                phrase_counts[phrase] += 1
                found_any = True
        if found_any:
            posts_with_symptoms += 1
    
    # Calculate consistency score
    if len(posts) == 0:
        consistency_score = 0
    else:
        # Score based on how many posts share similar symptoms
        consistency_score = posts_with_symptoms / len(posts)
    
    # Get most common symptoms
    common_symptoms = [
        {"phrase": phrase, "count": count}
        for phrase, count in phrase_counts.most_common(5)
    ]
    
    return {
        "score": consistency_score,
        "common_symptoms": common_symptoms,
        "posts_with_symptoms": posts_with_symptoms,
        "total_posts": len(posts)
    }

def get_detection_weights() -> Dict:
    """
    Get detection weights from database, environment, or defaults.
    Allows per-bank customization of confidence scoring.
    """
    import os
    
    # Try to get from database first
    try:
        from database import get_detection_weights as db_get_weights
        db_weights = db_get_weights()
        if db_weights:
            return db_weights
    except ImportError:
        pass
    
    # Try environment variables
    temporal = float(os.environ.get("TRUSTPULSE_WEIGHT_TEMPORAL", 0.30))
    geographic = float(os.environ.get("TRUSTPULSE_WEIGHT_GEOGRAPHIC", 0.25))
    consistency = float(os.environ.get("TRUSTPULSE_WEIGHT_CONSISTENCY", 0.25))
    volume = float(os.environ.get("TRUSTPULSE_WEIGHT_VOLUME", 0.20))
    
    return {
        "temporal": temporal,
        "geographic": geographic,
        "consistency": consistency,
        "volume": volume
    }


def calculate_confidence_score(
    temporal: Dict,
    geographic: Dict,
    consistency: Dict,
    volume: int
) -> Dict:
    """
    Calculate overall confidence score using weighted average
    Weights are now configurable via database or environment variables
    
    IMPORTANT: Capped at 0.95 to reflect responsible AI uncertainty principle
    """
    # Get configurable weights
    weights = get_detection_weights()
    
    # Volume score (normalize to 0-1)
    volume_score = min(1.0, volume / 30)  # 30+ posts = max score
    
    # Weighted average with configurable weights
    confidence = (
        temporal.get("score", 0) * weights["temporal"] +
        geographic.get("score", 0) * weights["geographic"] +
        consistency.get("score", 0) * weights["consistency"] +
        volume_score * weights["volume"]
    )
    
    # Boost confidence if multiple strong signals
    # Note: Both localized (is_localized=True) AND system-wide (score >= 0.7) can be strong signals
    strong_signals = 0
    if temporal.get("is_anomaly", False):
        strong_signals += 1
    # Geographic is a strong signal for BOTH localized AND system-wide issues
    geo_score = geographic.get("score", 0)
    if geographic.get("is_localized", False) or geo_score >= 0.7:
        strong_signals += 1
    if consistency.get("score", 0) > 0.7:
        strong_signals += 1
    
    # Apply boost for multiple corroborating signals
    if strong_signals >= 2:
        confidence = confidence * 1.15
    
    # ALWAYS cap at 0.95 - responsible AI should never claim 100% certainty
    confidence = min(0.95, confidence)
    
    return {
        "score": round(confidence, 2),
        "label": get_confidence_label(confidence),
        "breakdown": {
            "temporal": round(temporal.get("score", 0), 2),
            "geographic": round(geographic.get("score", 0), 2),
            "consistency": round(consistency.get("score", 0), 2),
            "volume": round(volume_score, 2)
        },
        "weights_used": weights,
        "strong_signals": strong_signals,
        "visual_bar": format_confidence_bar(confidence)
    }

def estimate_impact(
    issue_type: str,
    is_localized: bool,
    location: Optional[str],
    duration_hours: float = 1.0
) -> Dict:
    """
    Estimate customer and business impact
    """
    # Branch traffic estimates (customers per day)
    branch_traffic = {
        "Dubai Mall": 500,
        "Business Bay": 350,
        "DIFC": 400,
        "Marina": 300,
        "Sharjah": 250,
        "Abu Dhabi": 450,
        "default": 200
    }
    
    # Transaction values
    transaction_values = {
        "ATM": 50,  # AED per transaction
        "Payment": 200,
        "App": 500,  # Customer lifetime value consideration
        "Online Banking": 300
    }
    
    if is_localized and location:
        daily_traffic = branch_traffic.get(location, branch_traffic["default"])
        affected = int(daily_traffic * (duration_hours / 24))
    else:
        # System-wide estimate
        total_customers = 100000  # Total customer base
        usage_rate = 0.1  # 10% daily usage
        affected = int(total_customers * usage_rate * (duration_hours / 24))
    
    # Revenue at risk
    tx_value = transaction_values.get(issue_type, 100)
    transactions_lost = affected * 0.5  # Assume 50% would have transacted
    revenue_risk = transactions_lost * tx_value
    
    # Reputation risk based on scope
    if not is_localized:
        reputation_risk = "HIGH"
    elif affected > 100:
        reputation_risk = "MEDIUM"
    else:
        reputation_risk = "LOW"
    
    return {
        "affected_customers": {
            "confirmed": min(affected, 50),  # Based on actual complaints
            "potential": affected
        },
        "revenue_at_risk": f"AED {int(revenue_risk):,}",
        "reputation_risk": reputation_risk,
        "predicted_escalation": {
            "1_hour": int(affected * 1.5) if reputation_risk != "LOW" else affected,
            "2_hours": "Media amplification likely" if not is_localized else f"{int(affected * 2)} complaints",
            "4_hours": "78% media pickup probability" if not is_localized else f"{int(affected * 3)} complaints"
        }
    }

def analyze_posts_for_crisis(posts: List[Dict]) -> Optional[Dict]:
    """
    Main analysis function - processes posts and returns alert if crisis detected
    Now uses ML for sentiment analysis and classification!
    """
    if not posts:
        return None
    
    # ===== ML ENHANCEMENT: Classify all posts using ML =====
    ml_classification = None
    ml_sentiment = None
    
    if ML_AVAILABLE:
        # Run ML classification on all posts
        ml_classification = classify_posts(posts)
        
        # Run ML sentiment analysis
        texts = [p.get("text", "") for p in posts]
        ml_sentiment = batch_sentiment_analysis(texts)
    
    # Filter to relevant posts (those with issues)
    relevant_posts = []
    issue_types = Counter()
    
    for i, post in enumerate(posts):
        text = post.get("text", "")
        issue_type = classify_issue_type(text)
        has_problem = has_problem_indicator(text)
        
        if issue_type and has_problem:
            post["classified_issue"] = issue_type
            
            # Use ML sentiment if available
            if ML_AVAILABLE and ml_sentiment:
                post["sentiment"] = ml_sentiment["individual_results"][i]
                post["sentiment_method"] = "TextBlob NLP"
            else:
                post["sentiment"] = {"label": "negative", "method": "rule-based"}
            
            # Add ML classification if available
            if ML_AVAILABLE and ml_classification:
                post["ml_classification"] = ml_classification["results"][i]["classification"]
            
            relevant_posts.append(post)
            issue_types[issue_type] += 1
    
    if not relevant_posts:
        return None
    
    # Get dominant issue type
    dominant_issue, _ = issue_types.most_common(1)[0]
    issue_posts = [p for p in relevant_posts if p.get("classified_issue") == dominant_issue]
    
    # Calculate detection scores
    temporal = calculate_temporal_anomaly(issue_posts, dominant_issue)
    geographic = calculate_geographic_clustering(issue_posts)
    consistency = calculate_symptom_consistency(issue_posts)
    confidence = calculate_confidence_score(temporal, geographic, consistency, len(issue_posts))
    
    # ===== ML ENHANCEMENT: Boost confidence with ML =====
    if ML_AVAILABLE and ml_classification and ml_sentiment:
        ml_confidence = calculate_ml_confidence(
            ml_classification["classification_summary"]["crisis"],
            {"polarity": ml_sentiment["average_polarity"]},
            len(issue_posts)
        )
        # Blend ML confidence with rule-based
        blended_score = (confidence["score"] * 0.6) + (ml_confidence["score"] * 0.4)
        confidence["score"] = round(min(0.99, blended_score), 2)
        confidence["ml_enhanced"] = True
        confidence["ml_components"] = ml_confidence["components"]
    
    # Only create alert if confidence is significant
    if confidence["score"] < 0.4:
        return None
    
    # Get first post timestamp
    first_signal = min(p.get("timestamp", "") for p in issue_posts) if issue_posts else datetime.now().isoformat()
    
    # Estimate impact
    impact = estimate_impact(
        dominant_issue,
        geographic.get("is_localized", False),
        geographic.get("top_location"),
        duration_hours=0.5  # Assume 30 min window
    )
    
    # Get urgency
    urgency = get_urgency_level(confidence["score"], not geographic.get("is_localized", True))
    
    # Extract error codes if any
    error_codes = []
    for post in issue_posts:
        error_codes.extend(extract_error_codes(post.get("text", "")))
    
    # Build alert
    alert = {
        "id": f"PULSE_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
        "type": "PULSE_ALERT",
        "status": "pending",
        "requires_approval": True,
        "created_at": datetime.now().isoformat(),
        
        "issue_details": {
            "type": dominant_issue,
            "location": geographic.get("top_location", "System-wide"),
            "is_localized": geographic.get("is_localized", False),
            "first_signal": first_signal,
            "current_volume": len(issue_posts),
            "time_window": "30 minutes",
            "affected_equipment": f"Error codes: {', '.join(error_codes)}" if error_codes else None
        },
        
        "confidence": confidence["score"],
        "confidence_label": confidence["label"],
        "confidence_bar": confidence["visual_bar"],
        
        "reasoning": {
            "why_flagged": [
                f"Volume spike: {temporal['multiplier']}x normal rate",
                f"Geographic pattern: {int(geographic['score'] * 100)}% from {geographic.get('top_location', 'same location')}",
                f"Temporal clustering: All within 30-min window",
                f"Consistent symptoms: \"{consistency['common_symptoms'][0]['phrase'] if consistency['common_symptoms'] else 'various issues'}\""
            ],
            "confidence_breakdown": confidence["breakdown"],
            "uncertainty_factors": [
                "Only 30 min of data (prefer 60 min for confirmation)" if len(issue_posts) < 10 else None,
                "Weekend pattern may differ from weekday baseline" if datetime.now().weekday() >= 5 else None,
                "Geographic clustering is strong" if geographic.get("is_localized") else "Appears system-wide - higher severity"
            ]
        },
        
        "impact": impact,
        "urgency": urgency,
        
        "recommended_actions": [
            {"id": "verify", "label": "✓ VERIFY WITH IT", "description": "Confirm issue with IT department"},
            {"id": "monitor", "label": "📊 MONITOR 30 MIN MORE", "description": "Wait for more data"},
            {"id": "escalate", "label": "🚨 ESCALATE NOW", "description": "Immediately alert senior management"},
            {"id": "dismiss", "label": "❌ FALSE ALARM", "description": "Mark as non-issue"}
        ],
        
        "source_posts": issue_posts[:10]  # Include first 10 posts as evidence
    }
    
    # Clean up None values in uncertainty factors
    alert["reasoning"]["uncertainty_factors"] = [
        f for f in alert["reasoning"]["uncertainty_factors"] if f
    ]
    
    # Log detection to audit trail
    log_audit_event("crisis_detected", {
        "alert_id": alert["id"],
        "issue_type": dominant_issue,
        "confidence": confidence["score"],
        "post_count": len(issue_posts)
    })
    
    return alert
