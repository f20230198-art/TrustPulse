"""
TrustPulse - Scam Detection Engine (The Shield)
Feature 2A: Detects when scammers impersonate Mashreq Bank
"""

import re
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
from collections import Counter
from utils import (
    extract_urls, is_official_domain, format_confidence_bar,
    get_urgency_level, get_confidence_label, log_audit_event,
    OFFICIAL_DOMAINS, OFFICIAL_EMAILS, OFFICIAL_PHONES
)

# Red flag indicators
CRITICAL_FLAGS = [
    "otp", "pin", "cvv", "verify your account", "update your details",
    "confirm your identity", "within 24 hours", "account will be suspended",
    "click here to verify", "full card details", "enter your password",
    "security update required"
]

MEDIUM_FLAGS = [
    "dear customer", "grammer error", "spelling mistake",
    "congratulations you won", "prize", "lottery", "inheritance",
    "urgent action required", "last warning", "final notice"
]

LOW_FLAGS = [
    "dear valued customer", "generic greeting", "unexpected contact"
]

URGENCY_LANGUAGE = [
    "urgent", "immediately", "within 24 hours", "expiring soon",
    "act now", "limited time", "don't delay", "last chance",
    "final warning", "account will be blocked"
]

# Scam type classifications
SCAM_TYPES = {
    "PHISHING": {
        "indicators": ["email", "website", "link", "url", "click"],
        "risk": "HIGH",
        "description": "Fake emails/websites requesting information"
    },
    "VISHING": {
        "indicators": ["called", "phone", "caller", "rang", "voice"],
        "risk": "MEDIUM",
        "description": "Phone calls from fake bank representatives"
    },
    "SMISHING": {
        "indicators": ["sms", "text message", "whatsapp", "message"],
        "risk": "HIGH",
        "description": "SMS messages with malicious links"
    },
    "IMPERSONATION": {
        "indicators": ["fake account", "impersonating", "pretending", "dm", "direct message"],
        "risk": "MEDIUM",
        "description": "Fake social media accounts"
    }
}

def count_flag_matches(text: str, flags: List[str]) -> int:
    """Count how many flags are present in text"""
    text_lower = text.lower()
    return sum(1 for flag in flags if flag in text_lower)

def detect_urgency_language(text: str) -> Dict:
    """Detect urgency language patterns"""
    text_lower = text.lower()
    matches = [lang for lang in URGENCY_LANGUAGE if lang in text_lower]
    
    return {
        "detected": len(matches) > 0,
        "count": len(matches),
        "examples": matches[:3]
    }

def check_grammar_errors(text: str) -> int:
    """Simple grammar/spelling check heuristic"""
    errors = 0
    
    # Common scam spelling mistakes
    misspellings = [
        "verifiy", "accout", "urgant", "immediatly", "suspened",
        "recieve", "securty", "protact", "mashreqe", "mashreeq"
    ]
    
    text_lower = text.lower()
    for word in misspellings:
        if word in text_lower:
            errors += 1
    
    return errors

def classify_scam_type(text: str) -> Dict:
    """Classify the type of scam based on indicators"""
    text_lower = text.lower()
    
    scores = {}
    for scam_type, info in SCAM_TYPES.items():
        score = sum(1 for ind in info["indicators"] if ind in text_lower)
        scores[scam_type] = score
    
    if max(scores.values()) == 0:
        return {
            "type": "UNKNOWN",
            "risk": "MEDIUM",
            "description": "Unclassified suspicious activity"
        }
    
    best_match = max(scores, key=scores.get)
    return {
        "type": best_match,
        "risk": SCAM_TYPES[best_match]["risk"],
        "description": SCAM_TYPES[best_match]["description"],
        "confidence": min(1.0, scores[best_match] / 3)
    }

def calculate_domain_similarity(url: str, official_domain: str) -> float:
    """Calculate similarity between a URL and official domain using multiple techniques"""
    url_lower = url.lower()
    
    # Extract domain from URL
    domain = url_lower.replace("https://", "").replace("http://", "").replace("www.", "")
    domain = domain.split("/")[0].split("?")[0]
    
    # Levenshtein distance calculation
    def levenshtein(s1: str, s2: str) -> int:
        if len(s1) < len(s2):
            return levenshtein(s2, s1)
        if len(s2) == 0:
            return len(s1)
        prev_row = range(len(s2) + 1)
        for i, c1 in enumerate(s1):
            curr_row = [i + 1]
            for j, c2 in enumerate(s2):
                insertions = prev_row[j + 1] + 1
                deletions = curr_row[j] + 1
                substitutions = prev_row[j] + (c1 != c2)
                curr_row.append(min(insertions, deletions, substitutions))
            prev_row = curr_row
        return prev_row[-1]
    
    # Calculate similarity score (0-1)
    distance = levenshtein(domain, official_domain)
    max_len = max(len(domain), len(official_domain))
    similarity = 1 - (distance / max_len) if max_len > 0 else 0
    
    return similarity


