"""
TrustPulse - Main Flask Application
AI Social Signal Intelligence System for Banks

NOW WITH GEMINI AI! 🤖
WITH PERSISTENCE AND AUTHENTICATION!
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime
from functools import wraps
import json
import os
import random

# Import TrustPulse modules
from detection import analyze_posts_for_crisis
from scam_detection import analyze_posts_for_scam
from response_generator import generate_response_package, approve_response, update_response_with_edit
from utils import get_audit_log, log_audit_event, clear_audit_log, get_current_timestamp

# Import persistence layer
try:
    import persistence as db
    PERSISTENCE_ENABLED = True
    print("✅ Persistence layer loaded")
except ImportError:
    db = None
    PERSISTENCE_ENABLED = False
    print("⚠️ Persistence layer not available - using in-memory only")

# Import OpenAI integration (replaces Gemini)
try:
    from openai_integration import set_api_key, OPENAI_AVAILABLE, generate_ai_response, generate_ai_solution
    # Initialize with API key from environment variable
    import os
    api_key = os.environ.get("OPENAI_API_KEY")
    if api_key:
        set_api_key(api_key)
    AI_AVAILABLE = OPENAI_AVAILABLE
    print("✅ OpenAI integration loaded")
except ImportError as e:
    set_api_key = None
    AI_AVAILABLE = False
    generate_ai_response = None
    generate_ai_solution = None
    print(f"⚠️ OpenAI integration not available: {e}")

app = Flask(__name__)
CORS(app)

# Authentication configuration
AUTH_ENABLED = os.environ.get("TRUSTPULSE_AUTH_ENABLED", "false").lower() == "true"

def require_auth(f):
    """Optional authentication decorator - enabled via TRUSTPULSE_AUTH_ENABLED env var"""
    @wraps(f)
    def decorated(*args, **kwargs):
        if not AUTH_ENABLED:
            return f(*args, **kwargs)
        
        # Check for API token in header
        token = request.headers.get("X-API-Token") or request.headers.get("Authorization", "").replace("Bearer ", "")
        
        if not token:
            return jsonify({"error": "API token required", "hint": "Add X-API-Token header"}), 401
        
        # Validate token
        if PERSISTENCE_ENABLED and db:
            token_data = db.validate_api_token(token)
            if not token_data:
                log_audit_event("AUTH_FAILED", {"token": token[:8] + "...", "endpoint": request.endpoint})
                return jsonify({"error": "Invalid or expired token"}), 403
            # Add user info to request context
            request.user = token_data
        else:
            # Fallback: accept demo token
            if token != "trustpulse-demo-2024":
                return jsonify({"error": "Invalid token"}), 403
            request.user = {"name": "Demo User", "role": "admin"}
        
        return f(*args, **kwargs)
    return decorated

# In-memory storage (with optional persistence)
current_alerts = {}
current_responses = {}

# Load from persistence on startup
if PERSISTENCE_ENABLED and db:
    current_alerts = db.load_alerts() or {}
    current_responses = db.load_responses() or {}
    print(f"📂 Loaded {len(current_alerts)} alerts and {len(current_responses)} responses from storage")

dashboard_stats = {
    "brand_health_score": 68,
    "brand_health_change": -8,
    "issues_detected_24h": 5,
    "resolved": 3,
    "monitoring": 2,
    "false_alarms": 0,
    "avg_response_time": 23,
    "industry_avg": 270,  # 4.5 hours in minutes
    "crisis_prevention_rate": 100,
    "sentiment": {
        "positive": 68,
        "neutral": 23,
        "negative": 9,
        "positive_change": -5,
        "neutral_change": 2,
        "negative_change": 3
    }
}

# Load synthetic data
DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'data')

# Cache for large dataset
_large_dataset_cache = None

def load_synthetic_data(filename):
    """Load synthetic posts from JSON file"""
    filepath = os.path.join(DATA_DIR, filename)
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        print(f"Warning: Could not load {filepath}")
        return []

def load_large_dataset():
    """Load the large 1000-post dataset (cached)"""
    global _large_dataset_cache
    if _large_dataset_cache is None:
        _large_dataset_cache = load_synthetic_data("synthetic_posts_large.json")
        print(f"📊 Loaded {len(_large_dataset_cache)} posts from large dataset")
    return _large_dataset_cache

def sample_posts(posts, count=400, platform=None, category=None):
    """Sample random posts with optional filtering"""
    filtered = posts
    
    # Filter by platform if specified
    if platform and platform != 'all':
        filtered = [p for p in filtered if p.get('platform', '').lower() == platform.lower()]
    
    # Filter by category if specified
    if category:
        filtered = [p for p in filtered if p.get('category', '') == category]
    
    # Sample randomly
    sample_size = min(count, len(filtered))
    return random.sample(filtered, sample_size) if filtered else []

def get_platform_stats(posts):
    """Get statistics by platform"""
    stats = {}
    for post in posts:
        platform = post.get('platform', 'unknown')
        if platform not in stats:
            stats[platform] = {'total': 0, 'negative': 0, 'positive': 0, 'neutral': 0}
        stats[platform]['total'] += 1
        
        # Handle sentiment as either string or dict (from ML analysis)
        sentiment = post.get('sentiment', 'neutral')
        if isinstance(sentiment, dict):
            # ML sentiment is a dict like {'label': 'negative', ...}
            sentiment = sentiment.get('label', 'neutral')
        
        # Ensure sentiment is a valid key
        if isinstance(sentiment, str) and sentiment in stats[platform]:
            stats[platform][sentiment] += 1
    return stats

# API Routes

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "service": "TrustPulse API",
        "timestamp": get_current_timestamp()
    })

@app.route('/api/dashboard', methods=['GET'])
def get_dashboard():
    """Get executive dashboard data"""
    active_alerts = [a for a in current_alerts.values() if a.get("status") == "pending"]
    
    return jsonify({
        "last_updated": get_current_timestamp(),
        "pulse_status": "CAUTION" if active_alerts else "HEALTHY",
        "brand_health": {
            "score": dashboard_stats["brand_health_score"],
            "change": dashboard_stats["brand_health_change"]
        },
        "active_alerts": len(active_alerts),
        "alerts_summary": [
            {
                "id": a["id"],
                "type": a["type"],
                "status": a["status"],
                "confidence": a["confidence"],
                "issue_type": a.get("issue_details", {}).get("type") or a.get("scam_details", {}).get("type"),
                "impact": a.get("impact", {}).get("affected_customers", {}).get("potential") or a.get("damage_assessment", {}).get("current_victims")
            }
            for a in active_alerts[:5]
        ],
        "sentiment": dashboard_stats["sentiment"],
        "performance": {
            "issues_detected": dashboard_stats["issues_detected_24h"],
            "resolved": dashboard_stats["resolved"],
            "monitoring": dashboard_stats["monitoring"],
            "false_alarms": dashboard_stats["false_alarms"],
            "avg_response_time": dashboard_stats["avg_response_time"],
            "industry_avg": dashboard_stats["industry_avg"],
            "speed_multiplier": round(dashboard_stats["industry_avg"] / max(1, dashboard_stats["avg_response_time"]), 1),
            "crisis_prevention_rate": dashboard_stats["crisis_prevention_rate"]
        }
    })

@app.route('/api/alerts', methods=['GET'])
def get_alerts():
    """Get all current alerts"""
    alert_type = request.args.get('type', None)  # 'pulse' or 'scam'
    status = request.args.get('status', None)  # 'pending', 'verified', 'dismissed'
    
    alerts = list(current_alerts.values())
    
    if alert_type:
        if alert_type == 'pulse':
            alerts = [a for a in alerts if a["type"] == "PULSE_ALERT"]
        elif alert_type == 'scam':
            alerts = [a for a in alerts if a["type"] == "SCAM_ALERT"]
    
    if status:
        alerts = [a for a in alerts if a.get("status") == status]
    
    return jsonify({
        "count": len(alerts),
        "alerts": alerts
    })

@app.route('/api/alerts/<alert_id>', methods=['GET'])
def get_alert_detail(alert_id):
    """Get specific alert details"""
    alert = current_alerts.get(alert_id)
    
    if not alert:
        return jsonify({"error": "Alert not found"}), 404
    
    return jsonify(alert)

@app.route('/api/alerts/<alert_id>/action', methods=['POST'])
def take_alert_action(alert_id):
    """Human action on alert"""
    alert = current_alerts.get(alert_id)
    
    if not alert:
        return jsonify({"error": "Alert not found"}), 404
    
    data = request.json or {}
    action = data.get("action")
    user = data.get("user", "Anonymous")
    reason = data.get("reason", "")
    
    valid_actions = ["verify", "monitor", "escalate", "dismiss", "generate_response"]
    
    if action not in valid_actions:
        return jsonify({"error": f"Invalid action. Must be one of: {valid_actions}"}), 400
    
    # Prepare action-specific feedback
    action_feedback = {}
    
    # Update alert status based on action
    if action == "verify":
        alert["status"] = "verified"
        action_feedback = {
            "message": "✅ Alert verified with IT Department",
            "details": {
                "notification_sent": True,
                "recipients": ["IT Operations Team", "Branch Manager", "Service Desk"],
                "ticket_id": f"IT-{datetime.now().strftime('%Y%m%d%H%M%S')}",
                "priority": "HIGH" if alert.get("confidence", 0) > 0.7 else "MEDIUM",
                "escalation_path": "IT Ops → Network Team → Infrastructure Lead",
                "estimated_response": "15 minutes"
            },
            "next_steps": [
                "IT team notified and investigating",
                "You will receive status updates automatically",
                "Escalate if no response in 30 minutes"
            ]
        }
        
    elif action == "dismiss":
        alert["status"] = "dismissed"
        action_feedback = {
            "message": "❌ Alert marked as false alarm",
            "details": {
                "dismissed_by": user,
                "classification": "FALSE_POSITIVE",
                "logged_for_ml": True,
                "feedback_recorded": True
            },
            "note": "This feedback helps improve future detection accuracy"
        }
        
    elif action == "escalate":
        alert["status"] = "escalated"
        action_feedback = {
            "message": "🚨 ESCALATED to Senior Management",
            "details": {
                "escalation_level": "CRITICAL",
                "notified_parties": [
                    "Chief Operations Officer",
                    "Head of Customer Experience", 
                    "PR & Communications Team",
                    "Legal Compliance"
                ],
                "war_room_activated": True if alert.get("confidence", 0) > 0.8 else False,
                "media_monitoring": "ACTIVE",
                "customer_comms_drafted": True
            },
            "timeline": {
                "immediate": "Executive team alerted",
                "5_min": "Crisis response team assembling",
                "15_min": "Customer communication ready for approval",
                "30_min": "Full situation report available"
            }
        }
        
    elif action == "monitor":
        # MONITOR 30 MIN: Add 100 more samples and recalculate
        alert["status"] = "monitoring"
        
        # Load additional samples
        all_posts = load_large_dataset()
        if all_posts:
            # Get 100 new random samples (biased toward negative for demo effect)
            new_samples = sample_posts(all_posts, count=100, platform=alert.get("platform_filter", "all"))
            
            # Calculate new metrics
            negative_count = len([p for p in new_samples if p.get("sentiment") == "negative"])
            positive_count = len([p for p in new_samples if p.get("sentiment") == "positive"])
            
            # Update alert with new data
            old_volume = alert.get("issue_details", {}).get("current_volume", 0)
            new_volume = old_volume + len(new_samples)
            
            if "issue_details" not in alert:
                alert["issue_details"] = {}
            alert["issue_details"]["current_volume"] = new_volume
            alert["issue_details"]["samples_added"] = 100
            
            # Recalculate confidence (slightly increase if more negative samples)
            old_confidence = alert.get("confidence", 0.5)
            confidence_delta = (negative_count - positive_count) / 200  # Small adjustment
            new_confidence = min(0.99, max(0.3, old_confidence + confidence_delta))
            alert["confidence"] = round(new_confidence, 2)
            alert["confidence_bar"] = "█" * int(new_confidence * 10) + "░" * (10 - int(new_confidence * 10))
            
            # Update impact
            if "impact" in alert:
                old_affected = alert["impact"].get("affected_customers", {}).get("potential", 100)
                alert["impact"]["affected_customers"]["potential"] = int(old_affected * 1.3)
                alert["impact"]["affected_customers"]["confirmed"] = min(old_affected, 100)
            
            action_feedback = {
                "message": "📊 Monitoring extended - 100 new samples analyzed",
                "details": {
                    "new_samples_added": 100,
                    "negative_samples": negative_count,
                    "positive_samples": positive_count,
                    "neutral_samples": 100 - negative_count - positive_count,
                    "previous_volume": old_volume,
                    "new_volume": new_volume,
                    "confidence_change": f"{'+' if confidence_delta > 0 else ''}{round(confidence_delta * 100, 1)}%",
                    "new_confidence": f"{round(new_confidence * 100, 1)}%"
                },
                "trend_analysis": {
                    "direction": "WORSENING" if confidence_delta > 0.05 else "STABLE" if confidence_delta > -0.05 else "IMPROVING",
                    "recommendation": "ESCALATE NOW" if new_confidence > 0.8 else "Continue monitoring" if new_confidence > 0.5 else "May be resolving"
                },
                "next_check": "30 minutes"
            }
        else:
            action_feedback = {
                "message": "📊 Monitoring extended",
                "details": {"note": "Additional sampling not available"},
                "next_check": "30 minutes"
            }
        
    elif action == "generate_response":
        alert["status"] = "response_pending"
        # Generate response package
        if alert["type"] == "SCAM_ALERT":
            response = generate_response_package(alert)
            current_responses[response["id"]] = response
            alert["response_id"] = response["id"]
            action_feedback = {
                "message": "✍️ AI Response Generated",
                "details": {
                    "response_id": response["id"],
                    "formats_generated": ["Social Media Post", "Customer Email", "Internal Briefing"],
                    "ai_model": "Gemini AI",
                    "requires_approval": True
                }
            }
    
    alert["action_taken"] = {
        "action": action,
        "user": user,
        "reason": reason,
        "timestamp": get_current_timestamp(),
        "feedback": action_feedback
    }
    
    # Add resolution tracking for terminal states
    if action in ["verify", "dismiss", "escalate"]:
        alert_created = alert.get("detected_at", get_current_timestamp())
        try:
            from datetime import datetime
            created_time = datetime.fromisoformat(alert_created.replace('Z', '+00:00'))
            resolution_time = datetime.now()
            time_to_resolution_minutes = (resolution_time - created_time.replace(tzinfo=None)).total_seconds() / 60
        except Exception:
            time_to_resolution_minutes = 0
        
        alert["resolution"] = {
            "status": "RESOLVED" if action in ["verify", "dismiss"] else "ESCALATED",
            "resolved_by": user,
            "resolved_at": get_current_timestamp(),
            "time_to_resolution_minutes": round(time_to_resolution_minutes, 1),
            "outcome": {
                "action_taken": action,
                "customers_notified": action == "verify",
                "customers_protected": action != "dismiss",
                "follow_up_required": action == "escalate"
            }
        }
    
    # Log to audit with enhanced context
    log_audit_event("ALERT_ACTION", {
        "alert_id": alert_id,
        "action": action,
        "user": user,
        "feedback": action_feedback.get("message", ""),
        "resolution_status": alert.get("resolution", {}).get("status", "IN_PROGRESS")
    }, user=user, ip_address=request.remote_addr)
    
    current_alerts[alert_id] = alert
    
    # Persist the updated alert
    if PERSISTENCE_ENABLED and db:
        db.save_alert(alert_id, alert)
    
    return jsonify({
        "success": True,
        "alert": alert,
        "action_feedback": action_feedback,
        "response_id": alert.get("response_id"),
        "resolution": alert.get("resolution")
    })

@app.route('/api/responses/<response_id>', methods=['GET'])
def get_response(response_id):
    """Get generated response package"""
    response = current_responses.get(response_id)
    
    if not response:
        return jsonify({"error": "Response not found"}), 404
    
    return jsonify(response)

@app.route('/api/responses/<response_id>/approve', methods=['POST'])
def approve_response_endpoint(response_id):
    """Approve or take action on generated response"""
    response = current_responses.get(response_id)
    
    if not response:
        return jsonify({"error": "Response not found"}), 404
    
    data = request.json or {}
    decision = data.get("decision", "approve_all")
    user = data.get("user", "Anonymous")
    reason = data.get("reason", "")
    
    updated_response = approve_response(response, user, decision, reason)
    current_responses[response_id] = updated_response
    
    return jsonify({
        "success": True,
        "response": updated_response
    })

@app.route('/api/responses/<response_id>/edit', methods=['POST'])
def edit_response_endpoint(response_id):
    """Edit generated response content"""
    response = current_responses.get(response_id)
    
    if not response:
        return jsonify({"error": "Response not found"}), 404
    
    data = request.json or {}
    edits = data.get("edits", {})
    
    updated_response = update_response_with_edit(response, edits)
    current_responses[response_id] = updated_response
    
    return jsonify({
        "success": True,
        "response": updated_response
    })

# ==================== AI CHATBOT ENDPOINT ====================

@app.route('/api/ai/solutions', methods=['POST'])
def generate_ai_solutions():
    """
    Generate AI-powered solutions for a crisis alert using Gemini
    This is the backend for the AIChatbot component
    """
    data = request.json or {}
    alert = data.get("alert", {})
    
    if not alert:
        return jsonify({"error": "Alert data required"}), 400
    
    # Extract alert details
    alert_type = alert.get("issue_details", {}).get("type") or alert.get("scam_details", {}).get("type") or "Crisis"
    location = alert.get("issue_details", {}).get("location") or "Multiple Locations"
    severity = alert.get("impact", {}).get("severity_level") or alert.get("urgency", {}).get("level") or "HIGH"
    affected = alert.get("impact", {}).get("affected_customers", {}).get("current") or alert.get("damage_assessment", {}).get("current_victims") or 0
    confidence = alert.get("confidence", 0.5)
    
    # Check if Gemini is available
    if GEMINI_AVAILABLE and generate_ai_response:
        try:
            # Import the module for more control
            from gemini_integration import get_model
            model = get_model()
            
            if model:
                # Build a crisis-specific prompt
                prompt = f"""You are an expert banking crisis response advisor. Analyze this crisis and provide exactly 3 actionable solutions.

