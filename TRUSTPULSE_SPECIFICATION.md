# TrustPulse - AI Social Signal Intelligence System
## Complete Project Specification Document

---

## 🎯 THE PROBLEM

### Background
Banks operate in an environment where:
- Public sentiment can shift rapidly through social media
- Service disruptions escalate before banks are aware
- Scammers impersonate banks, damaging customer trust
- Traditional monitoring is too slow or too invasive

### Mashreq Bank's Specific Pain Points

**Problem 1: Operational Blindness**
- ATMs fail, payment systems crash, apps malfunction
- IT teams find out hours later through internal monitoring
- By then, hundreds of customers have already complained publicly
- Social media amplifies the issue → reputation damage
- **Gap**: Need real-time external detection system

**Problem 2: Scam Impersonation**
- Fraudsters impersonate Mashreq via SMS, calls, fake websites
- Customers lose money → blame the bank
- Bank finds out only after multiple victim reports
- Slow response = more victims = worse reputation damage
- **Gap**: Need early scam detection + rapid protective response

**Problem 3: Crisis Response Paralysis**
- When issues arise, teams panic about what to say
- PR teams take hours to craft responses
- By the time response is ready, damage is done
- Inconsistent messaging across channels
- **Gap**: Need instant, appropriate response generation

### Challenge Requirements

Must demonstrate solution across at least 2 scenarios:
- ✅ **Service or Incident Signals**: Identify early warning signs of disruption
- ✅ **Fraud or Scam Rumors**: Detect public discussions suggesting fraudulent activity
- ✅ **Executive Insight Briefing**: (Bonus) Summarize key signals for leadership

Must include:
- Signal detection and aggregation logic
- Risk and impact interpretation
- Explainable insights ("why this matters")
- Confidence and uncertainty handling
- Human escalation and review workflows

Must NOT:
- Use live social media platforms
- Scrape real posts
- Use personal data
- Profile individuals
- Automate public responses without approval

---

## 💡 THE SOLUTION: TrustPulse

### Core Concept
**"Your Bank's Early Warning Immune System"**

TrustPulse acts like a biological immune system:
- Constantly monitors for "infections" (crises)
- Detects threats early through distributed "sensors" (social posts)
- Helps produce "antibodies" (protective responses)
- **BUT** always asks the "doctor" (humans) before treating

### System Architecture Overview

```
Synthetic Social Media Posts
         ↓
    Detection Engine
    (Pattern Recognition + Anomaly Detection)
         ↓
    Risk Assessment
    (Impact Calculation + Confidence Scoring)
         ↓
    Response Generator
    (Template-based + Context-aware)
         ↓
    Human Approval Dashboard
    (Review + Edit + Approve/Reject)
         ↓
    Action Execution (if approved)
         ↓
    Outcome Tracking + Learning
```

---

## 🔧 FEATURE 1: "Pulse Monitor"
### Operational Crisis Early Warning System

#### Purpose
Detect service disruptions (ATM failures, payment issues, system outages) by treating customer social posts as distributed sensors across the city—catching problems BEFORE internal systems report them.

#### Scenarios Covered
- **Service or Incident Signals** ✓
- **Executive Insight Briefing** ✓ (feeds dashboard)

---

### Input Specification

**Synthetic Social Media Posts** (you create 25-30 posts):

Example posts for ATM outage scenario:
```
Post 1: "Mashreq ATM at Dubai Mall not dispensing cash 😤 #mashreqbank"
Post 2: "Anyone else having issues with Mashreq ATMs? Card got stuck"
Post 3: "ATM at Business Bay branch is down. Need cash urgently!"
Post 4: "Is it just me or are Mashreq ATMs not working today?"
Post 5: "Dubai Mall Mashreq ATM error code 301. What does that mean?"
... (create 20 more similar variations)
```

**Post Metadata Structure**:
```json
{
  "post_id": "POST001",
  "text": "Mashreq ATM at Dubai Mall not dispensing cash 😤",
  "timestamp": "2026-01-30T09:15:23Z",
  "location": "Dubai Mall",
  "author": "User_Anonymous_001",
  "sentiment": "negative",
  "platform": "Twitter"
}
```

---

### Detection Logic

#### Step 1: Keyword Pattern Matching
```
Target Keywords:
- Issue types: ["ATM", "transfer", "payment", "app crash", "declined", "error"]
- Problem indicators: ["not working", "failed", "stuck", "down", "frozen", "error"]
- Location markers: ["Dubai Mall", "Business Bay", "Sharjah", "Abu Dhabi"]
```

**Algorithm**:
```
For each post:
  1. Check if contains issue_type keywords
  2. Check if contains problem_indicator keywords
  3. Extract location if mentioned
  4. Classify issue category (ATM / Transfer / Payment / App)
```

#### Step 2: Temporal Clustering
```
Define time window: 30 minutes

For each issue type:
  1. Count posts in last 30 minutes
  2. Compare to baseline (normal rate)
  3. Calculate anomaly score = current_rate / baseline_rate
  
If anomaly_score > 5x:
  → Flag as potential incident
```

**Baseline Examples**:
- Normal ATM complaints: 2-3 per hour
- Normal payment issues: 1-2 per hour
- Normal app complaints: 4-5 per hour

#### Step 3: Geographic Clustering
```
For flagged incidents:
  1. Extract all location mentions
  2. Count frequency of each location
  3. Calculate clustering coefficient:
     clustering_score = (most_frequent_location_count / total_posts)
     
If clustering_score > 0.6 (60%):
  → Incident is localized
  → Identify specific branch/ATM
  
If clustering_score < 0.3 (30%):
  → Incident is system-wide
  → Higher severity
```

