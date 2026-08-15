# Memora AI — Local Development Setup Guide

## Prerequisites

| Tool | Version | Download |
|---|---|---|
| Java JDK | 21+ | https://adoptium.net |
| Apache Maven | 3.9+ | https://maven.apache.org |
| Node.js | 20+ | https://nodejs.org |
| MySQL | 8.x | https://dev.mysql.com/downloads |
| Git | Any | https://git-scm.com |

---

## 1. Clone the Repository

```bash
git clone https://github.com/your-org/memora-ai.git
cd memora-ai
```

---

## 2. Database Setup

### Option A: Using MySQL CLI

```bash
# Start MySQL and run schema
mysql -u root -p < database/schema.sql
mysql -u root -p memora_ai < database/seed.sql
```

### Option B: Using MySQL Workbench

1. Open MySQL Workbench
2. Connect to your local MySQL server
3. Open and execute `database/schema.sql`
4. Open and execute `database/seed.sql`

---

## 3. Backend Setup

### Configure Database Connection

Edit `backend/src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/memora_ai?useSSL=false&allowPublicKeyRetrieval=true
    username: root        # your MySQL username
    password: yourpassword  # your MySQL password
```

Or set environment variables:
```bash
export DB_PASSWORD=yourpassword
export JWT_SECRET=your-super-secret-key-at-least-256-bits-long
```

### Run the Backend

```bash
cd backend
./mvnw spring-boot:run
```

**Or on Windows:**
```cmd
cd backend
mvnw.cmd spring-boot:run
```

The API starts at: `http://localhost:8080`
Swagger UI: `http://localhost:8080/swagger-ui.html`

### Verify Backend

```bash
curl http://localhost:8080/api/health
# Expected: {"status":"UP","service":"Memora AI","version":"1.0.0"}
```

---

## 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend starts at: `http://localhost:5173`

### Environment Variables (optional)

Create `frontend/.env.local`:
```
VITE_API_BASE_URL=http://localhost:8080/api
```

---

## 5. Docker Compose Setup (Easiest)

```bash
# Start everything (MySQL + Backend + Frontend)
docker-compose up -d

# Check logs
docker-compose logs -f backend

# Stop everything
docker-compose down

# Stop and remove volumes (reset database)
docker-compose down -v
```

---

## 6. Default Login Credentials

> ⚠️ Change these in production!

| Role | Email | Password |
|---|---|---|
| Admin | admin@memoraai.com | Admin@123 |
| Doctor | doctor@memoraai.com | Doctor@123 |
| Patient | patient@memoraai.com | Patient@123 |
| Caregiver | caregiver@memoraai.com | Caregiver@123 |

---

## 7. Project Structure Quick Reference

```
Memora-AI/
├── frontend/          → React app (http://localhost:5173)
├── backend/           → Spring Boot API (http://localhost:8080)
├── database/          → SQL schema + seed files
├── ai-model/          → Future AI module (placeholder)
├── dataset/           → Future dataset storage
├── docs/              → Architecture + API reference
├── docker-compose.yml → Full stack Docker setup
└── README.md          → Project overview
```

---

## 8. Development Workflow

### Running Tests

```bash
# Backend
cd backend && ./mvnw test

# Frontend
cd frontend && npm run test
```

### Building for Production

```bash
# Frontend
cd frontend && npm run build

# Backend
cd backend && ./mvnw clean package -DskipTests
java -jar target/memora-ai-1.0.0.jar
```

---

## 9. Common Issues

| Problem | Solution |
|---|---|
| `Access denied for user 'root'@'localhost'` | Update `application.yml` with correct MySQL credentials |
| `CORS error` in browser | Backend CORS is configured for `localhost:5173`; ensure both are running |
| `JWT secret is too short` | Ensure `JWT_SECRET` is at least 256 bits (32 characters) |
| `Port 8080 already in use` | Change `server.port` in `application.yml` or kill the other process |
| `npm run dev` fails | Run `npm install` first |

---

## 10. API Quick Test with curl

```bash
# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@memoraai.com","password":"Admin@123"}'

# Use the token from above
TOKEN="eyJhbGci..."

# Get all users (Admin only)
curl http://localhost:8080/api/users \
  -H "Authorization: Bearer $TOKEN"
```
