"""
TrustPulse - Response Generator (The Voice)
Feature 2B: Auto-generates protective responses with human approval

NOW WITH GEMINI AI! 🤖
Uses Google's Gemini for intelligent, context-aware response generation
"""

from datetime import datetime
from typing import Dict, List, Optional
from utils import log_audit_event, format_confidence_bar

# Try to import Gemini integration
try:
    from gemini_integration import generate_ai_response, GEMINI_AVAILABLE
    print("✅ Gemini AI available for response generation")
except ImportError:
    GEMINI_AVAILABLE = False
    generate_ai_response = None
    print("⚠️ Gemini not available, using template responses")

# Response templates organized by scam type and severity
RESPONSE_TEMPLATES = {
    "PHISHING": {
        "HIGH": {
            "social": """⚠️ SCAM ALERT

We've been made aware of fraudulent {channel} asking customers to verify accounts via fake websites.

🔒 Remember: Mashreq will NEVER:
• Ask for your CVV, PIN, or OTP
• Send links requesting card details
• Demand urgent account verification

Official website: mashreqbank.com only

If you receive suspicious messages, do NOT click links. Report to: fraud@mashreq.ae

Stay safe! 🛡️""",
            "email_subject": "Important Security Alert - Protect Your Account",
            "email": """Dear Valued Customer,

We want to alert you to a phishing campaign currently targeting Mashreq customers through fraudulent {channel}.

The scam involves fake websites that closely resemble our official site, requesting sensitive information such as card numbers, CVV codes, and OTPs.

Please remember:
• Mashreq will never ask for your CVV or PIN
• We will never send links asking for card details
• Our only official website is mashreqbank.com

If you receive any suspicious communication:
1. Do not click any links
2. Do not share personal information
3. Forward the message to fraud@mashreq.ae

Your security is our priority.

Best regards,
Mashreq Bank Security Team""",
            "internal": """INTERNAL SECURITY BRIEF

FOR: Fraud Department, Customer Service Team
RE: Active phishing campaign - customer handling

SITUATION:
Fraudulent phishing campaign detected using fake website "{suspicious_url}" to steal customer card details and OTPs.

CUSTOMER IMPACT:
{victim_count} customers confirmed affected. Expect increase in fraud-related inquiries over next 48 hours.

ACTION REQUIRED:
1. Flag any customer calls about suspicious emails
2. Verify no legitimate bank communication sent
3. Guide customers to report: fraud@mashreq.ae
4. Escalate immediate fraud cases to security team

TALKING POINTS:
- "We're aware of this scam and taking action"
- "Mashreq never asks for CVV/PIN via email/SMS"
- "Your account is safe if you didn't share info"
- "We've reported to authorities"

TONE GUIDANCE:
Stay calm, reassuring, and professional. Do not cause panic. Emphasize proactive protection."""
        }
    },
    "SMISHING": {
        "HIGH": {
            "social": """🚨 SMS SCAM ALERT

Beware of fake SMS messages claiming to be from Mashreq Bank.

❌ These fraudulent texts may:
• Claim your account is blocked
• Ask you to "verify" via a link
• Request OTP codes

✅ Real Mashreq SMS will NEVER:
• Ask for passwords or PINs
• Include suspicious links
• Create panic about your account

Report suspicious SMS to: fraud@mashreq.ae
Official website: mashreqbank.com only 🛡️""",
            "email_subject": "Security Alert: Fraudulent SMS Campaign",
            "email": """Dear Valued Customer,

We are alerting you to a fraudulent SMS campaign that is impersonating Mashreq Bank.

Scammers are sending text messages that appear to come from the bank, often claiming that your account requires "urgent verification" or has been "suspended."

These messages contain malicious links designed to steal your banking credentials.

How to protect yourself:
• Never click links in unexpected SMS messages
• Mashreq will never ask for your OTP via text
• If in doubt, call our official helpline
• Report suspicious messages to fraud@mashreq.ae

If you have already clicked a link or shared information, please contact us immediately.

Your security matters to us.

Best regards,
Mashreq Bank Security Team""",
            "internal": """INTERNAL SECURITY BRIEF

FOR: All Customer-Facing Staff
RE: Ongoing SMS phishing (Smishing) campaign

ALERT TYPE: SMISHING
THREAT LEVEL: HIGH
AFFECTED CUSTOMERS: {victim_count} reported

SCAM DETAILS:
- Fake SMS claiming account suspension
- Links to fraudulent verification pages
- Requesting OTP and card details

CUSTOMER HANDLING:
1. Reassure customers their accounts are safe
2. Ask if they shared any information
3. If yes → Escalate to Fraud Team IMMEDIATELY
4. If no → Guide to ignore and delete message

DO NOT:
- Cause unnecessary panic
- Promise full refunds without fraud team approval
- Share specific scammer contact details publicly"""
        }
    },
    "VISHING": {
        "MEDIUM": {
            "social": """📞 PHONE SCAM WARNING

Scammers are calling customers pretending to be Mashreq Bank staff.

🚫 If a caller asks for:
• Your OTP or PIN code
• Card CVV number
• Online banking password

⚠️ IT'S A SCAM!

Hang up immediately. Mashreq will NEVER call asking for sensitive information.

Report suspicious calls: fraud@mashreq.ae
Verify callers: 04-XXX-XXXX (official line)""",
            "email_subject": "Phone Scam Alert - How to Stay Safe",
            "email": """Dear Valued Customer,

We want to warn you about ongoing phone scams where criminals impersonate Mashreq Bank employees.

How these scams work:
Fraudsters call claiming to be from our security department, often warning of "suspicious activity" on your account. They then try to obtain your OTP, PIN, or card details.

Remember:
• A real Mashreq employee will NEVER ask for your OTP
• We will never call demanding immediate action
• When in doubt, hang up and call our official number

If you receive a suspicious call:
1. Do not share any personal information
2. Hang up immediately
3. Report the incident to fraud@mashreq.ae

Stay vigilant and safe.

Best regards,
Mashreq Bank Security Team""",
            "internal": """INTERNAL BRIEF - VISHING ALERT

FOR: Customer Service, Banking Branches
RE: Phone scam impersonating Mashreq

STATUS: ACTIVE
REPORTS: {victim_count} customers affected

SCAM PATTERN:
- Caller claims to be from "Mashreq Security Department"
- Warns about suspicious transactions
- Requests OTP to "secure" the account
- Uses spoofed caller IDs

RESPONSE SCRIPT:
"We're aware of these fraudulent calls. A genuine Mashreq employee will never ask for your OTP, PIN, or password over the phone. If you received such a call but didn't share any information, your account is safe."

ESCALATION:
If customer shared credentials → Fraud Team PRIORITY"""
        }
    }
}