#### Step 4: Consistency Analysis
```
Check for consistent symptoms:
  1. Extract error messages mentioned
  2. Extract problem descriptions
  3. Calculate similarity score
  
If 70%+ posts describe same symptoms:
  → High confidence this is real
  → Not random unrelated complaints
```

#### Step 5: Confidence Calculation
```
confidence_score = weighted_average([
  temporal_anomaly (weight: 0.3),
  geographic_clustering (weight: 0.25),
  symptom_consistency (weight: 0.25),
  post_volume (weight: 0.2)
])

Confidence Levels:
- 0-40%: Low (monitor only)
- 41-70%: Medium (investigate)
- 71-90%: High (likely real incident)
- 91-100%: Very High (almost certain)
```

---

### Risk Assessment Logic

#### Impact Calculation

**Step 1: Estimate Affected Customers**
```
If incident is localized (specific branch/ATM):
  affected_customers = branch_daily_traffic * time_impacted
  
  Example:
  - Dubai Mall branch: 500 customers/day
  - Incident duration: 2 hours
  - Affected: 500 * (2/24) ≈ 42 customers

If incident is system-wide:
  affected_customers = total_customer_base * usage_rate
  
  Example:
  - 100,000 active customers
  - 10% use service daily
  - Affected: 10,000 customers
```

**Step 2: Calculate Business Impact**
```
Revenue Risk:
  - ATM unavailable: AED 50 per lost transaction * transaction_count
  - Payment failure: AED 200 per failed transaction * transaction_count
  - App crash: Potential account closure * customer_lifetime_value

Reputation Risk:
  - Current complaints: X posts
  - Escalation prediction: X * growth_rate (if unresolved)
  - Media pickup probability: f(post_volume, time_elapsed)
```

**Step 3: Urgency Assessment**
```
Define response windows:
  
CRITICAL (act within 30 min):
  - System-wide outages
  - Security breaches
  - Confidence > 90%

HIGH (act within 1 hour):
  - Localized service failures
  - Growing complaint volume
  - Confidence > 70%

MEDIUM (act within 4 hours):
  - Minor issues
  - Stable complaint volume
  - Confidence 50-70%

LOW (monitor):
  - Isolated complaints
  - Confidence < 50%
```

---

### Output Specification: The Alert Dashboard

#### Alert Card Structure

```
┌─────────────────────────────────────────────────────────┐
│ 🟡 PULSE ALERT: [Issue Type]                            │
├─────────────────────────────────────────────────────────┤
│ 📍 ISSUE DETAILS                                        │
│                                                         │
│ Type: [ATM Malfunction / Payment Failure / App Crash]  │
│ Location: [Specific area or "System-wide"]             │
│ First Signal: [Timestamp]                              │
│ Current Volume: [X] posts in [Y] minutes               │
│ Affected Equipment: [ID if known]                      │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ 🧠 AI REASONING                                         │
│                                                         │
│ Why this was flagged:                                  │
│ ✓ Volume spike: [X]x normal rate                      │
│ ✓ Geographic pattern: [X]% from same location         │
│ ✓ Temporal clustering: All within [X]-min window      │
│ ✓ Consistent symptoms: "[common description]"         │
│ ✓ Historical match: Similar to [past incident]        │
│                                                         │
│ Confidence Score: [89%] ████████░                     │
│ ├─ High: Geographic + temporal clustering             │
│ ├─ Medium: Equipment ID mentioned repeatedly          │
│ └─ Uncertainty: Only [X] min of data                  │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ ⚠️ IMPACT ASSESSMENT                                    │
│                                                         │
│ Current Impact:                                        │
│ ├─ Customers affected: [X] confirmed, [Y] potential   │
│ ├─ Revenue at risk: AED [amount]                      │
│ └─ Reputation risk: [LOW/MEDIUM/HIGH]                 │
│                                                         │
│ Predicted Escalation:                                  │
│ ├─ If unresolved in 1 hour: [X] complaints           │
│ ├─ If unresolved in 2 hours: Media amplification     │
│ └─ If unresolved in 4 hours: [Y]% media pickup       │
│                                                         │
│ Business Recommendation: [Action + timeframe]          │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ 👤 HUMAN DECISION REQUIRED                             │
│                                                         │
│ [✓ VERIFY WITH IT] [📊 MONITOR 30 MIN MORE]          │
│ [🚨 ESCALATE NOW] [❌ FALSE ALARM]                     │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ [View All Posts] [Explain Scoring] [Download Report]  │
└─────────────────────────────────────────────────────────┘
```

#### Detailed Reasoning Panel (Expandable)

When user clicks "Explain Scoring":