def detect_typosquatting(url: str) -> Dict:
    """Detect typosquatting attempts using multiple heuristics"""
    url_lower = url.lower()
    domain = url_lower.replace("https://", "").replace("http://", "").replace("www.", "")
    domain = domain.split("/")[0].split("?")[0]
    
    # Common typosquatting patterns
    typosquat_patterns = [
        ("mashreq", ["mashreqe", "mashreeq", "mashraq", "mashrek", "mashreqq", "mashreg", 
                     "mashreqbank-", "mashreq-bank", "mashreqb", "mashreqsecurity",
                     "mashreq-verify", "mashreq-secure", "mashreq-login", "mashreq-update"]),
    ]
    
    # Suspicious TLDs often used in phishing
    suspicious_tlds = [".xyz", ".top", ".work", ".click", ".link", ".info", ".online", 
                       ".site", ".club", ".icu", ".buzz", ".tk", ".ml", ".ga", ".cf"]
    
    # Check for official domains first
    if any(official in domain for official in ["mashreqbank.com", "mashreq.ae", "mashreq.com"]):
        return {"is_typosquat": False, "risk_score": 0, "reasons": []}
    
    reasons = []
    risk_score = 0
    
    # Check typosquatting patterns
    for brand, variants in typosquat_patterns:
        for variant in variants:
            if variant in domain:
                reasons.append(f"Contains typosquat variant '{variant}'")
                risk_score += 0.4
                break
        
        # Check for brand name with suspicious additions
        if brand in domain:
            # Not official domain but contains brand name
            reasons.append(f"Contains '{brand}' but not official domain")
            risk_score += 0.5
            
            # Check for suspicious prefixes/suffixes
            suspicious_additions = ["verify", "secure", "login", "update", "confirm", 
                                   "account", "security", "auth", "validation", "support"]
            for addition in suspicious_additions:
                if addition in domain:
                    reasons.append(f"Contains suspicious keyword '{addition}'")
                    risk_score += 0.2
                    break
    
    # Check for suspicious TLDs
    for tld in suspicious_tlds:
        if domain.endswith(tld):
            reasons.append(f"Uses suspicious TLD '{tld}'")
            risk_score += 0.3
            break
    
    # Check for excessive hyphens (common in phishing)
    if domain.count("-") >= 2:
        reasons.append("Multiple hyphens in domain (common phishing pattern)")
        risk_score += 0.2
    
    # Check for numeric substitutions (e.g., mashreq1, 0 for o)
    if re.search(r'[a-z]+\d+[a-z]*\.(com|ae|org)', domain):
        reasons.append("Contains numeric substitution in domain")
        risk_score += 0.2
    
    # Calculate similarity to official domains
    for official in ["mashreqbank.com", "mashreq.ae"]:
        similarity = calculate_domain_similarity(domain, official)
        if 0.4 < similarity < 0.95:  # Similar but not exact
            reasons.append(f"Domain similar to '{official}' (similarity: {int(similarity*100)}%)")
            risk_score += 0.3
            break
    
    return {
        "is_typosquat": risk_score >= 0.4,
        "risk_score": min(1.0, risk_score),
        "reasons": reasons[:5]  # Limit to top 5 reasons
    }