CRISIS DETAILS:
- Type: {alert_type}
- Location: {location}
- Severity: {severity}
- Affected Customers: {affected}
- Detection Confidence: {int(confidence * 100)}%

For each solution, provide:
1. The ACTION to take (specific, immediate)
2. IMPACT on customers (quantified if possible)
3. RISK level (low/medium/high)

Format your response EXACTLY like this:
SOLUTION 1:
Action: [specific action]
Impact: [expected impact]
Risk: [low/medium/high]

SOLUTION 2:
Action: [specific action]
Impact: [expected impact]
Risk: [low/medium/high]

SOLUTION 3:
Action: [specific action]
Impact: [expected impact]
Risk: [low/medium/high]

Be specific but concise. Focus on immediate actions that can be taken within 30 minutes."""

                response = model.generate_content(prompt)
                generated_text = response.text
                
                # Parse the response into structured solutions
                solutions = parse_ai_solutions(generated_text)
                
                if solutions:
                    # Log the AI generation
                    log_audit_event("AI_SOLUTIONS_GENERATED", {
                        "alert_type": alert_type,
                        "solutions_count": len(solutions),
                        "model": "Gemini AI",
                        "timestamp": get_current_timestamp()
                    })
                    
                    return jsonify({
                        "success": True,
                        "generated_by": "Gemini AI",
                        "solutions": solutions,
                        "context": {
                            "alert_type": alert_type,
                            "severity": severity,
                            "affected_customers": affected
                        }
                    })
        except Exception as e:
            print(f"Gemini error: {e}")
            # Fall through to fallback
    
    # Fallback to template-based solutions
    fallback_solutions = get_fallback_solutions(alert_type, severity)
    
    log_audit_event("AI_SOLUTIONS_FALLBACK", {
        "alert_type": alert_type,
        "reason": "Gemini unavailable or failed",
        "timestamp": get_current_timestamp()
    })
    
    return jsonify({
        "success": True,
        "generated_by": "Smart Templates",
        "solutions": fallback_solutions,
        "context": {
            "alert_type": alert_type,
            "severity": severity,
            "affected_customers": affected
        },
        "note": "Using optimized response playbook (Gemini AI unavailable)"
    })


def parse_ai_solutions(text: str) -> list:
    """Parse Gemini response into structured solutions"""
    solutions = []
    
    # Split by solution markers
    import re
    solution_blocks = re.split(r'SOLUTION\s*\d+:', text, flags=re.IGNORECASE)
    
    for block in solution_blocks[1:]:  # Skip the first empty split
        if not block.strip():
            continue
        
        # Extract Action, Impact, Risk
        action_match = re.search(r'Action:\s*(.+?)(?=Impact:|Risk:|SOLUTION|$)', block, re.IGNORECASE | re.DOTALL)
        impact_match = re.search(r'Impact:\s*(.+?)(?=Risk:|SOLUTION|$)', block, re.IGNORECASE | re.DOTALL)
        risk_match = re.search(r'Risk:\s*(\w+)', block, re.IGNORECASE)
        
        if action_match:
            action = action_match.group(1).strip().replace('\n', ' ')
            impact = impact_match.group(1).strip().replace('\n', ' ') if impact_match else "Improves situation"
            risk = risk_match.group(1).lower() if risk_match else "medium"
            
            # Validate risk level
            if risk not in ["low", "medium", "high"]:
                risk = "medium"
            
            solutions.append({
                "id": len(solutions) + 1,
                "solution": action[:300],  # Limit length
                "impact": impact[:200],
                "risk": risk
            })
    
    return solutions[:3]  # Return max 3 solutions


def get_fallback_solutions(alert_type: str, severity: str) -> list:
    """Get template-based solutions when Gemini is unavailable"""
    
    # Context-aware fallback solutions
    solutions_db = {
        "ATM Malfunction": [
            {"id": 1, "solution": f"Deploy mobile technician team to affected location within 20 minutes - Priority: {severity}", "impact": "Reduces customer wait time by 60%", "risk": "low"},
            {"id": 2, "solution": "Activate backup cash dispensers and redirect customers via SMS", "impact": "Maintains 80% service capacity", "risk": "low"},
            {"id": 3, "solution": "Push notification to affected account holders with alternative ATM locations", "impact": "Improves customer experience significantly", "risk": "none"},
        ],
        "Payment System": [
            {"id": 1, "solution": "Switch to backup payment processor immediately", "impact": "Restores transaction processing within 5 minutes", "risk": "low"},
            {"id": 2, "solution": "Enable emergency manual authorization for critical transactions", "impact": "Allows essential payments to proceed", "risk": "medium"},
            {"id": 3, "solution": "Issue customer advisory with estimated resolution time", "impact": "Manages expectations and reduces complaints", "risk": "none"},
        ],
        "Mobile App Crash": [
            {"id": 1, "solution": "Roll back to previous stable app version", "impact": "Restores functionality within 5 minutes", "risk": "low"},
            {"id": 2, "solution": "Enable web fallback with enhanced mobile UI", "impact": "Provides alternative access path", "risk": "none"},
            {"id": 3, "solution": "Deploy hotfix and push emergency update through app stores", "impact": "Permanent fix within 2 hours", "risk": "medium"},
        ],
        "Phishing": [
            {"id": 1, "solution": "Send mass SMS warning to all customers about the scam", "impact": "Prevents 95% of potential victims", "risk": "none"},
            {"id": 2, "solution": "Block reported phishing domains at network level", "impact": "Stops ongoing attack immediately", "risk": "low"},
            {"id": 3, "solution": "Temporarily require additional verification for suspicious transactions", "impact": "Adds security layer", "risk": "medium"},
        ],
    }
    
    # Find best match
    for key in solutions_db:
        if key.lower() in alert_type.lower():
            return solutions_db[key]
    
    # Default solutions for unknown types
    return [
        {"id": 1, "solution": f"Assign dedicated crisis response team immediately - Severity: {severity}", "impact": "Ensures rapid coordinated response", "risk": "none"},
        {"id": 2, "solution": "Enable enhanced monitoring on affected systems", "impact": "Faster detection of related issues", "risk": "none"},
        {"id": 3, "solution": "Prepare public communication statement for potential escalation", "impact": "Manages reputation proactively", "risk": "low"},
    ]


@app.route('/api/audit', methods=['GET'])
def get_audit_trail():
    """Get audit trail logs"""
    limit = request.args.get('limit', 50, type=int)
    logs = get_audit_log(limit)
    
    return jsonify({
        "count": len(logs),
        "logs": logs
    })

@app.route('/api/simulate', methods=['POST'])
def run_simulation():
    """Run demo simulation with synthetic data"""
    data = request.json or {}
    scenario = data.get("scenario", "atm")  # 'atm', 'scam', 'both', or 'large'
    platform = data.get("platform", "all")  # Filter by platform
    sample_count = data.get("sample_count", 400)  # Number of posts to sample
    
    # Clear previous state for demo
    if data.get("clear_previous", True):
        current_alerts.clear()
        current_responses.clear()
        clear_audit_log()
        # Also clear persistence
        if PERSISTENCE_ENABLED and db:
            db.clear_alerts()
            db.clear_responses()
            db.clear_audit_log()
    
    # NEW: Large dataset simulation with random sampling
    if scenario == "large":
        all_posts = load_large_dataset()
        if not all_posts:
            return jsonify({"error": "Large dataset not found. Run data_generator.py first."}), 404
        
        # Sample random posts with optional platform filter
        sampled_posts = sample_posts(all_posts, count=sample_count, platform=platform)
        
        # Separate into different categories for analysis
        crisis_posts = [p for p in sampled_posts if p.get('sentiment') == 'negative']
        scam_posts = [p for p in sampled_posts if p.get('category') == 'scam_phishing']
        atm_posts = [p for p in sampled_posts if p.get('category') == 'atm_crisis']
        payment_posts = [p for p in sampled_posts if p.get('category') == 'payment_issues']
        complaint_posts = [p for p in sampled_posts if p.get('category') == 'complaints']
        
        alerts = []
        
        # Analyze ATM crisis posts if present
        if atm_posts:
            atm_alert = analyze_posts_for_crisis(atm_posts)
            if atm_alert:
                atm_alert['sampled_count'] = len(atm_posts)
                atm_alert['platform_filter'] = platform
                atm_alert['alert_type_label'] = '🏧 ATM Crisis'
                current_alerts[atm_alert["id"]] = atm_alert
                alerts.append(atm_alert)
        
        # Analyze scam posts if present
        if scam_posts:
            scam_alert = analyze_posts_for_scam(scam_posts)
            if scam_alert:
                scam_alert['sampled_count'] = len(scam_posts)
                scam_alert['platform_filter'] = platform
                scam_alert['alert_type_label'] = '🛡️ Scam Alert'
                current_alerts[scam_alert["id"]] = scam_alert
                alerts.append(scam_alert)
        
        # Analyze payment issues posts if present (as crisis type)
        if payment_posts and len(payment_posts) >= 5:
            # Treat payment issues as potential crisis
            payment_alert = analyze_posts_for_crisis(payment_posts)
            if payment_alert:
                payment_alert['id'] = payment_alert['id'].replace('PULSE_', 'PAYMENT_')
                payment_alert['sampled_count'] = len(payment_posts)
                payment_alert['platform_filter'] = platform
                payment_alert['alert_type_label'] = '💳 Payment Issues'
                payment_alert['issue_details']['type'] = 'Payment'
                current_alerts[payment_alert["id"]] = payment_alert
                alerts.append(payment_alert)
        
        # Analyze complaint posts if significant volume
        if complaint_posts and len(complaint_posts) >= 10:
            complaint_alert = analyze_posts_for_crisis(complaint_posts)
            if complaint_alert:
                complaint_alert['id'] = complaint_alert['id'].replace('PULSE_', 'COMPLAINT_')
                complaint_alert['sampled_count'] = len(complaint_posts)
                complaint_alert['platform_filter'] = platform
                complaint_alert['alert_type_label'] = '📢 Customer Complaints'
                complaint_alert['issue_details']['type'] = 'Customer Service'
                current_alerts[complaint_alert["id"]] = complaint_alert
                alerts.append(complaint_alert)
        
        # Get platform statistics
        platform_stats = get_platform_stats(sampled_posts)
        
        # Calculate sentiment distribution
        sentiment_dist = {
            'negative': len([p for p in sampled_posts if p.get('sentiment') == 'negative']),
            'positive': len([p for p in sampled_posts if p.get('sentiment') == 'positive']),
            'neutral': len([p for p in sampled_posts if p.get('sentiment') == 'neutral'])
        }
        
        # Category breakdown
        category_dist = {}
        for p in sampled_posts:
            cat = p.get('category', 'unknown')
            category_dist[cat] = category_dist.get(cat, 0) + 1
        
        return jsonify({
            "success": True,
            "scenario": "Large Dataset Analysis",
            "dataset_info": {
                "total_available": len(all_posts),
                "sampled": len(sampled_posts),
                "platform_filter": platform,
                "platform_stats": platform_stats,
                "sentiment_distribution": sentiment_dist,
                "category_distribution": category_dist,
                "crisis_posts": len(crisis_posts),
                "normal_posts": len(sampled_posts) - len(crisis_posts)
            },
            "alerts": alerts,
            "alert_count": len(alerts)
        })
    
    elif scenario == "atm":
        # Load ATM crisis posts
        posts = load_synthetic_data("synthetic_posts_atm.json")
        if not posts:
            # Use inline demo data if file not found
            posts = get_demo_atm_posts()
        
        alert = analyze_posts_for_crisis(posts)
        
        if alert:
            current_alerts[alert["id"]] = alert
            return jsonify({
                "success": True,
                "scenario": "ATM Crisis Detection",
                "alert": alert
            })
        else:
            return jsonify({
                "success": False,
                "message": "No crisis detected from posts"
            })
    
    elif scenario == "scam":
        # Load scam posts
        posts = load_synthetic_data("synthetic_posts_scam.json")
        if not posts:
            # Use inline demo data if file not found
            posts = get_demo_scam_posts()
        
        alert = analyze_posts_for_scam(posts)
        
        if alert:
            current_alerts[alert["id"]] = alert
            return jsonify({
                "success": True,
                "scenario": "Scam Detection",
                "alert": alert
            })
        else:
            return jsonify({
                "success": False,
                "message": "No scam detected from posts"
            })
    
    elif scenario == "both":
        # Run both scenarios
        atm_posts = load_synthetic_data("synthetic_posts_atm.json") or get_demo_atm_posts()
        scam_posts = load_synthetic_data("synthetic_posts_scam.json") or get_demo_scam_posts()
        
        alerts = []
        
        atm_alert = analyze_posts_for_crisis(atm_posts)
        if atm_alert:
            current_alerts[atm_alert["id"]] = atm_alert
            alerts.append(atm_alert)
        
        scam_alert = analyze_posts_for_scam(scam_posts)
        if scam_alert:
            current_alerts[scam_alert["id"]] = scam_alert
            alerts.append(scam_alert)
        
        return jsonify({
            "success": True,
            "scenario": "Both Scenarios",
            "alerts": alerts
        })
    
    else:
        return jsonify({"error": "Invalid scenario. Use 'atm', 'scam', 'both', or 'large'"}), 400

# NEW: Platform-specific analysis endpoint
@app.route('/api/analyze/platform/<platform>', methods=['GET'])
def analyze_by_platform(platform):
    """Get AI analysis for a specific platform"""
    valid_platforms = ['twitter', 'instagram', 'facebook', 'linkedin', 'all']
    if platform.lower() not in valid_platforms:
        return jsonify({"error": f"Invalid platform. Use one of: {valid_platforms}"}), 400
    
    all_posts = load_large_dataset()
    if not all_posts:
        return jsonify({"error": "Large dataset not found"}), 404
    
    # Filter by platform
    if platform.lower() != 'all':
        platform_posts = [p for p in all_posts if p.get('platform', '').lower() == platform.lower()]
    else:
        platform_posts = all_posts
    
    # Calculate statistics
    total = len(platform_posts)
    negative = len([p for p in platform_posts if p.get('sentiment') == 'negative'])
    positive = len([p for p in platform_posts if p.get('sentiment') == 'positive'])
    neutral = len([p for p in platform_posts if p.get('sentiment') == 'neutral'])
    
    # Category breakdown
    categories = {}
    for post in platform_posts:
        cat = post.get('category', 'unknown')
        categories[cat] = categories.get(cat, 0) + 1
    
    # Sample some recent posts for display
    sample_posts_display = random.sample(platform_posts, min(10, len(platform_posts)))
    
    return jsonify({
        "platform": platform,
        "total_posts": total,
        "sentiment": {
            "negative": negative,
            "positive": positive,
            "neutral": neutral,
            "negative_pct": round(negative / total * 100, 1) if total > 0 else 0,
            "positive_pct": round(positive / total * 100, 1) if total > 0 else 0,
            "neutral_pct": round(neutral / total * 100, 1) if total > 0 else 0
        },
        "categories": categories,
        "sample_posts": sample_posts_display,
        "risk_level": "HIGH" if negative / total > 0.5 else "MEDIUM" if negative / total > 0.3 else "LOW" if total > 0 else "UNKNOWN"
    })

def get_demo_atm_posts():
    """Fallback demo ATM posts if file not found"""
    base_time = datetime.now()
    return [
        {"post_id": "ATM001", "text": "Mashreq ATM at Dubai Mall not dispensing cash 😤 #mashreqbank", "timestamp": base_time.isoformat(), "location": "Dubai Mall", "author": "User_001", "platform": "Twitter"},
        {"post_id": "ATM002", "text": "Anyone else having issues with Mashreq ATMs? My card got stuck!", "timestamp": base_time.isoformat(), "author": "User_002", "platform": "Twitter"},
        {"post_id": "ATM003", "text": "ATM at Dubai Mall branch is down. Need cash urgently! @MashreqBank", "timestamp": base_time.isoformat(), "location": "Dubai Mall", "author": "User_003", "platform": "Twitter"},
        {"post_id": "ATM004", "text": "Is it just me or are Mashreq ATMs not working today? #frustrated", "timestamp": base_time.isoformat(), "author": "User_004", "platform": "Twitter"},
        {"post_id": "ATM005", "text": "Dubai Mall Mashreq ATM error code 301. What does that mean?", "timestamp": base_time.isoformat(), "location": "Dubai Mall", "author": "User_005", "platform": "Twitter"},
        {"post_id": "ATM006", "text": "Card stuck in ATM at Dubai Mall. Mashreq please help!", "timestamp": base_time.isoformat(), "location": "Dubai Mall", "author": "User_006", "platform": "Twitter"},
        {"post_id": "ATM007", "text": "Mashreq ATM screen frozen at Dubai Mall. Been waiting 10 mins", "timestamp": base_time.isoformat(), "location": "Dubai Mall", "author": "User_007", "platform": "Twitter"},
        {"post_id": "ATM008", "text": "Can't withdraw money from Mashreq ATM. Error message keeps appearing", "timestamp": base_time.isoformat(), "author": "User_008", "platform": "Twitter"},
        {"post_id": "ATM009", "text": "ATM not dispensing cash Dubai Mall area. Anyone else? @mashreqbank", "timestamp": base_time.isoformat(), "location": "Dubai Mall", "author": "User_009", "platform": "Twitter"},
        {"post_id": "ATM010", "text": "Third ATM I've tried at Dubai Mall, all Mashreq machines down!", "timestamp": base_time.isoformat(), "location": "Dubai Mall", "author": "User_010", "platform": "Twitter"},
        {"post_id": "ATM011", "text": "Mashreq Bank ATM issues in Dubai Mall right now. FYI everyone", "timestamp": base_time.isoformat(), "location": "Dubai Mall", "author": "User_011", "platform": "Twitter"},
        {"post_id": "ATM012", "text": "My Mashreq card got stuck in Dubai Mall ATM. Very frustrating!", "timestamp": base_time.isoformat(), "location": "Dubai Mall", "author": "User_012", "platform": "Twitter"},
    ]

def get_demo_scam_posts():
    """Fallback demo scam posts if file not found"""
    base_time = datetime.now()
    return [
        {"post_id": "SCAM001", "text": "Got SMS from 'Mashreq Bank' asking me to verify my account via link 🤔 Is this legit?", "timestamp": base_time.isoformat(), "mentioned_url": "mashreqbank-verify.com", "author": "User_101", "platform": "Twitter"},
        {"post_id": "SCAM002", "text": "Is mashreqbank-verify.com legit? Email says update card details urgently", "timestamp": base_time.isoformat(), "mentioned_url": "mashreqbank-verify.com", "author": "User_102", "platform": "Twitter"},
        {"post_id": "SCAM003", "text": "Someone called claiming they're from Mashreq fraud dept, wanted my OTP. Seems suspicious!", "timestamp": base_time.isoformat(), "author": "User_103", "platform": "Twitter"},
        {"post_id": "SCAM004", "text": "Received email from noreply@mashreq-security.ae asking for my PIN. Is this real?", "timestamp": base_time.isoformat(), "mentioned_url": "mashreq-security.ae", "author": "User_104", "platform": "Twitter"},
        {"post_id": "SCAM005", "text": "Warning everyone: fake Mashreq website asking for CVV and card number!", "timestamp": base_time.isoformat(), "mentioned_url": "mashreqbank-verify.com", "author": "User_105", "platform": "Twitter"},
        {"post_id": "SCAM006", "text": "Got a text saying my Mashreq account will be suspended. Link looks sketchy though", "timestamp": base_time.isoformat(), "author": "User_106", "platform": "Twitter"},
        {"post_id": "SCAM007", "text": "Scam alert! Email from mashreq-support@gmail.com asking for card details", "timestamp": base_time.isoformat(), "author": "User_107", "platform": "Twitter"},
        {"post_id": "SCAM008", "text": "This mashreqbank-verify.com website is definitely fake. Almost entered my details!", "timestamp": base_time.isoformat(), "mentioned_url": "mashreqbank-verify.com", "author": "User_108", "platform": "Twitter"},
        {"post_id": "SCAM009", "text": "Urgent Mashreq message asking for OTP within 24 hours. Definitely a scam right?", "timestamp": base_time.isoformat(), "author": "User_109", "platform": "Twitter"},
        {"post_id": "SCAM010", "text": "Just got phished by fake Mashreq site. Lost money 😭 Please be careful everyone", "timestamp": base_time.isoformat(), "author": "User_110", "platform": "Twitter"},
    ]

@app.route('/api/reset', methods=['POST'])
def reset_demo():
    """Reset all demo data"""
    current_alerts.clear()
    current_responses.clear()
    clear_audit_log()
    # Also clear persistence
    if PERSISTENCE_ENABLED and db:
        db.clear_alerts()
        db.clear_responses()
        db.clear_audit_log()
    
    return jsonify({
        "success": True,
        "message": "Demo state reset successfully"
    })

@app.route('/api/gemini/init', methods=['POST'])
def init_gemini():
    """Initialize Gemini with API key"""
    if not set_api_key:
        return jsonify({
            "success": False,
            "error": "Gemini integration not available"
        }), 503
    
    data = request.json or {}
    api_key = data.get("api_key")
    
    if not api_key:
        return jsonify({
            "success": False,
            "error": "API key required"
        }), 400
    
    result = set_api_key(api_key)
    
    log_audit_event("gemini_initialized", {
        "success": result["success"]
    })
    
    return jsonify(result)

@app.route('/api/gemini/status', methods=['GET'])
def gemini_status():
    """Check Gemini availability status"""
    from gemini_integration import GEMINI_AVAILABLE
    
    return jsonify({
        "available": GEMINI_AVAILABLE,
        "message": "Gemini AI is ready" if GEMINI_AVAILABLE else "Gemini not initialized. POST your API key to /api/gemini/init"
    })

@app.route('/api/gemini/generate', methods=['POST'])
def gemini_generate():
    """Generate AI response using Gemini"""
    if not generate_ai_response:
        return jsonify({
            "success": False,
            "error": "Gemini not available"
        }), 503
    
    data = request.json or {}
    alert_id = data.get("alert_id")
    
    if not alert_id:
        return jsonify({
            "success": False,
            "error": "alert_id required"
        }), 400
    
    alert = current_alerts.get(alert_id)
    if not alert:
        return jsonify({
            "success": False,
            "error": "Alert not found"
        }), 404
    
    # Generate AI response
    ai_response = generate_ai_response(alert)
    
    if ai_response:
        log_audit_event("gemini_response_generated", {
            "alert_id": alert_id,
            "model": ai_response.get("model")
        })
        
        return jsonify({
            "success": True,
            "ai_response": ai_response
        })
    else:
        return jsonify({
            "success": False,
            "error": "Gemini generation failed - check API key"
        }), 500

if __name__ == '__main__':
    print("=" * 50)
    print("  TrustPulse - AI Social Signal Intelligence")
    print("  Starting API Server...")
    print("=" * 50)
    app.run(debug=True, port=5000, host='0.0.0.0')