```
┌─────────────────────────────────────────────────────────┐
│ 🔍 DETAILED DETECTION BREAKDOWN                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 1. TEMPORAL ANALYSIS                                    │
│    Normal baseline: 2-3 ATM complaints/hour            │
│    Current rate: 23 posts in 15 min = 92/hour         │
│    Anomaly score: 92/2.5 = 36.8x                      │
│    → Contribution to confidence: +35%                  │
│                                                         │
│ 2. GEOGRAPHIC CLUSTERING                                │
│    Total posts: 23                                     │
│    "Dubai Mall" mentions: 15 (65%)                     │
│    "Business Bay" mentions: 5 (22%)                    │
│    Other locations: 3 (13%)                            │
│    Clustering coefficient: 0.65                        │
│    → Contribution to confidence: +25%                  │
│                                                         │
│ 3. SYMPTOM CONSISTENCY                                  │
│    Common phrases:                                      │
│    - "card stuck" (8 posts)                            │
│    - "not dispensing" (6 posts)                        │
│    - "error code" (4 posts)                            │
│    Similarity score: 0.78                              │
│    → Contribution to confidence: +20%                  │
│                                                         │
│ 4. POST VOLUME                                          │
│    23 posts in 15 minutes                              │
│    Independent users: 21 (2 duplicates)                │
│    Volume score: 0.91                                  │
│    → Contribution to confidence: +9%                   │
│                                                         │
│ TOTAL CONFIDENCE: 89%                                   │
│                                                         │
│ UNCERTAINTY FACTORS:                                    │
│ ⚠️ Only 15 minutes of data (prefer 30 min)             │
│ ⚠️ Weekend pattern may differ from weekday baseline    │
│ ✓ Geographic clustering is strong                      │
│ ✓ Multiple independent reporters                       │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 🛡️ FEATURE 2: "Shield & Voice"
### Scam Detection + Auto-Response Generator

#### Purpose
Two-part system:
1. **Shield**: Detect when scammers impersonate Mashreq
2. **Voice**: Auto-generate protective responses (with human approval)

#### Scenarios Covered
- **Fraud or Scam Rumors** ✓
- **Executive Insight Briefing** ✓ (feeds dashboard)

---

### PART A: Scam Detection (The Shield)

#### Input Specification

**Synthetic Social Posts** (create 25-30 posts):

Example posts for phishing scam scenario:
```
Post 1: "Got SMS from 'Mashreq Bank' asking me to verify my account via link 🤔"
Post 2: "Is mashreqbank-verify.com legit? Email says update card details"
Post 3: "Someone called claiming they're from Mashreq fraud dept, wanted my OTP"
Post 4: "Received email from noreply@mashreq-security.ae asking for PIN"
Post 5: "Warning: fake Mashreq website asking for CVV and card number!"
... (create 20 more variations)
```

**Post Structure**:
```json
{
  "post_id": "SCAM001",
  "text": "Got SMS from Mashreq asking for OTP - is this legit?",
  "timestamp": "2026-01-28T14:23:11Z",
  "mentioned_url": "mashreqbank-verify.com",
  "mentioned_phone": "+971-XX-XXXXXX",
  "scam_indicators": ["requests_otp", "suspicious_url"],
  "author": "User_Anonymous_045"
}
```

---

#### Detection Logic

#### Step 1: Red Flag Identification

**Known Red Flags Checklist**:
```
CRITICAL FLAGS (instant 80%+ confidence):
□ Requests OTP/PIN/CVV
□ Non-official domain/URL
□ Urgency language ("within 24 hours", "account will be suspended")
□ Requests to click links for "verification"
□ Asks for full card details

MEDIUM FLAGS (add 20-30% confidence):
□ Grammar/spelling errors
□ Non-standard email addresses
□ Threatening language
□ Promises of prizes/offers
□ Unusual sender names

LOW FLAGS (add 10-15% confidence):
□ Generic greetings ("Dear Customer")
□ Vague subject lines
□ Unexpected contact
```

**Algorithm**:
```
For each post:
  scam_score = 0
  
  1. Check text for critical_flags
     If found: scam_score += 80
  
  2. Check mentioned URLs
     If URL not in official_domains:
       scam_score += 60
  
  3. Check for medium_flags
     For each flag found: scam_score += 25
  
  4. Analyze language patterns
     If urgency_detected: scam_score += 15
     If grammar_errors > 2: scam_score += 10
  
  5. Normalize score to 0-100%
  
  If scam_score > 70%:
    → Flag as scam
```

#### Step 2: Threat Classification

```
Classify scam type:

PHISHING (Email/Website):
  - Indicators: Fake URLs, email requests for info
  - Risk: HIGH (data theft)

VISHING (Phone Call):
  - Indicators: Caller claiming to be from bank
  - Risk: MEDIUM (social engineering)

SMISHING (SMS):
  - Indicators: SMS with links, OTP requests
  - Risk: HIGH (immediate action required from victim)

IMPERSONATION (Social Media):
  - Indicators: Fake bank accounts, direct messages
  - Risk: MEDIUM (reputational damage)
```

#### Step 3: Spread Tracking

```
Track scam evolution:

Day 1: First mention detected
  - Posts: 2
  - Unique reporters: 2
  - Status: EMERGING

Day 2: Growth tracking
  - Posts: 7 (3.5x growth)
  - Unique reporters: 6
  - Status: SPREADING
  
Day 3: Escalation prediction
  - Current growth rate: 3.5x per day
  - Predicted Day 4 posts: 7 * 3.5 = 24 posts
  - Predicted Day 5 posts: 24 * 3.5 = 84 posts
  - Status: CRITICAL (intervention needed)

Calculate R0 (spread rate):
  R0 = (posts_today / posts_yesterday)
  
  If R0 > 2.0: RAPID SPREAD
  If R0 > 5.0: VIRAL
```

#### Step 4: Authenticity Verification

```
Domain/URL Check:
  official_domains = ["mashreqbank.com", "mashreq.ae"]
  
  mentioned_url = extract_url_from_post()
  
  If mentioned_url NOT IN official_domains:
    → URL is suspicious
    → Add evidence: "Non-official domain"
    → Increase confidence by 60%

Phone Number Check:
  official_numbers = ["+971-4-XXX-XXXX", "800-MASHREQ"]
  
  mentioned_phone = extract_phone_from_post()
  
  If mentioned_phone NOT IN official_numbers:
    → Phone is suspicious
    → Add evidence: "Unknown caller ID"
    → Increase confidence by 40%

Email Pattern Check:
  official_patterns = ["@mashreqbank.com", "@mashreq.ae"]
  
  mentioned_email = extract_email_from_post()
  
  If mentioned_email NOT MATCH official_patterns:
    → Email is fraudulent
    → Add evidence: "Fake sender address"
    → Increase confidence by 50%
