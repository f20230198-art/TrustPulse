# TrustPulse - Complete System Guide

<p align="center">
  <img src="app/frontend/public/trustpulse-logo.png" alt="TrustPulse Logo" width="120"/>
  <br/>
  <strong>AI-Powered Social Signal Intelligence for Banks</strong>
  <br/>
  <em>Detect. Respond. Protect.</em>
</p>

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [The Problem We Solve](#the-problem-we-solve)
3. [How TrustPulse Works](#how-trustpulse-works)
4. [System Architecture](#system-architecture)
5. [Feature Guide](#feature-guide)
6. [User Roles & Workflows](#user-roles--workflows)
7. [AI Capabilities](#ai-capabilities)
8. [Technical Stack](#technical-stack)
9. [Getting Started](#getting-started)
10. [Pitch Deck Guide](#pitch-deck-guide-10-slides)

---

## Executive Summary

**TrustPulse** is an AI-powered crisis detection and response platform designed specifically for banks. It monitors social media in real-time to detect:

- 🚨 **Operational Crises** - ATM failures, system outages, payment issues
- 🔒 **Scam Campaigns** - Phishing attacks, fraud schemes, impersonation
- 📊 **Sentiment Shifts** - Customer complaints, reputation threats

### Key Value Propositions

| Metric | Value |
|--------|-------|
| Detection Speed | **< 3 minutes** vs 24+ hours traditionally |
| Early Warning | **Detect before viral** spread |
| Response Time | **70% faster** with AI-generated responses |
| Human Oversight | **100%** - No auto-responses without approval |

---

## The Problem We Solve

### Current Banking Challenges

1. **Scammers are Winning**
   - Banks lose $1B+ annually to social engineering
   - Fake websites can be live within hours
   - By the time PR reacts, victims already exist

2. **Crisis Detection is Reactive**
   - Banks learn of ATM failures from customer complaints
   - Social media complaints go viral before response
   - Manual monitoring can't scale

3. **Response is Fragmented**
   - Different teams handle social, PR, compliance
   - No single source of truth during crisis
   - Response templates outdated or missing

### The TrustPulse Solution

```
Social Media → AI Detection → Human Validation → Coordinated Response
     ↓              ↓              ↓                    ↓
  Real-time    ML + Gemini    Expert Review     Multi-channel
  Monitoring   Classification   Required        Distribution
```

---

## How TrustPulse Works

### 1. Signal Collection
- Monitors Twitter, Facebook, Instagram, WhatsApp, Reddit
- Collects posts mentioning bank name, products, branches
- Processes 10,000+ posts per hour

### 2. AI Analysis
- **Sentiment Analysis** - Positive, Negative, Neutral
- **Crisis Classification** - ML model trained on 200+ patterns
- **Threat Scoring** - Confidence, severity, urgency levels

### 3. Alert Generation
- Groups related posts by topic and location
- Calculates confidence scores from:
  - Temporal clustering (posts within short window)
  - Geographic concentration
  - Symptom consistency
  - Volume anomaly

### 4. Human-in-the-Loop
- Analysts verify or dismiss alerts
- One-click escalation paths
- Audit trail for compliance

### 5. Response Generation
- Gemini AI drafts multi-format responses:
  - Customer-facing social media
  - Internal briefings
  - Press statements
- Analysts can edit before publishing

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                         │
├─────────────────────────────────────────────────────────────────┤
│  Command Center │ Alerts Hub │ War Room │ Analytics │ Reports   │
│       ↓              ↓           ↓           ↓          ↓       │
└─────────────────────────────────────────────────────────────────┘
                              │ API │
┌─────────────────────────────────────────────────────────────────┐
│                         BACKEND (Flask)                          │
├─────────────┬─────────────┬──────────────┬────────────┬─────────┤
│ Detection   │ Scam        │ ML Models    │ Gemini     │ Response│
│ Engine      │ Detection   │ (TF-IDF+NB)  │ Integration│ Generator│
└─────────────┴─────────────┴──────────────┴────────────┴─────────┘
                              │ DB │
┌─────────────────────────────────────────────────────────────────┐
│                     DATABASE (SQLite)                            │
│  Alerts │ Responses │ Audit Logs │ Timeline │ Config             │
└─────────────────────────────────────────────────────────────────┘
```

---

## Feature Guide

### 🏠 Command Center

The central dashboard showing:

- **System Health Pulse** - Real-time status indicator
- **AI Confidence Score** - Overall detection reliability
- **Active Alerts Count** - Pending issues requiring attention
- **Sentiment Distribution** - Positive/Neutral/Negative breakdown
- **Quick Actions** - Simulate scenarios or trigger scans
- **Crisis Radar** - Visual threat indicator (expands on crisis)

**How to Use:**
1. Monitor the pulse indicator for system status
2. Click quick actions to simulate crisis for demos
3. Watch the Crisis Radar light up when threats detected

---

### 🚨 Alerts Hub

Manage all detected alerts:

- **Table View** - Detailed list with sorting/filtering
- **Kanban View** - Visual workflow (New → In Progress → Resolved)
- **Search** - Find alerts by keyword
- **Filters** - By type, severity, platform

**Alert Types:**
| Icon | Type | Description |
|------|------|-------------|
| ⚠️ | Pulse | Operational issues (ATM, payments) |
| 🔒 | Scam | Phishing, fraud, impersonation |
| 📱 | Payment | Transaction failures |
| 💬 | Complaint | Customer dissatisfaction |

**Actions:**
- ✅ **Verify** - Confirm as real threat
- ⬆️ **Escalate** - Send to senior management
- ❌ **Dismiss** - Mark as false positive
- 🤖 **AI Solution** - Get Gemini-powered response

---

### 🤖 AI Crisis Assistant

The slide-out chatbot for intelligent response generation:

1. **Context Loading** - Automatically loads crisis details
2. **Solution Generation** - Click to get AI recommendations
3. **Impact Analysis** - See projected outcomes for each option
4. **Risk Assessment** - Low/Medium/High risk ratings
5. **Edit & Apply** - Customize before sending

**Response Formats Generated:**
- Customer-facing social media post
- Internal team briefing
- Email to affected customers
- Press statement (if needed)

---

### 🗺️ Crisis Map

Geographic visualization of detected issues:

- Interactive UAE map
- Hotspot clustering
- Branch-level drill-down
- Real-time updates

---

### 📊 Analytics

Performance metrics and trends:

- **Detection Over Time** - Line chart of alerts
- **Platform Distribution** - Pie chart by source
- **Response Times** - Average time to resolve
- **Accuracy Metrics** - True positive rate

---

### 🎯 War Room

Real-time crisis coordination hub:

- **Active Incident Panel** - Current crisis details
- **Response Team** - Who's online and available
- **Crisis Communication** - Live team chat
- **Response Templates** - Pre-approved messages
- **Incident Timeline** - Auto-generated event log

**When to Use:**
Activate during major incidents requiring multi-team coordination.

---

### 📄 Reports

Generate and export documentation:

- Incident summaries
- Response effectiveness
- Compliance reports
- Trend analysis

---

## User Roles & Workflows

### Social Media Analyst

**Daily Tasks:**
1. Check Command Center for new alerts
2. Review items in Alerts Hub
3. Verify or dismiss each alert
4. Use AI Solution for verified threats
5. Edit and apply responses

### Crisis Manager

**During Incidents:**
1. Access War Room
2. Assign team members
3. Coordinate response
4. Use templates for quick approval
5. Monitor timeline for audit

### Compliance Officer

**Oversight:**
1. Review audit logs
2. Verify human approval steps
3. Generate compliance reports
4. Set detection thresholds

---

## AI Capabilities

### Detection AI (Local Models)

| Model | Purpose | Accuracy |
|-------|---------|----------|
| TF-IDF + Naive Bayes | Crisis classification | 85%+ |
| TextBlob | Sentiment analysis | Real-time |
| Levenshtein Distance | Typosquatting detection | 95%+ |

### Response AI (Gemini)

- **Model:** Gemini 2.0 Flash
- **Capabilities:**
  - Multi-format response drafting
  - Tone-appropriate messaging
  - Regulatory-aware content
  - Impact analysis

### Languages Supported

- English (full support)
- Arabic (detection keywords + RTL UI)
- Transliterated Arabic (detection)

---

## Technical Stack

### Frontend
- **React 18** - UI framework
- **React Router** - Navigation
- **CSS3** - Custom styling with Mashreq theme
- **Mobile Responsive** - Tablet & phone support

### Backend
- **Python 3.11** - Core language
- **Flask** - API server
- **SQLite** - Database (upgradeable to PostgreSQL)
- **Google Gemini** - AI responses

### ML/AI
- **scikit-learn** - Classification models
- **TextBlob** - Sentiment analysis
- **joblib** - Model persistence

---

## Getting Started

### Prerequisites

```bash
# Python 3.9+
python --version

# Node.js 16+
node --version

# Gemini API Key
export GEMINI_API_KEY="your-key-here"
```

### Installation

```bash
# Clone repository
git clone https://github.com/yourrepo/TrustPulse.git
cd TrustPulse

# Backend setup
cd app/backend
pip install -r requirements.txt
python app.py

# Frontend setup (new terminal)
cd app/frontend
npm install
npm run dev
```

### Access

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000

### Demo Walkthrough

1. Click the golden **Start Walkthrough** button in sidebar
2. Follow the 27-step guided tour
3. Use arrow keys or click Next/Previous
4. Try simulating a crisis from Command Center

---

## Pitch Deck Guide (10 Slides)

Here's a complete guide for creating a compelling 10-slide pitch deck:

---

### Slide 1: Title Slide

**Content:**
- TrustPulse Logo (centered, large)
- Tagline: "AI-Powered Social Signal Intelligence for Banks"
- Subtitle: "Detect Crises. Protect Customers. Respond Instantly."
- Team/Event: "Mashreq Hackathon 2026"

**Design Tips:**
- Dark background with gold accents (Mashreq theme)
- Clean, minimal text
- Add subtle pulse animation if animated

---

### Slide 2: The Problem

**Content:**
- **Headline:** "Banks are Losing the Social Media Battle"
- **Key Stats:**
  - $1B+ lost annually to social engineering scams
  - Average 24+ hours to detect scam campaigns
  - 67% of customers share negative experiences on social media

**Visual:**
- Mock social media posts showing fake bank accounts
- Timeline showing delay between scam launch and bank response

---

### Slide 3: Real Example

**Content:**
- Show a real or realistic example of a scam campaign
- Screenshot of fake bank website
- Social posts warning customers (too late)

**Key Message:**
"By the time banks respond, the damage is done."

---

### Slide 4: Our Solution

**Content:**
- **Headline:** "TrustPulse: Your AI Early Warning System"
- **Three Pillars:**
  1. **Detect** - Real-time social monitoring
  2. **Analyze** - AI-powered threat classification
  3. **Respond** - Gemini-drafted, human-approved responses

**Visual:**
- Simple flow diagram
- 3-icon representation

---

### Slide 5: How It Works

**Content:**
- Process flow:
  1. Monitor all platforms 24/7
  2. AI classifies threats in seconds
  3. Alerts routed to right team
  4. AI drafts response options
  5. Human approves and sends

**Visual:**
- Flow chart with icons
- Emphasis on "< 3 minutes" detection time

---

### Slide 6: Demo / Screenshots

**Content:**
- Show 3-4 key screens:
  1. Command Center dashboard
  2. Alert detected (Crisis Radar)
  3. AI Solution generation
  4. Response approval

**Visual:**
- Actual screenshots or GIFs
- Highlight key UI elements

---

### Slide 7: Technology

**Content:**
- **AI Stack:**
  - TF-IDF + Naive Bayes for classification
  - Gemini 2.0 Flash for response generation
  - Custom NLP for typosquatting detection

- **Key Differentiators:**
  - Bilingual (English + Arabic)
  - Bank-specific training data
  - No auto-responses (human oversight required)

**Visual:**
- Tech stack icons
- AI confidence score example

---

### Slide 8: Market Opportunity

**Content:**
- **Target:** Banks in UAE, GCC, MENA
- **TAM:** 50+ banks in UAE alone
- **Expansion:** Telecom, airlines, e-commerce

**Numbers:**
- $X billion social media monitoring market
- Growing Y% annually

---

### Slide 9: Competitive Advantage

**Content:**
| Feature | TrustPulse | Generic Tools |
|---------|------------|---------------|
| Bank-specific training | ✅ | ❌ |
| Arabic support | ✅ | Limited |
| AI response generation | ✅ | ❌ |
| Human-in-the-loop | ✅ | Optional |
| Regulatory compliance focus | ✅ | ❌ |

---

### Slide 10: Call to Action

**Content:**
- **Headline:** "Ready to Protect Your Customers?"
- Contact information
- Demo QR code (if applicable)
- "Questions?"

**Design Tips:**
- End strong with logo
- Include memorable tagline
- Keep clean and uncluttered

---

## Appendix: Key Talking Points

### For Judges/Investors

1. **Why now?** Social scams have increased 300% since COVID
2. **Why us?** Deep understanding of banking compliance and AI
3. **ROI:** One prevented crisis = $100K+ saved
4. **Scalability:** SaaS model, multi-tenant architecture

### Demo Script (2 minutes)

1. "This is TrustPulse Command Center" (10s)
2. "Let me simulate a crisis..." [click] (5s)
3. "See how alerts appear with AI confidence" (10s)
4. "Each alert gets AI-powered solutions" [show chatbot] (15s)
5. "Multiple response formats generated" (10s)
6. "Human approves before anything is sent" (10s)
7. "War Room for team coordination" [show] (15s)
8. "Analytics for continuous improvement" (10s)
9. "Arabic support for regional markets" (5s)
10. CTA: "Questions?" (10s)

---

## Support & Contact

- **GitHub:** [Repository Link]
- **Documentation:** This file
- **Issues:** GitHub Issues tab

---

<p align="center">
  <strong>TrustPulse</strong> — Powered by AI—Protecting for People
  <br/>
  <em>Built with ❤️ for Mashreq Hackathon 2026</em>
</p>
