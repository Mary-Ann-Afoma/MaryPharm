# MaryPharm 💊

A full-stack pharmacy inventory management and medication search web application. Pharmacy staff can manage their medication stock, while customers can search for medications across all pharmacies to find availability.

## Tech Stack

| Layer       | Technology                       |
|-------------|----------------------------------|
| Frontend    | React + Vite + TypeScript        |
| Styling     | Tailwind CSS v3                  |
| Backend     | Python FastAPI                   |
| Database    | PostgreSQL                       |
| ORM         | Prisma (prisma-client-py)        |
| Auth        | JWT (python-jose + passlib)      |

## Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.10+
- **PostgreSQL** 14+ (running locally or cloud-hosted)

## Quick Start

### 1. Clone & Setup

```bash
git clone <repository-url>
cd marypharm
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # macOS/Linux
# venv\Scripts\activate   # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your PostgreSQL DATABASE_URL and a strong JWT_SECRET

# Generate Prisma client & push schema to database
prisma generate
prisma db push

# (Optional) Seed sample data
python seed.py

# Start the API server
uvicorn app.main:app --reload --port 8000
```

The API will be running at `http://localhost:8000`. Docs at `http://localhost:8000/docs`.

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment (optional — defaults to localhost:8000)
# Edit .env if your backend runs on a different port

# Start development server
npm run dev
```

The app will be running at `http://localhost:5173`.

## API Endpoints

| Method | Endpoint              | Auth     | Description                            |
|--------|-----------------------|----------|----------------------------------------|
| POST   | `/auth/register`      | No       | Register a new user                    |
| POST   | `/auth/login`         | No       | Login and receive JWT                  |
| GET    | `/medications`        | No       | List all medications (?inStock=true)   |
| GET    | `/pharmacies`         | No       | List all pharmacies                    |
| GET    | `/pharmacies/:id`     | No       | Get pharmacy details with inventory    |
| POST   | `/inventory/update`   | Yes      | Update stock (staff only)              |
| GET    | `/inventory/:id`      | No       | Get pharmacy inventory                 |
| GET    | `/search?medication=` | No       | Search medications across pharmacies   |
| GET    | `/health`             | No       | Health check                           |

## Project Structure

```
marypharm/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entry
│   │   ├── auth.py              # JWT + password hashing
│   │   ├── dependencies.py      # Auth guard & DB dependency
│   │   ├── models.py            # Pydantic schemas
│   │   └── routers/
│   │       ├── auth_router.py   # /auth/*
│   │       ├── medications.py   # /medications
│   │       ├── pharmacies.py    # /pharmacies
│   │       ├── inventory.py     # /inventory/*
│   │       └── search.py        # /search
│   ├── prisma/
│   │   └── schema.prisma        # Database schema
│   ├── seed.py                  # Sample data seeder
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/                 # Axios client + services
│   │   ├── components/          # Navbar, ProtectedRoute
│   │   ├── context/             # AuthContext
│   │   ├── pages/               # All page components
│   │   ├── types/               # TypeScript interfaces
│   │   ├── App.tsx              # Router setup
│   │   └── main.tsx             # Entry point
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

## Database Schema

- **User** — email, password, role (ADMIN/STAFF), linked to a pharmacy
- **Pharmacy** — name, address, phone
- **Medication** — name (unique)
- **Inventory** — links pharmacy ↔ medication with stockQty, lastUpdated

## Authentication

- JWT tokens stored in `localStorage`
- Bearer token sent via `Authorization` header
- Role-based access: only STAFF/ADMIN can update inventory
- STAFF can only update their own pharmacy's stock

## Hosting Recommendations

| Component  | Recommended Service                        |
|------------|--------------------------------------------|
| Frontend   | Vercel, Netlify, or Cloudflare Pages       |
| Backend    | Railway, Render, or DigitalOcean App       |
| Database   | Supabase, Railway Postgres, or Neon        |

### Deploying Frontend (Vercel)

1. Push to GitHub
2. Import project in Vercel, set root to `frontend/`
3. Set env var `VITE_API_URL` to your deployed backend URL
4. Deploy

### Deploying Backend (Railway)

1. Push to GitHub
2. Create new Railway project, point to `backend/` directory
3. Add PostgreSQL plugin, copy `DATABASE_URL`
4. Set env vars: `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`
5. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. Run `prisma db push` via Railway CLI

## License

MIT