```

#### Step 5: Confidence Calculation

```
scam_confidence = weighted_average([
  red_flags_score (weight: 0.4),
  domain_verification (weight: 0.3),
  spread_velocity (weight: 0.2),
  historical_similarity (weight: 0.1)
])

Confidence Levels:
- 70-80%: Likely scam (investigate)
- 81-90%: High confidence scam (prepare response)
- 91-100%: Definite scam (immediate action)
```

---

### Output: Scam Alert Dashboard

```
┌─────────────────────────────────────────────────────────┐
│ 🛡️ SCAM DETECTED: Protective Response Required          │
├─────────────────────────────────────────────────────────┤
│ 🚨 THREAT SUMMARY                                       │
│                                                         │
│ Scam Type: Phishing (Fake Website)                     │
│ Threat Level: HIGH ⚠️⚠️⚠️                               │
│ First Detected: Jan 28, 11:30 AM (2 days ago)         │
│ Current Mentions: 7 posts, 23 potential victims        │
│ Spread Rate: 3x growth in 24 hours                     │
│ Estimated Reach: 50+ victims in 48h if no action      │
│                                                         │
│ Scam Details:                                          │
│ ├─ Fake URL: mashreqbank-verify.com (NOT official)    │
│ ├─ Method: Email claiming "security update required"   │
│ ├─ Asks for: Card number, CVV, OTP                    │
│ └─ Confidence: 97% ████████░                          │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ 🧠 AI REASONING                                         │
│                                                         │
│ Why this is classified as a scam:                      │
│ ✓ Domain is NOT Mashreq's (official: mashreqbank.com) │
│ ✓ Requests CVV (Mashreq never asks for this)          │
│ ✓ Urgency language ("verify within 24 hours")         │
│ ✓ 7 customers reporting identical pattern             │
│ ✓ Similar to 2023 ENBD phishing incident              │
│                                                         │
│ Uncertainty Factors:                                   │
│ ⚠️ Only 7 reports (could be more victims not posting) │
│ ⚠️ Website is still live (not taken down yet)         │
│ ✓ Domain verification is definitive                   │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ ⚠️ BUSINESS RISK                                        │
│                                                         │
│ Customer Impact:                                       │
│ ├─ Money loss → Reputation damage                     │
│ ├─ Blame directed at bank → Trust erosion             │
│ └─ Potential regulatory scrutiny                       │
│                                                         │
│ Estimated Damage:                                      │
│ ├─ Current victims: 7-10 estimated                    │
│ ├─ Predicted (48h): 50+ if unchecked                 │
│ ├─ Financial loss per victim: AED 2,000-10,000       │
│ └─ Media attention probability: 25% (if spreads)      │
│                                                         │
│ Recommended Action: Immediate public warning           │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ [🚨 GENERATE PROTECTIVE RESPONSE] ← Click to proceed   │
│                                                         │
│ [View Evidence Posts] [Report to Authorities]          │
└─────────────────────────────────────────────────────────┘
```

---

### PART B: Auto-Response Generator (The Voice)

#### Purpose
When scam is confirmed (>70% confidence), system auto-generates:
1. Public warning (social media post)
2. Customer email (protective notification)
3. Internal security brief (for staff)

**All require human approval before posting**

---

#### Response Generation Logic

#### Template Selection Algorithm

```
Step 1: Identify scam characteristics
  - Type: [Phishing / Vishing / Smishing]
  - Severity: [LOW / MEDIUM / HIGH]
  - Target: [Card details / OTP / Personal info]

Step 2: Select base template
  templates = {
    "phishing_high": template_phishing_critical,
    "phishing_medium": template_phishing_standard,
    "vishing_high": template_vishing_critical,
    "smishing_high": template_smishing_critical
  }
  
  selected_template = templates[f"{scam_type}_{severity}"]

Step 3: Customize template
  - Insert specific scam details (fake URL, phone number)
  - Add relevant warning points
  - Adjust tone based on urgency

Step 4: Generate variations
  - Formal version (for official channels)
  - Casual version (for social media)
  - Detailed version (for email)
