# AegisAI Architecture Specification

## Overview

AegisAI is built as a microservice architecture designed for high-throughput security telemetry ingestion, explainable multi-agent LLM reasoning, dynamic risk scoring, and automated SOC incident response playbooks.

```
                  +------------------------+
                  |  Security Log Telemetry |
                  | (CEF, Syslog, XML, CSV)|
                  +-----------+------------+
                              |
                              v
                  +------------------------+
                  | Log Ingestion & Parser |
                  +-----------+------------+
                              |
                              v
          +----------------------------------------+
          |      Multi-Agent LLM Graph Framework   |
          |                                        |
          |  1. Summarization Agent                |
          |  2. Threat Analysis Agent (MITRE TTPs) |
          |  3. Risk Assessment Agent (0-100 Score)|
          |  4. Recommendation Agent (Playbooks)   |
          +-------------------+--------------------+
                              |
                              v
                  +------------------------+
                  | Enterprise SOC UI      |
                  | (React 19, Recharts)   |
                  +------------------------+
```

## System Components

1. **Frontend (`frontend/`)**:
   - React 19 + TypeScript + Vite + TailwindCSS + Framer Motion.
   - Recharts for real-time threat timelines, attack category distributions, and risk trends.
   - Lucide Icons & dark futuristic SOC aesthetic (`#050816` background, `#00E5FF` cyan accent).

2. **Backend REST API (`backend/`)**:
   - Node.js + Express + Prisma ORM.
   - Endpoints for log processing, threat dossiers, multi-agent metrics, and playbooks.

3. **Python AI Microservice (`python-ai/`)**:
   - FastAPI + LangGraph / LangChain.
   - 4 Autonomous Agents for structured log reasoning without hallucination.

4. **Database Models (`prisma/schema.prisma`)**:
   - `SecurityLog`, `ThreatAlert`, `AgentRun`.