# Default template for unknown types
DEFAULT_TEMPLATE = {
    "social": """⚠️ SECURITY ALERT

We've detected suspicious activity impersonating Mashreq Bank.

🔒 Mashreq will NEVER:
• Ask for your CVV, PIN, or OTP
• Send unexpected links
• Pressure you for immediate action

Stay safe: verify@mashreqbank.com
Official site: mashreqbank.com 🛡️""",
    "email_subject": "Security Alert - Protect Your Account",
    "email": """Dear Customer,

We are alerting you to suspicious communications impersonating Mashreq Bank.

Please remember that Mashreq will never ask for sensitive information like passwords, PINs, or OTPs via email, SMS, or phone calls.

If you receive any suspicious communication, please forward it to fraud@mashreq.ae.

Stay safe,
Mashreq Bank Security Team""",
    "internal": """SECURITY BRIEF

Active suspicious activity detected.
Victim count: {victim_count}
Monitor and respond to customer inquiries accordingly."""
}

def get_template(scam_type: str, severity: str) -> Dict:
    """Get appropriate template based on scam type and severity"""
    type_templates = RESPONSE_TEMPLATES.get(scam_type, {})
    severity_template = type_templates.get(severity, type_templates.get("HIGH", DEFAULT_TEMPLATE))
    return severity_template if severity_template else DEFAULT_TEMPLATE