```

---

#### Output: Response Generation Dashboard

```
┌─────────────────────────────────────────────────────────┐
│ 🤖 AI-GENERATED RESPONSE PACKAGE                        │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 📱 OPTION 1: Public Warning (Social Media Post)         │
│                                                         │
│ ┌───────────────────────────────────────────────────┐ │
│ │                                                   │ │
│ │ ⚠️ SCAM ALERT                                     │ │
│ │                                                   │ │
│ │ We've been made aware of fraudulent emails/SMS   │ │
│ │ asking customers to verify accounts via fake     │ │
│ │ websites.                                        │ │
│ │                                                   │ │
│ │ 🔒 Remember: Mashreq will NEVER:                 │ │
│ │ • Ask for your CVV, PIN, or OTP                  │ │
│ │ • Send links requesting card details             │ │
│ │ • Demand urgent account verification             │ │
│ │                                                   │ │
│ │ Official website: mashreqbank.com only           │ │
│ │                                                   │ │
│ │ If you receive suspicious messages, do NOT       │ │
│ │ click links. Report to: [email protected]          │ │
│ │                                                   │ │
│ │ Stay safe! 🛡️                                    │ │
│ │                                                   │ │
│ └───────────────────────────────────────────────────┘ │
│                                                         │
│ Character count: 387 / 500 ✓                           │
│ Tone: Professional, Protective                         │
│ Language: Clear, Non-technical                         │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ 🧠 GENERATION REASONING                                 │
│                                                         │
│ Why this structure was chosen:                         │
│                                                         │
│ Sentence 1: "We've been made aware..."                 │
│ ├─ Acknowledges issue (builds trust)                  │
│ ├─ Shows proactive monitoring                         │
│ └─ Sets protective tone                               │
│                                                         │
│ "NEVER" List:                                          │
│ ├─ Educational (teaches red flags)                    │
│ ├─ Specific (actionable information)                  │
│ ├─ Addresses actual scam tactics used                 │
│ └─ Based on: UAE Central Bank guidelines              │
│                                                         │
│ "Official website" line:                               │
│ ├─ Provides safe alternative                          │
│ ├─ Reinforces legitimate channel                      │
│ └─ Prevents confusion                                  │
│                                                         │
│ "Do NOT click" instruction:                            │
│ ├─ Clear call-to-action                               │
│ ├─ Prevents immediate harm                            │
│ └─ Urgent but not panicked                            │
│                                                         │
│ Tone Analysis:                                         │
│ ✓ Protective without causing panic                    │
│ ✓ Professional but warm                               │
│ ✓ Clear instructions without jargon                   │
│ ✓ Culturally appropriate for UAE audience             │
│                                                         │
│ Historical Reference:                                  │
│ Based on 2023 HSBC phishing response (89% effective)  │
│ Similar warning by Emirates NBD (76% positive reach)  │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ 📊 EFFECTIVENESS PREDICTION                             │
│                                                         │
│ Predicted Impact:                                      │
│ ├─ Customer awareness: 85% ████████░                  │
│ ├─ Scam containment: 78% ███████░░                    │
│ └─ Reputation protection: 82% ████████░               │
│                                                         │
│ Overall Effectiveness: 84% ████████░                   │
│                                                         │
│ Risk Assessment:                                       │
│ ✅ SAFE ELEMENTS:                                       │
│ - No false promises                                    │
│ - No blame deflection                                  │
│ - No technical jargon                                  │
│ - Culturally appropriate                               │
│                                                         │
│ ⚠️ POTENTIAL RISKS:                                    │
│ - Might cause slight anxiety (acceptable trade-off)   │
│ - Some customers may ignore warnings                   │
│ - Scammers may evolve tactics in response              │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 📧 OPTION 2: Customer Email (Detailed Protection)       │
│                                                         │
│ Subject: "Important Security Alert - Protect Your      │
│          Account"                                      │
│                                                         │
│ Dear Valued Customer,                                  │
│                                                         │
│ We want to alert you to a phishing campaign currently │
│ targeting Mashreq customers through fraudulent emails │
│ and text messages.                                     │
│                                                         │
│ The scam involves fake websites that closely          │
│ resemble our official site, requesting sensitive      │
│ information such as card numbers, CVV codes, and OTPs.│
│                                                         │
│ Please remember:                                       │
│ • Mashreq will never ask for your CVV or PIN         │
│ • We will never send links asking for card details    │
│ • Our only official website is mashreqbank.com        │
│                                                         │
│ If you receive any suspicious communication:          │
│ 1. Do not click any links                             │
│ 2. Do not share personal information                  │
│ 3. Forward the message to [email protected]          │
│                                                         │
│ Your security is our priority.                         │
│                                                         │
│ Best regards,                                          │
│ Mashreq Bank Security Team                            │
│                                                         │
│ [Button: Report Suspicious Activity]                  │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 📋 OPTION 3: Internal Security Brief                    │
│                                                         │
│ FOR: Fraud Department, Customer Service Team          │
│ RE: Active phishing campaign - customer handling      │
│                                                         │
│ SITUATION:                                             │
│ Fraudulent phishing campaign detected using fake      │
│ website "mashreqbank-verify.com" to steal customer    │
│ card details and OTPs.                                │
│                                                         │
│ CUSTOMER IMPACT:                                       │
│ 7-10 customers confirmed affected. Expect increase    │
│ in fraud-related inquiries over next 48 hours.        │
│                                                         │
│ ACTION REQUIRED:                                       │
│ 1. Flag any customer calls about suspicious emails    │
│ 2. Verify no legitimate bank communication sent       │
│ 3. Guide customers to report: [email protected]           │
│ 4. Escalate immediate fraud cases to security team    │
│                                                         │
│ TALKING POINTS:                                        │
│ - "We're aware of this scam and taking action"        │
│ - "Mashreq never asks for CVV/PIN via email/SMS"     │
│ - "Your account is safe if you didn't share info"    │
│ - "We've reported to authorities"                     │
│                                                         │
│ TONE GUIDANCE:                                         │
│ Stay calm, reassuring, and professional. Do not       │
│ cause panic. Emphasize proactive protection.          │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ 👤 YOUR DECISION REQUIRED                              │
│                                                         │
│ [✓ APPROVE ALL] → Post + Send + Distribute            │
│   └─ Logged as: Approved by [Your Name] [Timestamp]  │
│                                                         │
│ [✏️ EDIT FIRST] → Modify AI suggestions                │
│   └─ AI will explain impact of your edits            │
│                                                         │
│ [📊 SEE ALTERNATIVES] → View formal/casual versions    │
│   └─ More conservative OR more urgent options         │
│                                                         │
│ [🚨 ESCALATE TO LEGAL] → Senior/Legal review          │
│   └─ Forward full context package to VP               │
│                                                         │
│ [❌ REJECT - NOT A SCAM] → Mark as false positive      │
│   └─ AI will learn from this feedback                │
│                                                         │
│ Your decision will be logged in audit trail.          │
│ All stakeholders will be notified of action taken.    │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ [View Scam Evidence] [Download Full Report]           │
│ [Generate Alternative Versions] [Report to Authorities]│
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 📊 EXECUTIVE DASHBOARD
### Unified View for Leadership

