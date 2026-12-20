# epos-online-ordering

Customer-facing online ordering site for collection and delivery. Next.js (App Router) + React + TypeScript.

Next.js is used instead of Vite because public ordering pages benefit from server rendering (SEO, fast first load, shareable links).

- Menu loaded on the server from epos-backend `GET /api/products` (falls back to demo items).
- Basket, collection/delivery choice, customer details.
- Places orders to epos-backend `POST /api/orders/online` (endpoint to be implemented in the backend).

## Epos repositories

This project is split into separate repositories (no monorepo). They talk to each other over HTTP/WebSocket APIs only.

| Repository | Purpose | Default port |
| --- | --- | --- |
| epos-pos-frontend | Cashier till app for touch terminals, plus customer-facing screen at /customer-display | 5173 |
| epos-backoffice-frontend | Back office web app: products, inventory, staff, reports, devices, settings | 5174 |
| epos-backend | Main API (NestJS + PostgreSQL) | 4000 |
| epos-kitchen-display | Kitchen display screen for hospitality orders | 5175 |
| epos-online-ordering | Customer-facing online ordering for collection and delivery (Next.js) | 3000 |
| epos-device-integration | Local device bridge on the till machine: scanners, printers, cash drawer, scales, displays, kitchen routing, payment terminals | 4100 |

## Run

```bash
npm install
cp .env.example .env
npm run dev            # http://localhost:3000
npm run build
npm start
npm run lint
```

## Environment

| Variable | Default | Description |
| --- | --- | --- |
| NEXT_PUBLIC_API_URL | http://localhost:4000/api | epos-backend base URL (browser) |
| API_URL | http://localhost:4000/api | epos-backend base URL (server) |
