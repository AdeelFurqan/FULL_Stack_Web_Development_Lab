# E-commerce API — NestJS Request Flow

## Run the application

1. Install PostgreSQL and create a database:

```bash
createdb ecommerce
```

2. Copy `.env.example` to `.env` and set your credentials (or a single `DATABASE_URL`).

3. Install and start:

```bash
npm install
npm run start:dev
```

On startup the app creates the tables from `src/database/schema.sql` (if missing) and seeds two sample products into an empty database.

The API runs at `http://localhost:3000`.

## NestJS request lifecycle implemented

1. **Middleware** — `RequestLoggerMiddleware` logs each e-commerce request and its HTTP status.
2. **Guards** — `AuthGuard` checks the Bearer token; `RolesGuard` checks the `customer` or `admin` role.
3. **Interceptor** — `RequestTimingInterceptor` records execution time and adds the `X-Response-Time` response header.
4. **Pipes** — `ParsePositiveIntPipe` validates route IDs; `ShopValidationPipe` validates and transforms request bodies.
5. **Controller** — `ShopController` maps the products, cart, orders, and reviews endpoints.
6. **Service** — `ShopService` contains the e-commerce business logic and persists data in PostgreSQL via `DatabaseService` (`pg`).
7. **Exception filter** — `HttpExceptionFilter` returns consistent JSON error responses.

## Request headers

Every `/api` e-commerce request requires:

```http
Authorization: Bearer demo-token
x-user-role: customer
```

Use `x-user-role: admin` for product create, update, and delete operations. The Bearer token check and role header are for this lab demonstration; replace them with real authentication before production use.

## E-commerce endpoints

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| GET | `/api/products` | customer | List products |
| GET | `/api/products/:id` | customer | Get one product |
| POST | `/api/products` | admin | Add a product |
| PUT | `/api/products/:id` | admin | Update a product |
| DELETE | `/api/products/:id` | admin | Delete a product |
| GET | `/api/cart` | customer | View cart |
| POST | `/api/cart` | customer | Add an item to cart |
| DELETE | `/api/cart/:id` | customer | Remove a cart item |
| GET | `/api/orders` | customer | View orders |
| POST | `/api/orders` | customer | Place an order |
| GET | `/api/reviews` | customer | View reviews |
| POST | `/api/reviews` | customer | Add a review |

## Example requests

List products:

```bash
curl http://localhost:3000/api/products \
  -H "Authorization: Bearer demo-token" \
  -H "x-user-role: customer"
```

Add a product:

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer demo-token" \
  -H "x-user-role: admin" \
  -H "Content-Type: application/json" \
  -d '{"name":"Bluetooth Speaker","price":49.99}'
```

Add an item to the cart:

```bash
curl -X POST http://localhost:3000/api/cart \
  -H "Authorization: Bearer demo-token" \
  -H "x-user-role: customer" \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"quantity":2}'
```

Place an order:

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer demo-token" \
  -H "x-user-role: customer" \
  -H "Content-Type: application/json" \
  -d '{"customer":"Demo Customer"}'
```
