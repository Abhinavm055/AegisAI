# Memora AI — API Reference

> **Base URL:** `http://localhost:8080/api`
> **Auth:** Bearer Token in `Authorization` header
> **Content-Type:** `application/json`
> **Interactive Docs:** `http://localhost:8080/swagger-ui.html`

---

## Authentication

### POST `/auth/login`
**Public** — Authenticate and receive JWT tokens.

**Request:**
```json
{ "email": "admin@memoraai.com", "password": "Admin@123" }
```
**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci...",
    "tokenType": "Bearer",
    "expiresIn": 86400000,
    "user": { "id": 1, "firstName": "System", "lastName": "Admin", "email": "admin@memoraai.com", "roleName": "ADMIN" }
  }
}
```

### POST `/auth/register`
**Public** — Register a new user.

**Request:**
```json
{ "firstName": "Jane", "lastName": "Smith", "email": "jane@example.com", "password": "Pass@123", "phone": "+1-555-000-0000", "roleName": "DOCTOR" }
```

### POST `/auth/forgot-password`
**Public** — Trigger password reset email (stub).

**Request:** `{ "email": "user@example.com" }`

### POST `/auth/refresh-token`
**Public** — Exchange refresh token for new access token.

**Request:** `{ "refreshToken": "eyJhbGci..." }`

### GET `/auth/me`
**Authenticated** — Get current authenticated user.

---

## Users (Admin Only)

### GET `/users?page=0&size=20`
List all users paginated.

### GET `/users/{id}`
Get user by ID.

### PUT `/users/{id}`
Update user.

### DELETE `/users/{id}`
Delete user.

### PATCH `/users/{id}/toggle-status`
Activate/deactivate user.

### GET `/users/search?keyword=john&page=0&size=20`
Search users by name or email.

---

## Patients

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| POST | `/patients` | ADMIN, DOCTOR | Create patient |
| GET | `/patients?page=0&size=20` | ADMIN, DOCTOR | List all patients |
| GET | `/patients/{id}` | ADMIN, DOCTOR, CAREGIVER | Get patient |
| PUT | `/patients/{id}` | ADMIN, DOCTOR | Update patient |
| DELETE | `/patients/{id}` | ADMIN | Delete patient |
| GET | `/patients/doctor/{doctorId}` | ADMIN, DOCTOR | Patients by doctor |
| GET | `/patients/caregiver/{caregiverId}` | ADMIN, CAREGIVER | Patients by caregiver |
| GET | `/patients/user/{userId}` | Authenticated | Get patient by user ID |

---

## Assessments

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| POST | `/assessments` | ADMIN, DOCTOR | Create assessment |
| GET | `/assessments/{id}` | Authenticated | Get assessment |
| GET | `/assessments/patient/{patientId}` | ADMIN, DOCTOR, CAREGIVER | Assessments by patient |
| GET | `/assessments/doctor/{doctorId}` | ADMIN, DOCTOR | Assessments by doctor |
| PATCH | `/assessments/{id}/status` | ADMIN, DOCTOR | Update status |
| DELETE | `/assessments/{id}` | ADMIN | Delete assessment |

**Create Assessment Request:**
```json
{
  "patientId": 1,
  "doctorId": 2,
  "assessmentDate": "2026-07-12",
  "cognitiveScore": 65,
  "memoryScore": 60,
  "languageScore": 72,
  "attentionScore": 58,
  "behavioralNotes": "Mild word-finding difficulties observed."
}
```

---

## Predictions

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| POST | `/predictions/assessment/{assessmentId}` | ADMIN, DOCTOR | Trigger prediction (placeholder) |
| GET | `/predictions/assessment/{assessmentId}` | Authenticated | Get prediction |
| GET | `/predictions/patient/{patientId}` | ADMIN, DOCTOR, CAREGIVER | Predictions by patient |

**Prediction Response (Placeholder):**
```json
{
  "id": 1,
  "assessmentId": 1,
  "patientName": "John Doe",
  "riskLevel": "LOW",
  "confidenceScore": 0.0,
  "predictionDate": "2026-07-12T12:00:00Z",
  "modelVersion": "placeholder-v0.0",
  "notes": "AI model not yet integrated."
}
```

---

## Reports

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| POST | `/reports` | ADMIN, DOCTOR | Create report |
| GET | `/reports/{id}` | Authenticated | Get report |
| GET | `/reports/patient/{patientId}` | All roles | Reports by patient |
| GET | `/reports/doctor/{doctorId}` | ADMIN, DOCTOR | Reports by doctor |

---

## Notifications

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/notifications` | Authenticated | Get my notifications |
| PATCH | `/notifications/{id}/read` | Authenticated | Mark as read |
| PATCH | `/notifications/read-all` | Authenticated | Mark all as read |
| GET | `/notifications/unread-count` | Authenticated | Get unread count |

---

## Admin: Audit Logs

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/admin/logs?page=0&size=50` | ADMIN | All audit logs |
| GET | `/admin/logs/user/{userId}` | ADMIN | Logs by user |

---

## Health

### GET `/health`
**Public** — Service health check.

**Response:** `{ "status": "UP", "service": "Memora AI", "version": "1.0.0" }`

---

## Standard Response Envelope

All endpoints return:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "timestamp": "2026-07-12T12:00:00Z"
}
```

**Error responses:**
```json
{
  "success": false,
  "message": "Resource not found",
  "data": null,
  "timestamp": "2026-07-12T12:00:00Z"
}
```

## HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized (no/invalid token) |
| 403 | Forbidden (wrong role) |
| 404 | Resource Not Found |
| 409 | Conflict (duplicate resource) |
| 500 | Internal Server Error |
