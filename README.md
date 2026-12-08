# NexoBank 💳

**NexoBank** is a full-stack digital banking application built with a microservices architecture, operating in **Colombian Pesos (COP)**. It supports savings (`AHORROS`) and checking (`CORRIENTE`) accounts with overdraft protection, real-time transactions, financial analytics, and high-transaction security alerts.

---

## 🏗️ Architecture & Tech Stack

* **Database:** PostgreSQL 16 (containerized with Docker & Docker Compose)
* **Core Banking API:** NestJS + TypeORM (Node.js / TypeScript) — *Port `3000`*
* **Analytics Microservice:** Python + FastAPI + Uvicorn — *Port `8000`*
* **Frontend:** Vanilla HTML5, CSS3, and JavaScript (ES6+)

---

## 📁 Project Structure

```text
NexoBank/
├── backend-nest/        # Core banking REST API (accounts, deposits, withdrawals, transfers)
├── database/            # Dockerfile and SQL schema (COP currency & business rules)
├── frontend/            # Web dashboard UI and assets
├── service-python/      # FastAPI analytics & high-transaction alert service
├── docker-compose.yml   # PostgreSQL container orchestration
├── run.bat              # Windows 11 full-stack launcher
└── run.sh               # Linux Ubuntu full-stack launcher
```

---

## 🚀 Getting Started

### Prerequisites
* [Docker & Docker Compose](https://docker.com)
* [Node.js](https://nodejs.org) (v18+)
* [Python](https://python.org) (3.11+)

### 1. Clone the repository
```bash
git clone https://github.com
cd NexoBank
```

### 2. Configure Environment Variables
Create a `.env` file inside `backend-nest/` and `service-python/` using their respective `.env.example` templates:
```env
DB_HOST=localhost
DB_PORT=5433
DB_USERNAME=Luis
DB_PASSWORD=your_password_here
DB_DATABASE=nexobank
```

### 3. Install Dependencies
**NestJS Backend:**
```bash
cd backend-nest
npm install
cd ..
```

**Python Analytics Service:**
```bash
cd service-python
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
cd ..
```

### 4. Run the Full Stack
* **On Windows 11:** Double-click `run.bat` or run `.\run.bat` in your terminal.
* **On Linux Ubuntu:** Give execution permissions (`chmod +x run.sh`) and run `./run.sh`.

---

## 🔌 Main API Endpoints

### NestJS Core Banking (`http://localhost:3000`)
* `GET /cuentas` — List all user accounts and COP balances.
* `GET /cuentas/historial` — Retrieve transaction history.
* `POST /cuentas/depositar` — Deposit funds into an account.
* `POST /cuentas/retirar` — Withdraw funds (validating overdraft limits).
* `POST /cuentas/transferir` — Transfer COP between accounts atomically.

### Python Analytics (`http://localhost:8000`)
* `GET /analytics/summary` — Calculate consolidated balance in COP and breakdown by operation type.
* `GET /analytics/alerts` — Detect high-value transactions (`>= $400,000 COP`).

---

## 🚧 Project Status: Beta (Active Development)

> **Note:** **NexoBank** is currently in its **Beta phase** and under active development. While core banking operations (deposits, withdrawals, transfers in COP, and real-time analytics) are fully functional, new features, security enhancements, and UI improvements are continuously being built and tested.

### Upcoming Roadmap
* [ ] User authentication and role-based access control (JWT)
* [ ] Creation of new bank accounts directly from the dashboard
* [ ] Colombian financial tax rules simulation (4x1000)
* [ ] Interactive spending charts powered by Python analytics