def verify_urls_and_domains(posts: List[Dict]) -> Dict:
    """Check all URLs mentioned against official domains with advanced detection"""
    suspicious_urls = []
    official_urls = []
    total_risk_score = 0
    
    for post in posts:
        text = post.get("text", "")
        mentioned_url = post.get("mentioned_url", "")
        
        # Extract URLs from text
        urls = extract_urls(text)
        if mentioned_url:
            urls.append(mentioned_url)
        
        for url in urls:
            if is_official_domain(url):
                official_urls.append(url)
            else:
                # Advanced typosquatting detection
                typo_result = detect_typosquatting(url)
                
                if typo_result["is_typosquat"]:
                    suspicious_urls.append({
                        "url": url,
                        "risk_score": typo_result["risk_score"],
                        "reasons": typo_result["reasons"]
                    })
                    total_risk_score += typo_result["risk_score"]
                elif url.strip():  # Non-empty URL that's not official
                    # Check if it could still be problematic
                    url_lower = url.lower()
                    if any(word in url_lower for word in ["bank", "verify", "secure", "login", "account"]):
                        suspicious_urls.append({
                            "url": url,
                            "risk_score": 0.3,
                            "reasons": ["Contains financial/security keywords but unknown domain"]
                        })
                        total_risk_score += 0.3
    
    # Calculate verification score based on findings
    if suspicious_urls:
        # Higher score = more confident this is a scam
        avg_risk = total_risk_score / len(suspicious_urls) if suspicious_urls else 0
        verification_score = min(1.0, avg_risk + (len(suspicious_urls) * 0.1))
    else:
        verification_score = 0.0
    
    return {
        "suspicious_count": len(suspicious_urls),
        "suspicious_urls": suspicious_urls,
        "official_found": len(official_urls),
        "verification_score": round(verification_score, 2),
        "analysis_method": "Typosquatting + Levenshtein + TLD Analysis"
    }

def calculate_spread_rate(posts: List[Dict]) -> Dict:
    """
    Track scam spread velocity with proper statistical analysis
    Uses multiple data points when available for reliable predictions
    """
    total_posts = len(posts)
    
    if total_posts < 2:
        return {
            "r0": 1.0,
            "status": "EMERGING",
            "predicted_48h": total_posts * 2,
            "is_viral": False,
            "confidence": "low",
            "data_points": total_posts,
            "analysis_note": "Insufficient data for trend analysis"
        }
    
    # Parse timestamps and group by time periods
    from datetime import datetime, timedelta
    
    posts_with_time = []
    for post in posts:
        timestamp = post.get("timestamp", "")
        if timestamp:
            try:
                # Handle multiple timestamp formats
                for fmt in ["%Y-%m-%dT%H:%M:%S", "%Y-%m-%d %H:%M:%S", "%Y-%m-%d"]:
                    try:
                        dt = datetime.strptime(timestamp[:19], fmt)
                        posts_with_time.append(dt)
                        break
                    except ValueError:
                        continue
            except Exception:
                pass
    
    # If no valid timestamps, use post count for estimation
    if len(posts_with_time) < 2:
        # Estimate based on total volume
        estimated_r0 = 1.0 + (min(total_posts, 20) * 0.1)
        return {
            "r0": round(min(10.0, estimated_r0), 1),
            "status": "EMERGING" if estimated_r0 < 1.5 else "SPREADING",
            "predicted_48h": int(total_posts * estimated_r0 * 2),
            "is_viral": False,
            "confidence": "low",
            "data_points": total_posts,
            "analysis_note": "No timestamp data - using volume estimation"
        }
    
    # Sort timestamps
    posts_with_time.sort()
    
    # Group by hour for more granular analysis
    from collections import defaultdict
    posts_by_hour = defaultdict(int)
    for dt in posts_with_time:
        hour_key = dt.strftime("%Y-%m-%d %H:00")
        posts_by_hour[hour_key] += 1
    
    hours = sorted(posts_by_hour.keys())
    
    # Calculate growth rate using multiple methods
    growth_rates = []
    
    # Method 1: Hourly growth rates (if enough data points)
    if len(hours) >= 3:
        for i in range(1, len(hours)):
            prev = posts_by_hour[hours[i-1]]
            curr = posts_by_hour[hours[i]]
            if prev > 0:
                growth_rates.append(curr / prev)
    
    # Method 2: First half vs second half comparison
    mid = len(posts_with_time) // 2
    first_half = mid
    second_half = len(posts_with_time) - mid
    if first_half > 0:
        half_ratio = second_half / first_half
        growth_rates.append(half_ratio)
    
    # Calculate R0 from growth rates
    if growth_rates:
        # Use median to be robust to outliers
        sorted_rates = sorted(growth_rates)
        mid_idx = len(sorted_rates) // 2
        if len(sorted_rates) % 2 == 0 and len(sorted_rates) >= 2:
            r0 = (sorted_rates[mid_idx - 1] + sorted_rates[mid_idx]) / 2
        else:
            r0 = sorted_rates[mid_idx]
        
        # Apply sanity bounds
        r0 = max(0.5, min(15.0, r0))
        
        # Calculate confidence based on data points
        confidence = "high" if len(hours) >= 6 else "medium" if len(hours) >= 3 else "low"
    else:
        r0 = 1.5  # Default moderate growth assumption
        confidence = "low"
    
    # Calculate time span
    time_span = posts_with_time[-1] - posts_with_time[0]
    hours_span = max(1, time_span.total_seconds() / 3600)
    
    # Predict 48h spread (more conservative calculation)
    if r0 > 1:
        # Compound growth with decay factor (scams don't grow forever)
        decay_factor = 0.9 ** (48 / hours_span) if hours_span > 0 else 0.5
        predicted_48h = int(total_posts * (r0 ** 2) * decay_factor)
    else:
        predicted_48h = int(total_posts * 1.5)  # Minimal growth
    
    # Determine status with more nuanced thresholds
    if r0 > 8.0:
        status = "VIRAL"
    elif r0 > 4.0:
        status = "RAPID_SPREAD"
    elif r0 > 2.0:
        status = "SPREADING"
    elif r0 > 1.2:
        status = "GROWING"
    else:
        status = "EMERGING"
    
    return {
        "r0": round(r0, 2),
        "status": status,
        "current_count": total_posts,
        "predicted_48h": min(predicted_48h, 10000),  # Cap at reasonable number
        "is_viral": r0 > 8.0,
        "confidence": confidence,
        "data_points": len(hours),
        "time_span_hours": round(hours_span, 1),
        "growth_samples": len(growth_rates),
        "analysis_method": "Multi-period statistical analysis"
    }

