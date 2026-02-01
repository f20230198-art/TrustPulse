# 🛡️ TrustPulse - AI Crisis Intelligence System

<div align="center">

![TrustPulse Banner](screenshots/command_center.png)

**Real-time social media monitoring and crisis management for banking**

[![Built for Mashreq](https://img.shields.io/badge/Built%20for-Mashreq%20Bank-gold?style=for-the-badge)](https://www.mashreqbank.com)
[![AI Powered](https://img.shields.io/badge/AI%20Powered-OpenAI%20GPT--4-blue?style=for-the-badge)](https://openai.com)
[![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=for-the-badge&logo=react)](https://react.dev)
[![Python](https://img.shields.io/badge/Backend-Flask%20%2B%20Python-3776AB?style=for-the-badge&logo=python)](https://python.org)

</div>

---

## 🎯 What is TrustPulse?

TrustPulse is an **AI-powered crisis detection and management system** that monitors social media in real-time to detect potential banking crises before they escalate. It embodies the principles of:

- **🛡️ Responsible AI** - AI detects, humans decide
- **👤 Human-in-the-Loop** - Every action requires human approval
- **🏦 Operational Resilience** - Distinguishes noise from real signals

---

## 📸 Screenshots

### Command Center
*Real-time dashboard with system health, live social feed, and quick actions*

![Command Center](screenshots/command_center.png)

### Live Monitor Map
*Geographic visualization of customer feedback across UAE locations*

![Crisis Map](screenshots/crisis_map.png)

### Alerts Hub
*Centralized alert management with Verify, Escalate, and Dismiss actions*

![Alerts Hub](screenshots/alerts_hub.png)

### AI Crisis Assistant
*GPT-4 powered response generation with human approval workflow*

![AI Assistant](screenshots/ai_assistant.png)

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 📡 **Real-time Monitoring** | 24/7 social media monitoring across Twitter, Instagram, Facebook |
| 🗺️ **Live Map Visualization** | Geographic view of positive/negative sentiment across UAE |
| 🚨 **Instant Crisis Detection** | AI detects crisis patterns in seconds |
| 🤖 **AI Response Generation** | GPT-4 generates bank-approved response templates |
| 👥 **Human-in-the-Loop** | Verify, Escalate, or Dismiss - humans always in control |
| ⚔️ **War Room** | Real-time team coordination during major incidents |
| 📊 **Analytics Dashboard** | Track trends, response times, and detection metrics |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- OpenAI API Key

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/TrustPulse.git
cd TrustPulse

# Install backend dependencies
cd app/backend
pip install -r requirements.txt

# Install frontend dependencies
cd ../frontend
npm install
```

### Running the Application

**Terminal 1 - Backend:**
```bash
cd app/backend
python app.py
```

**Terminal 2 - Frontend:**
```bash
cd app/frontend
npm run dev
```

Open http://localhost:5173 in your browser.

---

## 🏗️ Architecture

```
TrustPulse/
├── app/
│   ├── backend/           # Flask API
│   │   ├── app.py         # Main API endpoints
│   │   ├── openai_integration.py  # AI response generation
│   │   ├── detection.py   # Crisis detection logic
│   │   └── scam_detection.py      # Scam pattern detection
│   │
│   └── frontend/          # React + Vite
│       ├── src/
│       │   ├── pages/     # Main application pages
│       │   ├── components/# Reusable components
│       │   └── utils/     # Helper functions
│       └── public/        # Static assets
│
├── data/                  # Synthetic training data
├── screenshots/           # Application screenshots
└── docs/                  # Documentation
```

---

## 🎮 Demo Flow

1. **Start** on Command Center - see system health
2. **Click** "ATM Crisis" button - simulate a crisis
3. **Watch** the map turn red with alert markers
4. **Navigate** to Alerts Hub
5. **Click** AI button - get GPT-4 generated response
6. **Verify** or **Escalate** the alert
7. **Crisis resolved** - map returns to normal

---

## 🛡️ Responsible AI Principles

TrustPulse follows Microsoft's Responsible AI framework:

- **Transparency**: All AI decisions are explainable
- **Accountability**: Humans approve every action
- **Fairness**: No bias in crisis detection
- **Privacy**: No personal data stored
- **Safety**: Multiple confirmation steps before action

---

## 🧪 Technologies Used

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, Leaflet.js |
| Styling | CSS3 with Glassmorphism |
| Backend | Flask, Python 3.11 |
| AI | OpenAI GPT-4, TextBlob |
| Database | SQLite (Persistence) |
| Maps | Leaflet + CARTO Dark |

---

## 👥 Team

Built with ❤️ for the Mashreq Bank Hackathon

---

## 📄 License

This project is built for the Mashreq Bank Hackathon 2026.

---

<div align="center">

**TrustPulse** - *Because in banking, trust is everything.*

</div>
