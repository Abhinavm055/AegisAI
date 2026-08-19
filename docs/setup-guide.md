# AegisAI — Local Development Setup Guide

## Prerequisites

| Tool | Version | Purpose |
| :--- | :--- | :--- |
| **Node.js** | `v20+` (LTS recommended) | Backend & Frontend Runtime |
| **npm** | `v10+` | Package Management |
| **PostgreSQL** | `v15+` (or Neon Serverless) | Relational Database |
| **Google Gemini API Key** | Free Tier or Paid | LLM Multi-Agent Reasoning Engine |
| **Git** | Any modern release | Version Control |

---

## 1. Clone the Repository

```bash
git clone https://github.com/your-username/AegisAI.git
cd AegisAI
```

---

## 2. Backend Setup & Configuration

### Step A: Install Dependencies
```bash
cd backend
npm install
```

### Step B: Environment Variables
Create `.env` inside `backend/` based on `backend/.env.example`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/aegis_ai_db?schema=public"
GEMINI_API_KEY="your-gemini-api-key-here"
AI_PROVIDER="gemini"
AI_KEY_ENCRYPTION_SECRET="your-32-byte-hex-encryption-secret"
PORT=5000
FRONTEND_URL="http://localhost:5174"
```

> [!WARNING]
> Never commit `backend/.env` to source control. The repository `.gitignore` automatically excludes `.env` files.

### Step C: Initialize Prisma Database Schema
```bash
npx prisma generate
npx prisma db push
```

### Step D: Start Backend Development Server
```bash
npm run dev
```
The REST API starts at `http://localhost:5000`.  
Verify health: `http://localhost:5000/api/health`

---

## 3. Frontend Setup

### Step A: Install Dependencies
```bash
cd ../frontend
npm install
```

### Step B: Start Vite Development Server
```bash
npm run dev
```
The frontend starts at `http://localhost:5174` (or `http://localhost:5173`).

---

## 4. Docker Compose Setup (Optional)

To spin up a local PostgreSQL container alongside backend and frontend:

```bash
docker-compose up --build -d
```

To stop containers:
```bash
docker-compose down
```

---

## 5. Verification & Test Suite

Run the validation test runners from `backend/`:

```bash
cd backend

# Compile TypeScript checks (Zero errors)
npx tsc --noEmit

# Dataset consistency check
npx ts-node src/check_dataset_consistency.ts

# Multi-format parser validation
npx ts-node src/test_phase4_formats.ts

# BYOK AES-256-GCM encryption validation
npx ts-node src/test_phase5_byok.ts
```