#### Purpose
Aggregates signals from both features into a single executive-level briefing that serves as the "Executive Insight Briefing" scenario.

---

### Dashboard Layout

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  TrustPulse - Executive Dashboard                      │
│  Last Updated: Jan 30, 2026 - 10:47 AM                │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  TODAY'S PULSE: 🟡 CAUTION                             │
│                                                         │
│  ████████████████████████░░░░░░  68%                   │
│  Brand Health Score: 68/100 (↓ 8 points from yesterday)│
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  🚨 ACTIVE ALERTS: 2                                    │
│                                                         │
│  ┌─────────────────────────────────────────────────┐  │
│  │ 🟡 ATM Issue - Dubai                            │  │
│  │ Status: Monitoring                              │  │
│  │ Confidence: 89%                                 │  │
│  │ Impact: 500 customers                           │  │
│  │ Action Needed: [Verify with IT]                │  │
│  └─────────────────────────────────────────────────┘  │
│                                                         │
│  ┌─────────────────────────────────────────────────┐  │
│  │ 🔴 Phishing Scam                                │  │
│  │ Status: Response Ready                          │  │
│  │ Confidence: 97%                                 │  │
│  │ Impact: 50+ potential victims                   │  │
│  │ Action Needed: [Approve Public Warning]        │  │
│  └─────────────────────────────────────────────────┘  │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  📊 SENTIMENT OVERVIEW (Last 24 Hours)                  │
│                                                         │
│  Positive: ███████░░░ 68% (↓ 5%)                      │
│  Neutral:  ████░░░░░░ 23% (↑ 2%)                      │
│  Negative: ██░░░░░░░░  9% (↑ 3%)                      │
│                                                         │
│  Top Sentiment Drivers:                                │
│  1. ATM complaints (Dubai area)                        │
│  2. App UI updates (positive feedback)                 │
│  3. Customer service wait times                        │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ⚠️ REQUIRES YOUR ATTENTION:                            │
│                                                         │
│  1. Scam Warning - Awaiting Approval                   │
│     Risk: HIGH | Time Sensitive: YES                   │
│     [Review Now →]                                     │
│                                                         │
│  2. ATM Technician Dispatch Decision                   │
│     Risk: MEDIUM | Time Sensitive: 1 hour window       │
│     [Review Now →]                                     │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  📈 PERFORMANCE (Past 24 Hours)                         │
│                                                         │
│  Issues Detected: 5                                    │
│  ├─ Resolved: 3 ✓                                     │
│  ├─ Monitoring: 2 ⏳                                   │
│  └─ False Alarms: 0                                    │
│                                                         │
│  Average Response Time: 23 minutes                     │
│  Industry Average: 4.5 hours                           │
│  ↑ You're 11.7x faster than industry                   │
│                                                         │
│  Crisis Prevention Rate: 100%                          │
│  (All detected issues contained before escalation)     │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  [View Detailed Reports] [Download Summary]            │
│  [Configure Alerts] [System Settings]                  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 🛡️ RESPONSIBLE AI IMPLEMENTATION

### Core Principles

#### 1. Transparency (Always Visible)

**Every Output Must Include**:
```
Confidence Score:
- Visual: Progress bar (█████████░ 89%)
- Numeric: Percentage (89%)
- Breakdown: What contributes to this score

Reasoning Explanation:
- "Why this was flagged": Step-by-step logic
- "What evidence supports this": Links to data
- "What could be wrong": Uncertainty factors

Source Attribution:
- "Based on X posts from Y locations in Z timeframe"
- "View All Source Posts" button
- Raw data access available
```

#### 2. Human Control (Non-Negotiable)

**No Automated Actions**:
```
Human-in-the-Loop Requirements:

1. Detection Phase:
   - AI detects → Human verifies
   - Buttons: [Verify] [False Alarm] [Need More Info]

2. Response Phase:
   - AI generates → Human reviews → Human approves
   - Options: [Approve] [Edit] [Reject] [Escalate]

3. Execution Phase:
   - Human clicks "Post Now"
   - System logs: Who, What, When, Why
   - Audit trail created

4. Override Power:
   - Humans can reject any AI suggestion
   - No penalties for cautious decisions
   - System learns from human feedback
```

**Approval Workflow**:
```
┌─────────────────────────────────────┐
│ AI RECOMMENDATION                   │
│                                     │
│ Issue: [Details]                    │
│ Confidence: [Score]                 │
│ Suggested Action: [Action]          │
│                                     │
├─────────────────────────────────────┤
│ YOUR DECISION:                      │
│                                     │
│ [ ] Approve                         │
│ [ ] Edit First                      │
│ [ ] Reject                          │
│ [ ] Escalate to Senior              │
│                                     │
│ Reason (optional):                  │
│ [_________________________________] │
│                                     │
│ [SUBMIT DECISION]                   │
│                                     │
│ This action will be logged as:      │
│ Decided by: [Your Name]             │
│ At: [Timestamp]                     │
│ Authority Level: [Your Role]        │
└─────────────────────────────────────┘
```

#### 3. Safety Guardrails (Hard-Coded)

**System-Level Restrictions** (Cannot be overridden by AI):

```python
# Hard-coded safety rules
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

# Confidence thresholds for escalation
ESCALATION_RULES = {
    "confidence < 50%": "flag_for_monitoring_only",
    "confidence 50-70%": "recommend_investigation",
    "confidence 70-90%": "recommend_action_with_approval",
    "confidence > 90%": "high_priority_requires_senior_review"
}

# Automated checks before any output
def validate_output(alert):
    assert alert.has_confidence_score()
    assert alert.has_reasoning()
    assert alert.requires_human_approval()
    assert not alert.contains_personal_data()
    assert not alert.makes_promises()
    return True
```

