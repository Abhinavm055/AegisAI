# Memora AI — System Architecture

## Overview

Memora AI is a three-tier web application:

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
│   React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui       │
│   (Role-based SPA: Admin / Doctor / Patient / Caregiver)         │
└─────────────────────┬───────────────────────────────────────────┘
                       │ HTTPS / REST API (JSON)
┌─────────────────────▼───────────────────────────────────────────┐
│                      APPLICATION LAYER                           │
│           Spring Boot 3.3 / Java 21 / Maven                     │
│   ┌─────────────┐  ┌───────────────┐  ┌──────────────────────┐  │
│   │  Controllers │  │   Services    │  │  Security (JWT/RBAC) │  │
│   └─────────────┘  └───────────────┘  └──────────────────────┘  │
│   ┌─────────────┐  ┌───────────────┐  ┌──────────────────────┐  │
│   │ Repositories │  │    Entities   │  │        DTOs          │  │
│   └─────────────┘  └───────────────┘  └──────────────────────┘  │
└──────────────────┬────────────────────────────────────────────── ┘
                   │ JDBC / JPA
┌──────────────────▼──────────────────────────────────────────────┐
│                       DATA LAYER                                 │
│                    MySQL 8.x Database                            │
│   roles | users | patients | assessments | predictions           │
│   reports | notifications | audit_logs | hospitals               │
└─────────────────────────────────────────────────────────────────┘
                              │ (Future)
┌─────────────────────────────▼───────────────────────────────────┐
│                      AI MODULE (Future)                          │
│              FastAPI / Python / scikit-learn                     │
│         Random Forest | Federated Learning | SHAP                │
└─────────────────────────────────────────────────────────────────┘
```

---

## Authentication Flow

```
User → POST /api/auth/login
     ← { accessToken, refreshToken, user }

Subsequent requests:
User → GET /api/patients (Authorization: Bearer <accessToken>)
     → JwtAuthFilter validates token
     → SecurityContext populated with UserPrincipal
     → @PreAuthorize checks role
     ← Response data
```

---

## Role-Based Access Control

| Role | Spring Security Authority | Access Level |
|---|---|---|
| ADMIN | `ROLE_ADMIN` | Full system access |
| DOCTOR | `ROLE_DOCTOR` | Patient + Assessment + Prediction management |
| PATIENT | `ROLE_PATIENT` | Own data only (read) |
| CAREGIVER | `ROLE_CAREGIVER` | Assigned patients (read) + alerts |

---

## Data Flow: Assessment → Prediction

```
Doctor fills assessment form
     ↓
POST /api/assessments  (Spring Boot)
     ↓
AssessmentService.createAssessment()
     ↓ (saves to DB)
Doctor clicks "Run Prediction"
     ↓
POST /api/predictions/assessment/{id}  (Spring Boot)
     ↓
PredictionService.createPrediction()
     ↓ [FUTURE: call FastAPI /predict]
     ↓ [NOW: return placeholder LOW risk]
     ↓ (saves to predictions table)
     ↓
NotificationService.sendNotification()  → Caregiver notified
     ↓
Doctor sees PredictionResult page
```

---

## Frontend Architecture

```
src/
├── api/           # Axios + TanStack Query hooks (data fetching)
├── store/         # Zustand (client state: auth, UI)
├── components/
│   ├── layout/    # Sidebar, Navbar, DashboardLayout, ProtectedRoute
│   ├── shared/    # StatCard, DataTable, PageHeader, RiskBadge
│   └── ui/        # shadcn/ui base components
├── pages/
│   ├── auth/      # Login, Register, ForgotPassword
│   ├── admin/     # 4 pages
│   ├── doctor/    # 6 pages
│   ├── patient/   # 4 pages
│   └── caregiver/ # 4 pages
├── hooks/         # useAuth, useCurrentUser, useNotifications
├── types/         # TypeScript interfaces
└── utils/         # cn(), formatters
```

---

## Backend Package Structure

```
com.memoraai/
├── config/        # SecurityConfig, CorsConfig, OpenApiConfig
├── controller/    # 9 REST controllers
├── service/       # Business logic (interface + impl/)
├── repository/    # JPA repositories
├── entity/        # JPA entities (mapped to DB tables)
├── dto/           # Request and Response DTOs
├── security/      # JwtUtil, JwtAuthFilter, UserDetailsServiceImpl, UserPrincipal
├── exception/     # GlobalExceptionHandler, custom exceptions
├── enums/         # RoleEnum, RiskLevel, NotificationType, etc.
└── DataInitializer.java  # Bootstraps roles + admin user
```
