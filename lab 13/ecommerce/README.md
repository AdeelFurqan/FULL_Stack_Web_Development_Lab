# Lab 13 – E-commerce API (NestJS + PostgreSQL) with React frontend

An e-commerce API that shows the NestJS **request lifecycle**, plus a React + Vite frontend that talks to it with **axios**.

**Docker and CI/CD:** see [DEPLOYMENT.md](DEPLOYMENT.md). Quick start: `cp .env.example .env`, then `docker compose up --build -d` and open http://localhost:8080.

## Run it without Docker

You need Node.js and PostgreSQL.

```bash
createdb ecommerce          # once
cp .env.example .env        # set your DB password if it is not "postgres"
npm install
npm run start:dev           # API  -> http://localhost:3000
```

Second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev                 # App  -> http://localhost:5173
```

(On Windows cmd use `copy` instead of `cp`.) On first start the API creates its tables and adds two sample products.

## Request lifecycle (in the order a request passes through)

| # | Part | File | What it does |
|---|------|------|--------------|
| 1 | Middleware | `common/request-logger.middleware.ts` | Logs method, URL, status and time |
| 2 | Guards | `common/auth.guard.ts`, `common/roles.guard.ts` | Checks the Bearer token, then the role |
| 3 | Interceptor | `common/request-timing.interceptor.ts` | Adds the `X-Response-Time` header |
| 4 | Pipes | `common/parse-positive-int.pipe.ts`, `shop/shop-validation.pipe.ts` | Validates route ids and request bodies |
| 5 | Controller | `shop/shop.controller.ts` | Maps URLs to service methods |
| 6 | Service | `shop/shop.service.ts` | Business logic and SQL queries |
| 7 | Exception filter | `common/http-exception.filter.ts` | Returns every error in the same JSON shape |

## Headers

Every `/api` request needs:

```
Authorization: Bearer demo-token
x-user-role: customer          (use "admin" to add, edit or delete products)
```

Admin can also use all customer routes. This is demo-only security, not real authentication.

## Endpoints

| Method | URL | Role |
|--------|-----|------|
| GET | `/api/products`, `/api/products/:id` | customer |
| POST / PUT / DELETE | `/api/products`, `/api/products/:id` | admin |
| GET / POST | `/api/cart` | customer |
| DELETE | `/api/cart/:id` | customer |
| GET / POST | `/api/orders` | customer |
| GET / POST | `/api/reviews` | customer |

Adding a product that is already in the cart increases its quantity. Placing an order runs in a database transaction: it copies the cart to the order and empties the cart.

Example:

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer demo-token" -H "x-user-role: admin" \
  -H "Content-Type: application/json" \
  -d '{"name":"Bluetooth Speaker","price":49.99}'
```

## Frontend (`frontend/`)

- `App.jsx` holds the shared state (products, cart, orders, reviews) and passes data and callbacks to the components as props.
- `services/api.js` creates one axios instance (base URL, token, error handling).
- Components: `Navbar`, `ProductGrid`, `ProductCard`, `CartPanel`, `OrdersPanel`, `ReviewsPanel`, `AdminPanel`.
- Set `VITE_API_URL` in `frontend/.env` if the API is not on `http://localhost:3000`.