def calculate_scam_confidence(
    critical_flags: int,
    domain_verification: Dict,
    spread: Dict,
    urgency: Dict
) -> Dict:
    """
    Calculate overall scam confidence score
    Weights: red_flags (0.4), domain_verification (0.3), spread (0.2), historical (0.1)
    """
    # Calculate component scores
    flag_score = min(1.0, critical_flags / 3)  # 3+ critical flags = max
    domain_score = domain_verification.get("verification_score", 0)
    spread_score = min(1.0, spread.get("r0", 1.0) / 5)  # R0 of 5+ = max
    urgency_score = min(1.0, urgency.get("count", 0) / 2)  # 2+ urgency phrases = max
    
    # Weighted average
    confidence = (
        flag_score * 0.40 +
        domain_score * 0.30 +
        spread_score * 0.15 +
        urgency_score * 0.15
    )
    
    # Boost if critical flags present (definitive indicators)
    if critical_flags >= 2:
        confidence = min(1.0, confidence * 1.2)
    
    # Boost if suspicious URL found (very strong signal)
    if domain_verification.get("suspicious_count", 0) > 0:
        confidence = min(1.0, confidence + 0.2)
    
    return {
        "score": round(confidence, 2),
        "label": get_confidence_label(confidence),
        "breakdown": {
            "red_flags": round(flag_score, 2),
            "domain_verification": round(domain_score, 2),
            "spread_velocity": round(spread_score, 2),
            "urgency_language": round(urgency_score, 2)
        },
        "visual_bar": format_confidence_bar(confidence)
    }

def estimate_scam_damage(victims: int, spread: Dict, scam_type: str) -> Dict:
    """Estimate potential damage from scam"""
    # Average loss per victim (AED)
    avg_loss = {
        "PHISHING": 5000,
        "VISHING": 3000,
        "SMISHING": 4000,
        "IMPERSONATION": 2000,
        "UNKNOWN": 3000
    }.get(scam_type, 3000)
    
    current_loss = victims * avg_loss
    predicted_loss = spread.get("predicted_48h", victims * 2) * avg_loss
    
    # Media attention probability based on victim count
    if victims > 20:
        media_prob = 60
    elif victims > 10:
        media_prob = 35
    elif victims > 5:
        media_prob = 20
    else:
        media_prob = 10
    
    return {
        "current_victims": victims,
        "predicted_victims_48h": spread.get("predicted_48h", victims * 2),
        "financial_loss_estimate": f"AED {current_loss:,} - {current_loss * 2:,}",
        "predicted_loss_48h": f"AED {predicted_loss:,}",
        "media_attention_probability": f"{media_prob}%",
        "reputation_impact": "HIGH" if media_prob > 30 else "MEDIUM" if media_prob > 15 else "LOW"
    }

