# SwiftParcel — Courier Booking & Tracking System

Full-stack courier booking, tracking, and agent operations platform built with **React (Vite)**, **Express**, and **MongoDB (Mongoose)**.

## Project Structure

```text
project/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # NavBar, ParcelCard, ProtectedRoute
│   │   ├── context/        # AuthContext (customer, token, role)
│   │   ├── pages/          # LoginPage, BookParcelPage, MyParcelsPage, AgentPanel
│   │   └── services/       # Axios API client configured with VITE_API_URL
│   └── .env.example
├── server/                 # Node.js + Express REST API
│   ├── config/             # MongoDB connection
│   ├── controllers/        # Auth, Hub, Parcel handlers + node-cache
│   ├── events/             # Custom EventEmitter (parcelEvents.js)
│   ├── listeners/          # Async SMS notification listener
│   ├── middleware/         # requestLogger, authGuard, authorize, validateParcel, error handlers
│   ├── models/             # Mongoose schemas using collections Customer, Hub, Parcel
│   ├── routes/             # /api/v1/auth, /api/v1/hubs, /api/v1/parcels
│   ├── utils/              # Charge calculation and tracking ID helpers
│   ├── seed.js             # Seeds hubs and demo accounts
│   └── .env.example
├── .env.example
└── README.md
```

---

## How to Run Locally

### 1. Environment Setup

Copy the example environment files and adjust values if needed:

```bash
# Backend
cp server/.env.example server/.env

# Frontend
cp client/.env.example client/.env
```

Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017/swiftparcel`) or update `MONGO_URI` in `server/.env`.

### 2. Install Dependencies & Seed Database

```bash
# Backend setup
cd server
npm install
npm run seed
npm run dev
```

In a second terminal:

```bash
# Frontend setup
cd client
npm install
npm run dev
```

- Frontend runs at `http://localhost:5173`
- Backend API runs at `http://localhost:5000/api/v1`

### Seeded Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Customer | `customer@swiftparcel.in` | `Customer@123` |
| Agent | `agent@swiftparcel.in` | `Agent@123` |

---

## REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register customer (`role` forced to `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and issue 1h JWT |
| `GET` | `/api/v1/hubs` | Public | List hubs (`node-cache` 60s TTL, `X-Cache` header) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle `isOperational` and invalidate hub cache |
| `POST` | `/api/v1/parcels` | Customer | Book parcel, compute server charge, emit `parcel-booked` |
| `GET` | `/api/v1/parcels/my` | Customer | List logged-in customer parcels sorted newest first |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner | Cancel parcel while `status === 'booked'` |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance status (`booked -> in-transit -> out-for-delivery -> delivered`) |

---

## Richardson Maturity Model Level

This API reaches **Level 2** of the Richardson Maturity Model because it models distinct domain resources (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/auth`) and uses appropriate HTTP verbs (`GET`, `POST`, `PATCH`) together with standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return structured JSON data without hypermedia controls (HATEOAS links) describing next valid state transitions.

---

## Lazy Loading Bundle-Size Evidence

Measured with `npm run build` (`vite build`) before and after switching `AgentPanel` to `React.lazy` + `Suspense`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Gzip Size | Lazy Chunk (`AgentPanel-*.js`) |
| :--- | :--- | :--- | :--- |
| Before lazy loading (static import) | `335.26 kB` | `108.17 kB` | None (bundled into main) |
| After lazy loading (`React.lazy + Suspense`) | `334.87 kB` | `108.52 kB` | `2.48 kB` (`1.13 kB` gzip) |

---

## Hub Cache Timing Evidence (`GET /api/v1/hubs`)

Measured across 3 cache misses (initial fetch and after `PATCH /api/v1/hubs/:id` cache invalidations) and 3 cache hits (`X-Cache: HIT`, 60s TTL):

| Cache Status | Run 1 | Run 2 | Run 3 | Average |
| :--- | :--- | :--- | :--- | :--- |
| `X-Cache: MISS` (MongoDB query) | `8.33 ms` | `2.19 ms` | `1.95 ms` | `4.16 ms` |
| `X-Cache: HIT` (`node-cache` memory) | `1.16 ms` | `1.08 ms` | `0.97 ms` | `1.07 ms` |

Serving `/api/v1/hubs` from `node-cache` avoids a MongoDB round-trip and cuts average response latency by roughly 4x (from `4.16 ms` to `1.07 ms`, with server handler time dropping from `3.46 ms` to `0.46 ms`).

---

## Event-Driven Async Notification Evidence

In `POST /api/v1/parcels`, emitting `parcel-booked` triggers the 2-second simulated SMS listener asynchronously while the HTTP response is sent immediately:

```text
[NOTIFY] start | 2026-12-08T08:33:46.223Z | trackingId=SP1796718826221768 | destination=Anand | email=customer@swiftparcel.in
[POST] [/api/v1/parcels] [201] [4.50 ms]
[NOTIFY] done  | 2026-12-08T08:33:48.230Z | trackingId=SP1796718826221768 | SMS sent to customer@swiftparcel.in
```

---

## Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 Express instances behind a load balancer breaks both `node-cache` and the in-process `EventEmitter` because each instance maintains isolated process memory. Hub updates (`PATCH /api/v1/hubs/:id`) on Instance A only invalidate Instance A's cache, leaving Instances B and C serving stale hub states until TTL expiry; similarly, `EventEmitter` couples background notifications to the originating instance's lifecycle, risking lost jobs on crash and preventing separate worker scaling. In a stateless service design, replace `node-cache` with a shared external cache such as **Redis** so all instances read and invalidate a single cache key, and replace the in-process `EventEmitter` with a durable distributed message queue/broker such as **BullMQ (Redis)** or **RabbitMQ** handled by independent worker processes.
