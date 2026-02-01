"""
TrustPulse - OpenAI Integration
Uses OpenAI API for intelligent response generation
"""

import os
from openai import OpenAI
from typing import Dict, Optional
from datetime import datetime

# Configure OpenAI
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")

# Initialize OpenAI client
_client = None
OPENAI_AVAILABLE = False

def initialize_openai(api_key: str = None) -> bool:
    """Initialize OpenAI with API key"""
    global _client, OPENAI_AVAILABLE, OPENAI_API_KEY
    
    key = api_key or OPENAI_API_KEY
    
    if not key:
        print("⚠️ OpenAI API key not found. Set OPENAI_API_KEY environment variable.")
        OPENAI_AVAILABLE = False
        return False
    
    try:
        _client = OpenAI(api_key=key)
        # Test with a simple request
        print("✅ OpenAI client initialized")
        OPENAI_AVAILABLE = True
        return True
    except Exception as e:
        print(f"❌ Failed to initialize OpenAI: {e}")
        OPENAI_AVAILABLE = False
        return False


def get_client():
    """Get or initialize the OpenAI client"""
    global _client, OPENAI_AVAILABLE
    
    if _client is None:
        initialize_openai()
    
    return _client if OPENAI_AVAILABLE else None


def set_api_key(key: str) -> bool:
    """Set OpenAI API key dynamically"""
    global OPENAI_API_KEY
    OPENAI_API_KEY = key
    return initialize_openai(key)


# ==================== RESPONSE GENERATION ====================

RESPONSE_PROMPT_TEMPLATE = """You are TrustPulse AI, helping Mashreq Bank respond to a detected {scam_type} scam campaign.

## Scam Details:
- Type: {scam_type}
- Threat Level: {threat_level}
- Suspicious URLs: {suspicious_urls}
- Current Victims: {victim_count}
- Key Red Flags: {red_flags}

## Generate 3 response formats:

### 1. SOCIAL MEDIA POST (Twitter/X)
- Max 280 characters
- Must include: warning, specific threat, official website
- Tone: Urgent but calm, professional
- Include relevant emoji

### 2. CUSTOMER EMAIL
- Subject line included
- Professional but accessible tone
- Specific guidance on what to avoid
- How to report suspicious activity
- Reference to official channels only

### 3. INTERNAL BRIEFING
- For bank staff distribution
- Technical details included
- Suggested customer service talking points
- Escalation procedures

## Important Guidelines:
- NEVER include actual malicious URLs (just reference "malicious site")
- Always direct to official mashreqbank.com
- Emphasize: Bank never asks for OTP, PIN, or passwords
- Be specific about the scam type detected

Generate the responses now:
"""

def generate_ai_response(scam_alert: Dict) -> Optional[Dict]:
    """
    Generate AI-powered response using OpenAI
    Returns structured response package with improved parsing
    """
    client = get_client()
    
    if not client:
        return generate_fallback_response(scam_alert)
    
    # Extract scam details
    scam_details = scam_alert.get("scam_details", {})
    damage = scam_alert.get("damage_assessment", {})
    
    prompt = RESPONSE_PROMPT_TEMPLATE.format(
        scam_type=scam_details.get("type", "Unknown Scam"),
        threat_level=scam_details.get("threat_level", "HIGH"),
        suspicious_urls=", ".join(scam_details.get("suspicious_urls", ["None detected"])),
        victim_count=damage.get("current_victims", "Unknown"),
        red_flags=", ".join(scam_details.get("red_flags", ["Suspicious activity"]))
    )
    
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a crisis communications AI helping a bank protect customers from scams."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=1500,
            temperature=0.7
        )
        
        content = response.choices[0].message.content
        
        # Parse structured response
        parsed = parse_ai_response(content, scam_alert)
        return parsed
        
    except Exception as e:
        print(f"❌ OpenAI generation error: {e}")
        return generate_fallback_response(scam_alert)


def parse_ai_response(content: str, alert: Dict) -> Dict:
    """Parse OpenAI response into structured format"""
    
    # Split by sections
    social_media = ""
    email = ""
    internal = ""
    
    sections = content.split("###")
    
    for section in sections:
        section_lower = section.lower()
        if "social media" in section_lower or "twitter" in section_lower:
            social_media = section.split("\n", 1)[-1].strip() if "\n" in section else section.strip()
        elif "email" in section_lower:
            email = section.split("\n", 1)[-1].strip() if "\n" in section else section.strip()
        elif "internal" in section_lower or "briefing" in section_lower:
            internal = section.split("\n", 1)[-1].strip() if "\n" in section else section.strip()
    
    # If parsing failed, use the whole content
    if not social_media and not email:
        lines = content.split("\n\n")
        if len(lines) >= 3:
            social_media = lines[0]
            email = lines[1]
            internal = lines[2] if len(lines) > 2 else ""
        else:
            social_media = content[:280]
            email = content
    
    scam_details = alert.get("scam_details", {})
    
    return {
        "alert_id": alert.get("id"),
        "generated_at": datetime.now().isoformat(),
        "ai_provider": "OpenAI GPT-4o-mini",
        "responses": {
            "social_media": {
                "platform": "Twitter/X",
                "content": social_media[:280] if social_media else generate_default_tweet(scam_details),
                "character_count": len(social_media) if social_media else 0
            },
            "email": {
                "subject": f"⚠️ Security Alert: {scam_details.get('type', 'Suspicious Activity')} Detected",
                "body": email or generate_default_email(scam_details)
            },
            "internal": {
                "title": f"Internal Briefing: {scam_details.get('type', 'Security Incident')}",
                "content": internal or "Refer to standard incident response procedures."
            }
        },
        "full_response": content,
        "status": "generated"
    }