def analyze_posts_for_scam(posts: List[Dict]) -> Optional[Dict]:
    """
    Main scam analysis function - processes posts and returns alert if scam detected
    """
    if not posts:
        return None
    
    # Aggregate analysis across all posts
    total_critical_flags = 0
    total_medium_flags = 0
    urgency_detected = {"detected": False, "count": 0, "examples": []}
    all_scam_types = Counter()
    
    for post in posts:
        text = post.get("text", "")
        
        # Count flags
        total_critical_flags += count_flag_matches(text, CRITICAL_FLAGS)
        total_medium_flags += count_flag_matches(text, MEDIUM_FLAGS)
        
        # Detect urgency
        urg = detect_urgency_language(text)
        if urg["detected"]:
            urgency_detected["detected"] = True
            urgency_detected["count"] += urg["count"]
            urgency_detected["examples"].extend(urg["examples"])
        
        # Classify type
        scam_class = classify_scam_type(text)
        all_scam_types[scam_class["type"]] += 1
    
    # Domain verification
    domain_check = verify_urls_and_domains(posts)
    
    # Spread tracking
    spread = calculate_spread_rate(posts)
    
    # Calculate confidence
    confidence = calculate_scam_confidence(
        total_critical_flags,
        domain_check,
        spread,
        urgency_detected
    )
    
    # Only alert if confidence is significant
    if confidence["score"] < 0.5:
        return None
    
    # Determine dominant scam type
    if all_scam_types:
        dominant_type, _ = all_scam_types.most_common(1)[0]
        scam_type_info = SCAM_TYPES.get(dominant_type, {
            "type": dominant_type,
            "risk": "MEDIUM",
            "description": "Suspicious activity"
        })
    else:
        dominant_type = "UNKNOWN"
        scam_type_info = {"risk": "MEDIUM", "description": "Suspicious activity"}
    
    # Estimate damage
    unique_victims = len(set(p.get("author", f"anon_{i}") for i, p in enumerate(posts)))
    damage = estimate_scam_damage(unique_victims, spread, dominant_type)
    
    # Build reasoning
    reasoning_points = []
    if domain_check["suspicious_urls"]:
        reasoning_points.append(f"Domain is NOT Mashreq's (official: {', '.join(OFFICIAL_DOMAINS)})")
    if total_critical_flags > 0:
        reasoning_points.append(f"Requests sensitive info (OTP/CVV/PIN) - Mashreq never asks for this")
    if urgency_detected["detected"]:
        reasoning_points.append(f"Urgency language detected: \"{urgency_detected['examples'][0] if urgency_detected['examples'] else 'urgent'}\"")
    reasoning_points.append(f"{len(posts)} customers reporting identical pattern")
    
    # Build alert
    alert = {
        "id": f"SCAM_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
        "type": "SCAM_ALERT",
        "status": "pending",
        "requires_approval": True,
        "created_at": datetime.now().isoformat(),
        
        "scam_details": {
            "type": dominant_type,
            "type_description": scam_type_info.get("description", ""),
            "threat_level": scam_type_info.get("risk", "MEDIUM"),
            "first_detected": min(p.get("timestamp", "") for p in posts) if posts else datetime.now().isoformat(),
            "current_mentions": len(posts),
            "spread_rate": f"{spread['r0']}x growth in 24 hours",
            "spread_status": spread["status"],
            "suspicious_urls": [u["url"] for u in domain_check.get("suspicious_urls", [])],
            "asks_for": ["Card number", "CVV", "OTP"] if total_critical_flags > 0 else ["Personal information"]
        },
        
        "confidence": confidence["score"],
        "confidence_label": confidence["label"],
        "confidence_bar": confidence["visual_bar"],
        
        "reasoning": {
            "why_classified": reasoning_points,
            "confidence_breakdown": confidence["breakdown"],
            "uncertainty_factors": [
                f"Only {len(posts)} reports (could be more victims not posting)" if len(posts) < 15 else None,
                "Suspicious website may still be live" if domain_check["suspicious_urls"] else None,
                "Domain verification is definitive" if domain_check["suspicious_urls"] else None
            ],
            "evidence_strength": {
                "critical_flags": total_critical_flags,
                "medium_flags": total_medium_flags,
                "suspicious_domains": domain_check["suspicious_count"]
            }
        },
        
        "damage_assessment": damage,
        
        "recommended_actions": [
            {"id": "generate_response", "label": "🚨 GENERATE PROTECTIVE RESPONSE", "primary": True},
            {"id": "view_evidence", "label": "View Evidence Posts"},
            {"id": "report_authority", "label": "Report to Authorities"},
            {"id": "dismiss", "label": "❌ FALSE ALARM"}
        ],
        
        "source_posts": posts[:15]  # Include first 15 posts as evidence
    }
    
    # Clean up None values
    alert["reasoning"]["uncertainty_factors"] = [
        f for f in alert["reasoning"]["uncertainty_factors"] if f
    ]
    
    # Log to audit trail
    log_audit_event("scam_detected", {
        "alert_id": alert["id"],
        "scam_type": dominant_type,
        "confidence": confidence["score"],
        "victim_count": unique_victims
    })
    
    return alert