#### 4. Audit Trail (Full Accountability)

**What Gets Logged**:
```
Audit Log Entry Structure:

{
  "event_id": "EVT_2026_01_30_001",
  "timestamp": "2026-01-30T09:15:23Z",
  
  "detection": {
    "issue_type": "ATM_malfunction",
    "confidence": 0.89,
    "evidence": ["POST001", "POST002", ...],
    "reasoning": "15x volume spike + geographic clustering",
    "ai_version": "v1.2.3"
  },
  
  "recommendation": {
    "suggested_action": "notify_IT_team",
    "urgency": "high",
    "predicted_impact": "500_customers_affected"
  },
  
  "human_decision": {
    "decided_by": "manager_sarah_k",
    "decision": "approved",
    "timestamp": "2026-01-30T09:18:45Z",
    "reason": "Verified with IT, ATM actually down",
    "edit_made": false
  },
  
  "outcome": {
    "action_taken": "IT_notified_technician_dispatched",
    "resolution_time": "47_minutes",
    "escalation_prevented": true,
    "customer_sentiment": "improved_from_negative_to_neutral"
  },
  
  "learning": {
    "ai_accuracy": "correct_detection",
    "response_effectiveness": 0.91,
    "adjustments_made": "none_needed"
  }
}
```

**Audit Dashboard**:
```
┌─────────────────────────────────────────────────────────┐
│ 📋 AUDIT TRAIL                                          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Jan 30, 09:15 AM - ATM Malfunction Alert               │
│ ├─ AI Detected: 89% confidence                         │
│ ├─ Manager Sarah K. approved at 09:18 AM              │
│ ├─ Action: IT notified, technician dispatched         │
│ ├─ Outcome: Resolved in 47 min, escalation prevented │
│ └─ [View Full Details]                                 │
│                                                         │
│ Jan 30, 08:42 AM - Scam Warning Posted                │
│ ├─ AI Detected: 97% confidence                         │
│ ├─ VP Ahmed R. approved after edit at 08:50 AM       │
│ ├─ Edit: Changed tone to be more reassuring          │
│ ├─ Action: Public warning posted + emails sent        │
│ ├─ Outcome: Scam spread contained, 84% effectiveness  │
│ └─ [View Full Details]                                 │
│                                                         │
│ Jan 29, 05:23 PM - Payment Issue (False Alarm)        │
│ ├─ AI Detected: 62% confidence                         │
│ ├─ Manager John M. rejected at 05:30 PM               │
│ ├─ Reason: "Posts were about competitor's service"    │
│ ├─ Action: None taken                                  │
│ ├─ Learning: AI adjusted keyword sensitivity          │
│ └─ [View Full Details]                                 │
│                                                         │
│ [Export Full Audit Log] [Filter by Date] [Search]     │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

#### 5. Continuous Learning (With Oversight)

**Learning Loop**:
```
After Each Incident:

1. TRACK OUTCOME
   - Was AI detection correct?
   - Was recommended action appropriate?
   - Did response work as predicted?
   - What was customer reaction?

2. CALCULATE METRICS
   - Detection accuracy: (correct / total detections)
   - Response effectiveness: sentiment_improvement
   - False positive rate: (false alarms / total alerts)
   - Response time: (action_taken - first_detected)

3. IDENTIFY IMPROVEMENTS
   If detection_accuracy < 80%:
     → Adjust confidence thresholds
     → Refine keyword patterns
   
   If false_positive_rate > 10%:
     → Increase evidence requirements
     → Tighten clustering criteria
   
   If response_effectiveness < 70%:
     → Update response templates
     → Adjust tone guidelines

4. PROPOSE UPDATES
   Generate update report:
   - What changed
   - Why it changed
   - Expected improvement
   - Rollback plan

5. HUMAN APPROVAL REQUIRED
   System Admin reviews proposed updates
   Options:
   [ ] Approve changes
   [ ] Approve with modifications
   [ ] Reject (keep current version)
   
   Changes logged in version control

6. MONITOR NEW VERSION
   Track performance for 7 days
   Compare to previous version
   Rollback if performance degrades
