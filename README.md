# AegisAI

> **LLM-Augmented Multi-Agent Cyber Threat Intelligence & Incident Response Platform**

[![Theme](https://img.shields.io/badge/Theme-Enterprise%20SOC-00E5FF)](https://github.com/)
[![React](https://img.shields.io/badge/Frontend-React%2019%20%7C%20TypeScript%20%7C%20Vite-blue)](https://reactjs.org/)
[![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express%20%7C%20Prisma-green)](https://nodejs.org/)
[![AI Engine](https://img.shields.io/badge/AI-LangGraph%20%7C%20LangChain%20%7C%20FastAPI-purple)](https://langchain.com/)

Transform raw security logs into actionable intelligence using Multi-Agent AI, explainable threat reasoning, dynamic risk assessment, and automated incident response recommendations.

---

## 🛡️ Project Overview

**AegisAI** (derived from the Greek word *Aegis* meaning "Protection") is an enterprise-grade Security Operations Center (SOC) platform designed to solve alert fatigue in modern cybersecurity operations. By orchestrating **4 specialized autonomous AI micro-agents**, AegisAI converts gigabytes of un-indexed firewall, Windows, Linux, and IDS telemetry into structured threat dossiers mapped directly to **MITRE ATT&CK** techniques.

---

## 🏗️ System Architecture

```
Security Logs (CEF, Syslog, XML, CSV, JSON)
   ↓
Log Collector & Preprocessing (Summarization Agent)
   ↓
Pattern Correlation & TTP Classification (Threat Analysis Agent)
   ↓
Dynamic Risk Score Calculation (Risk Assessment Agent)
   ↓
Automated Mitigation Playbooks (Recommendation Agent)
   ↓
Enterprise SOC Dashboard (React 19 + Recharts)
```

For complete technical specifications, see [Architecture Documentation](file:///c:/Users/malay/Projects/AegisAI/architecture/architecture.md).

---

## 💻 Tech Stack

### Frontend
- **Framework**: React 19, TypeScript, Vite
- **Styling**: TailwindCSS (Dark Futuristic SOC Aesthetic: `#050816` background, `#00E5FF` cyan accent)
- **Animations**: Framer Motion
- **Icons**: Lucide Icons
- **Routing**: React Router DOM v6
- **Charts**: Recharts

### Backend
- **Core**: Node.js, Express
- **Database ORM**: PostgreSQL, Prisma
- **Validation**: Zod, Multer

### AI Engine
- **Frameworks**: LangGraph, LangChain, FastAPI
- **LLM Integrations**: OpenAI GPT-4o / Local SLMs (Llama-3 vLLM)
- **Architecture**: Multi-Agent Orchestration Graph

---

## 📂 Folder Structure

```
AegisAI/
├── frontend/             # React 19 TypeScript + Vite Application
│   ├── public/           # Cyber Shield Favicon SVG & static assets
│   ├── src/
│   │   ├── components/   # Navbar, Sidebar, CyberBackground UI
│   │   ├── data/         # Realistic SOC Mock Telemetry & Threat Data
│   │   ├── pages/        # Dashboard, Log Analysis, Threat Details, Multi-Agents, Playbooks, Architecture, About
│   │   ├── types/        # TypeScript Definitions
│   │   ├── App.tsx       # Routing & Layout
│   │   └── main.tsx      # App Entry point
├── backend/              # Node.js Express REST API Microservice
│   ├── prisma/           # PostgreSQL Schema & Migrations
│   └── src/              # Express Controllers & Routes
├── python-ai/            # FastAPI + LangGraph Multi-Agent Service
│   ├── main.py           # FastAPI 4-Agent Pipeline Endpoint
│   └── requirements.txt  # Python AI Dependencies
├── architecture/         # System Topology & Flow Diagrams
├── docs/                 # API Reference & Setup Documentation
└── README.md             # Project Master Documentation
```

---

## 🚀 Key Modules & Pages

1. **SOC Command Overview (`/dashboard`)**:
   - Live Threat Score Gauge (0-100), Critical Alert Counters, Logs Processed Metric.
   - Recharts 24h Threat Timeline, Attack Category Vectors, Severity Donut, and Risk Score Trend.
   - Active Correlated Threat Alerts Table with one-click triage navigation.

2. **Log Analysis & Ingestion (`/logs`)**:
   - Support for 7 Log Formats: Firewall (CEF/Palo Alto), Windows Event XML (ID 4688/4672), Linux Syslog, Authentication (SSH), IDS (Suricata/Snort), CSV, and JSON.
   - Custom File Upload Drag-and-Drop Zone + Instant Sample Preset Ingestion Buttons.
   - Highlighted Anomalies, MITRE ATT&CK Mapping, and Explainable AI Reasoning Drawer.

3. **Threat Dossier (`/threats`)**:
   - Detailed Threat Summary & Composite Risk Assessment Gauge.
   - Compromised & Affected Assets list, Execution Timeline sequence, Root Cause analysis.
   - Extracted Indicators of Compromise (IoCs) table (IP, Hash, Domain, Registry).

4. **Multi-Agent AI Center (`/agents`)**:
   - Specification cards for **Summarization Agent**, **Threat Analysis Agent**, **Risk Assessment Agent**, and **Recommendation Agent**.
   - Role, Input/Output Schemas, LLM System Prompts, and Interactive Agent Testing Playground.

5. **Automated Incident Response (`/incident-response`)**:
   - Actionable Mitigation Matrix organized into 4 Phases: **Containment**, **Eradication**, **Recovery**, and **Prevention**.
   - Priority tags, estimated resolution times, and automated CLI script triggers.

6. **System Architecture (`/architecture`)**:
   - Interactive 8-step animated pipeline diagram mapping end-to-end data flow.

7. **About AegisAI (`/about`)**:
   - Problem Statement, Core Objectives, IEEE Research Paper Inspiration, and Future Scope.

---

## ⚡ Quick Setup & Running Locally

### 1. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 2. Backend Setup
```bash
cd backend
npm install
npm run dev
```

### 3. Python AI Setup
```bash
cd python-ai
pip install -r requirements.txt
python main.py
```

---

## 🖼️ Screenshots Placeholder

| SOC Dashboard Overview | Log Analysis & MITRE Mapping |
| --- | --- |
| ![Dashboard Placeholder](https://via.placeholder.com/600x350/0B1120/00E5FF?text=AegisAI+SOC+Dashboard) | ![Log Analysis Placeholder](https://via.placeholder.com/600x350/0B1120/00E5FF?text=Log+Ingestion+%26+MITRE+Mapping) |

---

## 🔮 Future Scope

- **SOAR Platform Integration**: Bi-directional integration with Palo Alto Cortex XSOAR and Splunk Phantom.
- **Air-Gapped Defense Deployment**: Local vLLM acceleration using quantized Llama-3-70B for defense and military networks.
- **eBPF Virtual Patching**: Instant auto-patching at the Linux kernel packet layer.

---

## 👥 Contributors & Acknowledgments

- Built as a **Computer Science Engineering Final Year Project**.
- Inspired by IEEE Transactions on Information Forensics and Security research on LLM-Augmented Multi-Agent Orchestration.

---

## 📜 License

MIT License — Copyright (c) 2026 AegisAI Project Team.