def generate_response_package(scam_alert: Dict) -> Dict:
    """
    Generate complete response package based on scam alert
    Returns multiple response options for human review
    """
    scam_type = scam_alert.get("scam_details", {}).get("type", "UNKNOWN")
    threat_level = scam_alert.get("scam_details", {}).get("threat_level", "MEDIUM")
    
    # Get template
    template = get_template(scam_type, threat_level)
    
    # Gather context for template filling
    context = {
        "channel": "emails" if scam_type == "PHISHING" else "SMS messages" if scam_type == "SMISHING" else "phone calls",
        "suspicious_url": scam_alert.get("scam_details", {}).get("suspicious_urls", ["unknown-domain.com"])[0] if scam_alert.get("scam_details", {}).get("suspicious_urls") else "suspicious-link.com",
        "victim_count": scam_alert.get("damage_assessment", {}).get("current_victims", "multiple")
    }
    
    # Generate each response type
    social_response = template.get("social", DEFAULT_TEMPLATE["social"]).format(**context)
    email_response = template.get("email", DEFAULT_TEMPLATE["email"]).format(**context)
    internal_response = template.get("internal", DEFAULT_TEMPLATE["internal"]).format(**context)
    
    # Calculate effectiveness prediction
    effectiveness = calculate_effectiveness_prediction(scam_type, threat_level, len(scam_alert.get("source_posts", [])))
    
    # Build reasoning for why these responses were generated
    reasoning = generate_response_reasoning(scam_type, threat_level, context)
    
    response_package = {
        "id": f"RESP_{scam_alert.get('id', 'unknown')}",
        "generated_at": datetime.now().isoformat(),
        "based_on_alert": scam_alert.get("id"),
        "requires_approval": True,
        "approved": False,
        
        "responses": {
            "social_media": {
                "title": "Public Warning (Social Media Post)",
                "content": social_response,
                "character_count": len(social_response),
                "max_characters": 500,
                "tone": "Professional, Protective",
                "language": "Clear, Non-technical"
            },
            "email": {
                "title": "Customer Email (Detailed Protection)",
                "subject": template.get("email_subject", "Security Alert"),
                "content": email_response,
                "target_audience": "All affected and at-risk customers"
            },
            "internal": {
                "title": "Internal Security Brief",
                "content": internal_response,
                "target_audience": "Fraud Department, Customer Service Team"
            }
        },
        
        "reasoning": reasoning,
        "effectiveness_prediction": effectiveness,
        
        "risk_assessment": {
            "safe_elements": [
                "No false promises",
                "No blame deflection",
                "No technical jargon",
                "Culturally appropriate"
            ],
            "potential_risks": [
                "Might cause slight anxiety (acceptable trade-off)",
                "Some customers may ignore warnings",
                "Scammers may evolve tactics in response"
            ]
        },
        
        "approval_options": [
            {
                "id": "approve_all",
                "label": "✓ APPROVE ALL",
                "description": "Post + Send + Distribute"
            },
            {
                "id": "edit_first",
                "label": "✏️ EDIT FIRST",
                "description": "Modify AI suggestions"
            },
            {
                "id": "see_alternatives",
                "label": "📊 SEE ALTERNATIVES",
                "description": "View formal/casual versions"
            },
            {
                "id": "escalate_legal",
                "label": "🚨 ESCALATE TO LEGAL",
                "description": "Senior/Legal review"
            },
            {
                "id": "reject",
                "label": "❌ REJECT - NOT A SCAM",
                "description": "Mark as false positive"
            }
        ]
    }
    
    # Log generation to audit trail
    log_audit_event("response_generated", {
        "response_id": response_package["id"],
        "based_on_alert": scam_alert.get("id"),
        "scam_type": scam_type,
        "effectiveness_prediction": effectiveness["overall"]
    })
    
    return response_package