```

**Learning Transparency Dashboard**:
```
┌─────────────────────────────────────────────────────────┐
│ 🧠 SYSTEM LEARNING REPORT                               │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Current Version: v1.2.3 (deployed Jan 25, 2026)        │
│ Previous Version: v1.2.2                                │
│                                                         │
│ WHAT CHANGED:                                           │
│ ├─ Adjusted ATM detection threshold: 5x → 7x          │
│ ├─ Added "payment failure" keyword cluster            │
│ └─ Updated scam response template (more reassuring)    │
│                                                         │
│ WHY IT CHANGED:                                         │
│ ├─ False positive rate was 12% (target: <10%)         │
│ ├─ Payment issues were being missed                    │
│ └─ Customer feedback: responses felt too corporate     │
│                                                         │
│ PERFORMANCE COMPARISON (Last 7 Days):                   │
│                                                         │
│ Detection Accuracy:                                     │
│ v1.2.2: 83% ████████░░                                 │
│ v1.2.3: 91% █████████░  ↑ 8%                          │
│                                                         │
│ False Positive Rate:                                    │
│ v1.2.2: 12% ████░░░░░░                                 │
│ v1.2.3: 7%  ███░░░░░░░  ↓ 5%                          │
│                                                         │
│ Response Effectiveness:                                 │
│ v1.2.2: 78% ███████░░░                                 │
│ v1.2.3: 86% ████████░░  ↑ 8%                          │
│                                                         │
│ RECOMMENDATION: Continue with v1.2.3                    │
│ All metrics improved. No rollback needed.               │
│                                                         │
│ NEXT REVIEW: Feb 1, 2026                               │
│                                                         │
│ [View Detailed Metrics] [Download Report]              │
│ [Rollback to v1.2.2] [Propose New Changes]            │
│                                                         │
└─────────────────────────────────────────────────────────┘
```


### 10-Minute Live Pitch Structure

#### Slide 1: The Problem (1 min)
- Banks are blind to crises until too late
- ATMs fail, scams spread, reputation suffers
- Traditional monitoring is slow and invasive

#### Slide 2: Our Solution - TrustPulse (30 sec)
- Early warning immune system
- Detects + Generates responses
- Always human-controlled

#### Slide 3: Live Demo - Feature 1 (2 min)
- Show ATM detection in real-time
- Walk through reasoning
- Highlight speed advantage

#### Slide 4: Live Demo - Feature 2 (2 min)
- Show scam detection
- **THE WOW MOMENT**: Response auto-generation
- Show effectiveness prediction

#### Slide 5: Responsible AI (1.5 min)
- Confidence scoring
- Human-in-the-loop
- Audit trails
- Safety guardrails

#### Slide 6: Technical Architecture (1 min)
- Simple, realistic implementation
- No complex ML required
- Scalable and maintainable

#### Slide 7: Business Impact (1 min)
- Time saved: 11.7x faster than industry
- Cost saved: Prevent escalation
- Trust protected: 100% crisis prevention rate

#### Slide 8: Q&A (1 min)
- Ready for questions

---

## 📦 DELIVERABLES CHECKLIST

### GitHub Repository Structure
```
trustpulse/
├── README.md (comprehensive documentation)
├── requirements.txt (dependencies)
├── .gitignore
│
├── app/
│   ├── backend/
│   │   ├── app.py (Flask server)
│   │   ├── detection.py (Feature 1 logic)
│   │   ├── scam_detection.py (Feature 2A logic)
│   │   ├── response_generator.py (Feature 2B logic)
│   │   └── utils.py (helper functions)
│   │
│   └── frontend/
│       ├── public/
│       ├── src/
│       │   ├── components/
│       │   │   ├── PulseMonitor.jsx
│       │   │   ├── ScamShield.jsx
│       │   │   ├── ResponseGenerator.jsx
│       │   │   └── Dashboard.jsx
│       │   ├── App.jsx
│       │   └── index.js
│       └── package.json
│
├── data/
│   ├── synthetic_posts_atm.json (25-30 posts)
│   ├── synthetic_posts_scam.json (25-30 posts)
│   └── config.json (thresholds, templates)
│
├── docs/
    ├── SPECIFICATION.md (this document)
    ├── ARCHITECTURE.md (technical details)
   


    
```

### Submission Items
- [ ] GitHub repo with complete code
- [ ] 2-minute explanation video
- [ ] README with:
  - Problem statement
  - Solution overview
  - How to run locally
  - Demo instructions
- [ ] Live demo preparation
- [ ] 10-minute pitch deck

---

## 🚀 BUILD ROADMAP

### Phase 1: Setup (30 min)
1. Create project structure
2. Initialize frontend (React)
3. Initialize backend (Flask)
4. Create synthetic data files

### Phase 2: Feature 1 - Pulse Monitor (3 hours)
1. Implement detection logic
2. Build risk assessment
3. Create alert dashboard UI
4. Add reasoning display
5. Implement confidence scoring

### Phase 3: Feature 2 - Shield & Voice (4 hours)
1. Implement scam detection
2. Create response templates
3. Build response generator
4. Design approval workflow UI
5. Add editing capability

### Phase 4: Integration (2 hours)
1. Connect frontend to backend
2. Build executive dashboard
3. Implement audit logging
4. Add safety guardrails

### Phase 5: Polish & Demo (3 hours)
1. Refine UI/UX
2. Test all workflows
3. Record 2-minute video
4. Prepare pitch deck
5. Write documentation

---

## 🎯 SUCCESS CRITERIA

### Must Have (Non-Negotiable)
✅ Covers at least 2 required scenarios
✅ Shows signal detection + aggregation
✅ Includes risk interpretation
✅ Has explainable insights
✅ Displays confidence scores
✅ Requires human approval
✅ Has audit trail
✅ Works with synthetic data only

### Nice to Have (Bonus Points)
⭐ Covers 3+ scenarios
⭐ Response auto-generation feature
⭐ Executive dashboard
⭐ Beautiful UI/UX
⭐ Learning capability demonstration
⭐ Multi-language support mockup

### Judging Impact
- **Relevance**: Solves real Mashreq problems ✓
- **Interpretation Quality**: Deep reasoning + impact ✓
- **Explainability**: Full transparency ✓
- **Governance**: Strong responsible AI ✓
- **Presentation**: Clear, compelling demo ✓

---

## 💡 FINAL NOTES

### What Makes This Win
1. **Unique "magic"**: Response auto-generation
2. **Actually useful**: Mashreq could deploy Monday
3. **Realistic**: Buildable in 48 hours
4. **Responsible**: Every requirement covered
5. **Memorable**: Immune system metaphor + wow factor

### Key Differentiators
- Most teams: "Here's the problem"
- Your team: "Here's the problem AND the solution"

### Pitch One-Liner
> "TrustPulse detects bank crises 45 minutes before traditional systems, then instantly generates the perfect protective response—but only acts with human approval, full transparency, and complete auditability."

---

**Build this. Win this. Good luck! 🚀**