def generate_fallback_response(alert: Dict) -> Dict:
    """Generate fallback response when AI is not available"""
    scam_details = alert.get("scam_details", {})
    issue_details = alert.get("issue_details", {})
    
    scam_type = scam_details.get("type") or issue_details.get("type") or "Security Incident"
    
    return {
        "alert_id": alert.get("id"),
        "generated_at": datetime.now().isoformat(),
        "ai_provider": "Fallback Template",
        "responses": {
            "social_media": {
                "platform": "Twitter/X",
                "content": generate_default_tweet(scam_details if scam_details else issue_details),
                "character_count": 200
            },
            "email": {
                "subject": f"⚠️ Security Alert: {scam_type} Detected",
                "body": generate_default_email(scam_details if scam_details else issue_details)
            },
            "internal": {
                "title": f"Internal Briefing: {scam_type}",
                "content": "Follow standard incident response procedures. Escalate to Security Team if needed."
            }
        },
        "status": "generated_fallback"
    }


def generate_default_tweet(details: Dict) -> str:
    """Generate default tweet text"""
    issue_type = details.get("type", "suspicious activity")
    return f"""🚨 Security Alert: We're aware of {issue_type} targeting customers. 

⚠️ Mashreq NEVER asks for OTP, PIN or passwords via SMS/call.

✅ Report suspicious activity: 04-424-4444
🔗 Official site: mashreqbank.com

Stay safe! 🛡️ #CyberSafe"""


def generate_default_email(details: Dict) -> str:
    """Generate default email body"""
    issue_type = details.get("type", "suspicious activity")
    return f"""Dear Valued Customer,

We have detected {issue_type} targeting our customers and want to ensure you stay protected.

**Important Reminders:**
• Mashreq Bank will NEVER ask for your OTP, PIN, or password via phone, SMS, or email
• Do not click on suspicious links claiming to be from the bank
• Always verify communications through official channels

**What to do if contacted:**
1. Do NOT share any personal or banking information
2. Hang up immediately if you receive a suspicious call
3. Report the incident to our 24/7 hotline: 04-424-4444

**Official Channels Only:**
• Website: mashreqbank.com
• Mobile App: Official Mashreq App from verified app stores
• Customer Service: 04-424-4444

Your security is our top priority.

Best regards,
Mashreq Bank Security Team"""


# ==================== SOLUTION GENERATION ====================

SOLUTION_PROMPT = """As TrustPulse AI assisting Mashreq Bank, analyze this crisis and provide a solution:

## Alert Details:
- Type: {alert_type}
- Issue: {issue}
- Severity: {severity}
- Affected Customers: {affected}
- Description: {description}

## Provide:
1. **Immediate Actions** (2-3 bullet points)
2. **Customer Communication** (brief message)
3. **Resolution Steps** (3-4 specific steps)
4. **Prevention Measures** (for future)

Be specific, actionable, and professional. Focus on protecting customers and bank reputation."""


def generate_ai_solution(alert: Dict) -> Optional[Dict]:
    """Generate AI-powered solution for an alert"""
    client = get_client()
    
    scam_details = alert.get("scam_details", {})
    issue_details = alert.get("issue_details", {})
    impact = alert.get("impact", {})
    
    issue = scam_details.get("type") or issue_details.get("type") or "Unknown Issue"
    description = scam_details.get("description") or issue_details.get("description") or "No details available"
    
    if not client:
        return generate_fallback_solution(alert)
    
    prompt = SOLUTION_PROMPT.format(
        alert_type=alert.get("type", "ALERT"),
        issue=issue,
        severity=impact.get("severity_level", "unknown"),
        affected=impact.get("affected_customers", {}).get("potential", "Unknown"),
        description=description
    )
    
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a crisis management AI helping a bank respond to incidents quickly and effectively."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=800,
            temperature=0.7
        )
        
        content = response.choices[0].message.content
        
        return {
            "alert_id": alert.get("id"),
            "generated_at": datetime.now().isoformat(),
            "ai_provider": "OpenAI GPT-4o-mini",
            "solution": content,
            "status": "generated"
        }
        
    except Exception as e:
        print(f"❌ OpenAI solution error: {e}")
        return generate_fallback_solution(alert)


def generate_fallback_solution(alert: Dict) -> Dict:
    """Generate fallback solution when AI is not available"""
    scam_details = alert.get("scam_details", {})
    issue_details = alert.get("issue_details", {})
    
    issue_type = scam_details.get("type") or issue_details.get("type") or "Incident"
    
    return {
        "alert_id": alert.get("id"),
        "generated_at": datetime.now().isoformat(),
        "ai_provider": "Fallback Template",
        "solution": f"""## Immediate Actions
• Alert security team immediately
• Monitor for additional reports
• Prepare customer communications

## Customer Communication
"We are aware of {issue_type} and are taking immediate action to protect you. Please remain vigilant."

## Resolution Steps
1. Investigate the scope of the incident
2. Implement containment measures
3. Notify affected customers
4. Document incident details

## Prevention Measures
• Review security protocols
• Update fraud detection rules
• Enhance customer awareness""",
        "status": "generated_fallback"
    }


# Initialize on import
initialize_openai()
