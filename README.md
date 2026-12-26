# GreenLeaf — Plant Shop Full-Stack App

A beginner-friendly **Plant Shop** web application built with **Node.js, Express.js, MongoDB (Mongoose)** following the **MVC architecture**, paired with a **React + Vite** frontend UI.

## Project Structure
```text
Green_leaf/
├── backend/              # Node.js + Express + MongoDB REST API (MVC)
│   ├── config/db.js
│   ├── controllers/plantController.js
│   ├── models/plantModel.js
│   ├── routes/plantRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/             # React + Vite UI (Custom CSS)
│   ├── src/
│   │   ├── api/plantApi.js
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── .gitignore
```

## Tech Stack
- **Backend:** Node.js (ES Modules), Express.js, MongoDB / MongoDB Atlas, Mongoose, CORS, dotenv, Nodemon
- **Frontend:** React 18, Vite, Custom CSS (no Bootstrap)

## Features
- Full CRUD REST API using **MVC architecture**
- **Auto-generated Unique Plant ID (`plantCode`)** on every plant (e.g., `GL-001`, `GL-002`, ...)
- Lookup, update, or delete by **either MongoDB `_id` OR unique `plantCode`** (e.g., `GET /plants/GL-001`)
- Search by **name or Plant ID**, filter by category/price range, and sort by newest or price
- Interactive **Plant Detail Modal** with care specs (sunlight, watering, placement, soil, season, care level), key features, pro tip, and one-click ID copy
- 53 verified local botanical plant photos in `frontend/public/plants/`

## API Endpoints
Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Health check |
| `GET` | `/plants` | Get all plants (supports optional query params) |
| `GET` | `/plants/:id` | Get a single plant by `_id` or unique `plantCode` (`GL-001`) |
| `POST` | `/plants` | Create a new plant (`plantCode` auto-generated if omitted) |
| `PUT` | `/plants/:id` | Update a plant by `_id` or unique `plantCode` |
| `DELETE` | `/plants/:id` | Delete a plant by `_id` or unique `plantCode` |

### Optional Query Parameters on `GET /plants`
- Search by name or Plant ID: `?search=snake` or `?search=GL-001`
- Filter by category: `?category=Indoor` (`Indoor`, `Outdoor`, `Flower`, `Succulent`, `Medicinal`)
- Filter by price: `?minPrice=100&maxPrice=500`
- Sort: `?sort=price_asc`, `price_desc`, or `newest`

## Setup & Run Locally

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Update MONGO_URI in .env with your MongoDB Atlas or local MongoDB URI
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000
npm run dev
```

Open `http://localhost:5173` in your browser.
