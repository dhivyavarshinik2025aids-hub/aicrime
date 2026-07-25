# CrimeVision AI – Intelligent Crime Analytics & Visualization Platform

**CrimeVision AI** is a state-of-the-art, enterprise-grade crime analytics dashboard built for the Karnataka State Police (KSP). It integrates FastAPI, Python AI libraries (Scikit-learn, Pandas, NumPy), and React (Vite, TypeScript, Tailwind) to enable geo-spatial hotspot mapping, time-series crime projections, automated FIR categorization via NLP, and criminal associate network mapping.

---

## Tech Stack Overview

- **Frontend**: Vite + React + TypeScript + Tailwind CSS + Leaflet GIS Maps + Recharts + Framer Motion
- **Backend**: FastAPI + Uvicorn + SQLAlchemy (SQLite database by default, extensible to PostgreSQL)
- **AI Engines**: TF-IDF + Naive Bayes (Text Classification), K-Means (Hotspot Geo-Clustering), Linear/Random-Forest Regression (Time-series Rate Forecasting)

---

## Quick Start Instructions

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)

---

### 1. Backend Setup & Startup

1. Open a terminal in the `backend/` directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install the dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI server (it automatically initializes and seeds the SQLite database with 150+ realistic KSP records if empty):
   ```bash
   python main.py
   ```
   *The backend will boot on `http://127.0.0.1:8000`. You can inspect the Swagger documentation at `http://127.0.0.1:8000/docs`.*

---

### 2. Frontend Setup & Startup

1. Open a terminal in the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Boot the Vite React development server:
   ```bash
   npm run dev
   ```
   *The application will boot on `http://localhost:5173`.*

---

## Evaluation Authentication Credentials

Use these profiles to evaluate the dashboard and role-based permissions:

| System Role | Email Login | Security Passphrase | Mock OTP |
| :--- | :--- | :--- | :--- |
| **Officer** | `officer1@ksp.gov.in` | `ksp123` | `1234` |
| **Admin** | `admin@ksp.gov.in` | `ksp123` | `1234` |
| **Super Admin** | `superadmin@ksp.gov.in` | `ksp123` | `1234` |