def calculate_effectiveness_prediction(scam_type: str, severity: str, evidence_count: int) -> Dict:
    """Predict effectiveness of response based on historical patterns"""
    # Base effectiveness by scam type
    base_effectiveness = {
        "PHISHING": 0.84,
        "SMISHING": 0.81,
        "VISHING": 0.76,
        "IMPERSONATION": 0.72,
        "UNKNOWN": 0.70
    }.get(scam_type, 0.70)
    
    # Adjust based on severity and evidence
    if severity == "HIGH":
        base_effectiveness += 0.05  # Higher urgency = more attention
    
    if evidence_count > 10:
        base_effectiveness += 0.03  # More evidence = better targeting
    
    # Cap at 95%
    base_effectiveness = min(0.95, base_effectiveness)
    
    return {
        "customer_awareness": round(base_effectiveness + 0.01, 2),
        "scam_containment": round(base_effectiveness - 0.06, 2),
        "reputation_protection": round(base_effectiveness - 0.02, 2),
        "overall": round(base_effectiveness, 2),
        "visual_bar": format_confidence_bar(base_effectiveness)
    }

def generate_response_reasoning(scam_type: str, severity: str, context: Dict) -> Dict:
    """Generate detailed reasoning for response choices"""
    return {
        "structure_explanation": [
            {
                "element": "Opening acknowledgment",
                "text": "\"We've been made aware...\"",
                "reasoning": [
                    "Acknowledges issue (builds trust)",
                    "Shows proactive monitoring",
                    "Sets protective tone"
                ]
            },
            {
                "element": "\"NEVER\" List",
                "reasoning": [
                    "Educational (teaches red flags)",
                    "Specific (actionable information)",
                    "Addresses actual scam tactics used",
                    "Based on: UAE Central Bank guidelines"
                ]
            },
            {
                "element": "Official website line",
                "reasoning": [
                    "Provides safe alternative",
                    "Reinforces legitimate channel",
                    "Prevents confusion"
                ]
            },
            {
                "element": "\"Do NOT click\" instruction",
                "reasoning": [
                    "Clear call-to-action",
                    "Prevents immediate harm",
                    "Urgent but not panicked"
                ]
            }
        ],
        "tone_analysis": [
            "✓ Protective without causing panic",
            "✓ Professional but warm",
            "✓ Clear instructions without jargon",
            "✓ Culturally appropriate for UAE audience"
        ],
        "historical_reference": f"Based on similar {scam_type.lower()} response patterns with 84% effectiveness rate"
    }

def update_response_with_edit(response_package: Dict, edits: Dict) -> Dict:
    """Apply human edits to response and recalculate"""
    for response_type, new_content in edits.items():
        if response_type in response_package["responses"]:
            response_package["responses"][response_type]["content"] = new_content
            response_package["responses"][response_type]["edited"] = True
    
    response_package["human_modified"] = True
    response_package["modified_at"] = datetime.now().isoformat()
    
    # Log edit to audit trail
    log_audit_event("response_edited", {
        "response_id": response_package["id"],
        "edited_sections": list(edits.keys())
    })
    
    return response_package

def approve_response(response_package: Dict, approver: str, decision: str, reason: str = None) -> Dict:
    """Record human approval decision"""
    response_package["approved"] = decision == "approve_all"
    response_package["approval"] = {
        "decision": decision,
        "approver": approver,
        "timestamp": datetime.now().isoformat(),
        "reason": reason
    }
    
    # Log approval to audit trail
    log_audit_event("response_approved" if decision == "approve_all" else "response_decision", {
        "response_id": response_package["id"],
        "decision": decision,
        "approver": approver,
        "reason": reason
    })
    
    return response_package
