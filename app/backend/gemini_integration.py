"""
TrustPulse - Gemini AI Integration
Uses Google's Gemini API for intelligent response generation
"""

import os
import google.generativeai as genai
from typing import Dict, Optional
from datetime import datetime

# Configure Gemini
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")

# Initialize Gemini model
_model = None
GEMINI_AVAILABLE = False

def initialize_gemini(api_key: str = None) -> bool:
    """Initialize Gemini with API key"""
    global _model, GEMINI_AVAILABLE, GEMINI_API_KEY
    
    key = api_key or GEMINI_API_KEY
    
    if not key:
        print("⚠️ Gemini API key not found. Set GEMINI_API_KEY environment variable.")
        GEMINI_AVAILABLE = False
        return False
    
    try:
        genai.configure(api_key=key)
        # Try different model names for compatibility
        try:
            _model = genai.GenerativeModel('gemini-1.5-flash')
            print("✅ Gemini AI initialized with gemini-1.5-flash")
        except:
            _model = genai.GenerativeModel('gemini-pro')
            print("✅ Gemini AI initialized with gemini-pro")
        GEMINI_AVAILABLE = True
        return True
    except Exception as e:
        print(f"❌ Failed to initialize Gemini: {e}")
        GEMINI_AVAILABLE = False
        return False


def get_model():
    """Get or initialize the Gemini model"""
    global _model, GEMINI_AVAILABLE
    
    if _model is None:
        initialize_gemini()
    
    return _model if GEMINI_AVAILABLE else None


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
    Generate AI-powered response using Gemini
    Returns structured response package
    """
    model = get_model()
    
    if not model:
        return None
    
    # Extract details from alert
    scam_type = scam_alert.get("scam_details", {}).get("type", "Phishing")
    threat_level = scam_alert.get("scam_details", {}).get("threat_level", "HIGH")
    suspicious_urls = scam_alert.get("scam_details", {}).get("suspicious_urls", [])
    victim_count = scam_alert.get("damage_assessment", {}).get("current_victims", 0)
    red_flags = scam_alert.get("scam_details", {}).get("red_flags", [])
    
    # Build prompt
    prompt = RESPONSE_PROMPT_TEMPLATE.format(
        scam_type=scam_type,
        threat_level=threat_level,
        suspicious_urls=", ".join(suspicious_urls) if suspicious_urls else "None detected",
        victim_count=victim_count,
        red_flags=", ".join(red_flags[:5]) if red_flags else "Various indicators"
    )
    
    try:
        response = model.generate_content(prompt)
        generated_text = response.text
        
        # Parse the response into sections
        parsed = parse_gemini_response(generated_text)
        
        return {
            "generated_by": "Gemini AI",
            "model": "gemini-1.5-flash",
            "timestamp": datetime.now().isoformat(),
            "responses": parsed,
            "raw_response": generated_text,
            "prompt_used": prompt[:500] + "..."  # Truncate for logging
        }
        
    except Exception as e:
        import traceback
        print(f"❌ Gemini generation failed: {e}")
        print(f"Full error: {traceback.format_exc()}")
        return None


def parse_gemini_response(text: str) -> Dict:
    """Parse Gemini response into structured format"""
    result = {
        "social_media": {
            "title": "Social Media Post",
            "content": "",
            "extracted": False
        },
        "email": {
            "title": "Customer Email",
            "subject": "",
            "content": "",
            "extracted": False
        },
        "internal": {
            "title": "Internal Briefing",
            "content": "",
            "extracted": False
        }
    }
    
    # Try to extract social media section
    if "SOCIAL MEDIA" in text.upper() or "TWITTER" in text.upper():
        lines = text.split("\n")
        in_social = False
        social_content = []
        
        for line in lines:
            if "SOCIAL MEDIA" in line.upper() or "TWITTER" in line.upper():
                in_social = True
                continue
            if in_social:
                if "EMAIL" in line.upper() or "###" in line:
                    break
                if line.strip():
                    social_content.append(line.strip())
        
        if social_content:
            result["social_media"]["content"] = "\n".join(social_content[:3])
            result["social_media"]["extracted"] = True
    
    # Try to extract email section
    if "EMAIL" in text.upper() or "CUSTOMER EMAIL" in text.upper():
        lines = text.split("\n")
        in_email = False
        email_content = []
        
        for line in lines:
            if "EMAIL" in line.upper() and "CUSTOMER" in line.upper():
                in_email = True
                continue
            if "Subject:" in line or "SUBJECT:" in line:
                result["email"]["subject"] = line.replace("Subject:", "").replace("SUBJECT:", "").strip()
                continue
            if in_email:
                if "INTERNAL" in line.upper() or "###" in line:
                    break
                if line.strip():
                    email_content.append(line.strip())
        
        if email_content:
            result["email"]["content"] = "\n".join(email_content[:10])
            result["email"]["extracted"] = True
    
    # Try to extract internal briefing
    if "INTERNAL" in text.upper() or "BRIEFING" in text.upper():
        lines = text.split("\n")
        in_internal = False
        internal_content = []
        
        for line in lines:
            if "INTERNAL" in line.upper():
                in_internal = True
                continue
            if in_internal:
                if line.strip():
                    internal_content.append(line.strip())
        
        if internal_content:
            result["internal"]["content"] = "\n".join(internal_content[:15])
            result["internal"]["extracted"] = True
    
    # Fallback: if nothing extracted, use full text
    if not any(v["extracted"] for v in result.values()):
        result["social_media"]["content"] = text[:280]
        result["email"]["content"] = text
        result["internal"]["content"] = text
    
    return result


# ==================== CRISIS ANALYSIS ====================

CRISIS_ANALYSIS_PROMPT = """You are TrustPulse AI, analyzing social media posts for a potential banking crisis.

## Posts to Analyze:
{posts_text}

## Analyze and provide:
1. **Crisis Type**: What kind of issue is this? (ATM failure, payment issue, app outage, etc.)
2. **Severity**: LOW / MEDIUM / HIGH / CRITICAL
3. **Geographic Pattern**: Is this localized or widespread?
4. **Root Cause Hypothesis**: What might be causing this?
5. **Recommended Actions**: Top 3 immediate steps

Be concise and actionable.
"""

def analyze_crisis_with_ai(posts: list) -> Optional[Dict]:
    """
    Use Gemini to analyze posts for crisis patterns
    Returns AI-generated insights
    """
    model = get_model()
    
    if not model:
        return None
    
    # Format posts for analysis
    posts_text = "\n".join([
        f"- [{p.get('timestamp', 'unknown')}] {p.get('text', '')}"
        for p in posts[:15]  # Limit to 15 posts
    ])
    
    prompt = CRISIS_ANALYSIS_PROMPT.format(posts_text=posts_text)
    
    try:
        response = model.generate_content(prompt)
        
        return {
            "ai_analysis": response.text,
            "generated_by": "Gemini AI",
            "timestamp": datetime.now().isoformat(),
            "posts_analyzed": len(posts[:15])
        }
        
    except Exception as e:
        print(f"❌ Gemini analysis failed: {e}")
        return None


# ==================== SETUP ENDPOINT ====================

def set_api_key(key: str) -> Dict:
    """Set API key at runtime"""
    global GEMINI_API_KEY
    GEMINI_API_KEY = key
    success = initialize_gemini(key)
    
    return {
        "success": success,
        "message": "Gemini initialized successfully" if success else "Failed to initialize Gemini"
    }


# Try to initialize on import
initialize_gemini()
