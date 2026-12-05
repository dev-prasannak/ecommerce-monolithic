# E-commerce Monolithic API

A REST API for an e-commerce backend, built with Node.js, Express, and MongoDB. It follows a monolithic architecture (routes, controllers, services, repositories), with JWT authentication, role-based access control, a shopping cart, order placement with stock management, and automated tests and security checks through GitHub Actions.

## Features

- User registration and login with bcrypt password hashing
- JWT-based authentication with protected routes
- Role-based authorization (`customer` and `admin`)
- Product browsing, with admin-only create, update, and deactivate
- Shopping cart with stock validation
- Order placement with atomic stock reservation and automatic stock restoration on cancellation
- Order status workflow with enforced transitions
- Request input validation with Zod
- Structured logging with Pino and request IDs
- Centralized error handling
- Automated checks in CI: formatting, tests, dependency audit, secret scanning, and CodeQL

## Tech Stack

| Area | Technology |
|---|---|
| Runtime | Node.js 20+ |
| Framework | Express |
| Database | MongoDB with Mongoose |
| Validation | Zod |
| Authentication | JSON Web Tokens, bcrypt |
| Logging | Pino |
| Testing | Jest, Supertest |
| CI/CD | GitHub Actions |

## Architecture

Each feature is a module under `src/modules`. Within a module, each layer has one responsibility:

```
Request
  → Routes           which URL and method, which middleware to run
  → Middleware       validation, authentication, authorization
  → Controller       reads the request, calls the service, shapes the response
  → Service          business rules (duplicate checks, pricing, stock, status changes)
  → Repository       all database queries
  → Model            schema, field rules, indexes
  → MongoDB
```

Shared code lives in `src/utils` (JWT helpers, `AppError`, `catchAsync`), `src/middlewares`, `src/config`, and `src/logger`.

### Project structure

```
src/
├── app.js                  Express app setup and route registration
├── server.js               Starts the HTTP server and connects to MongoDB
├── config/                 Environment and database configuration
├── logger/                 Pino logger
├── middlewares/            Validation, authentication, error handling
├── modules/
│   ├── auth/               Register, login, current user, role checks
│   ├── products/           Product catalog
│   ├── cart/               Shopping cart
│   └── orders/             Order placement and status management
├── utils/                  JWT, AppError, catchAsync
└── scripts/
    └── format-code.mjs     Formats project code files
tests/                      Jest and Supertest tests
.github/workflows/ci.yml    CI pipeline
```

### Design decisions

- **Separation of concerns.** Controllers don't touch the database, and repositories don't know about HTTP. Business rules live in services, so they can be tested without a server.
- **Validation at the edge.** Zod rejects invalid input before it reaches business logic.
- **Security by default.** Passwords are never returned in responses (`select: false` on the model). Login errors don't reveal whether an email is registered. Users can't set their own role during registration.
- **Consistent stock handling.** Stock is reserved with an atomic conditional update, so two customers can't buy the last item at the same time. If an order fails partway through, stock is restored.
- **Price snapshots.** Order items store the name and price at the time of purchase, so later price changes don't alter past orders.

## Getting Started

### Prerequisites

- Node.js 20 or later
- npm
- MongoDB, either local (`mongodb://localhost:27017`) or a free MongoDB Atlas cluster

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/ecommerce-layered-api.git
cd ecommerce-layered-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRES_IN=1d
BCRYPT_SALT_ROUNDS=10
```

Never commit `.env`. It's already listed in `.gitignore`.

### 4. Start the server

```bash
npm run dev      # development, restarts on file changes
npm start        # production-style start
```

The API runs at `http://localhost:5000`. Check that it's up:

```bash
curl http://localhost:5000/health
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the server with nodemon |
| `npm start` | Start the server |
| `npm test` | Run the test suite |
| `npm run test:watch` | Run tests in watch mode |
| `npm run format` | Format all code files |
| `npm run format:check` | Check formatting without changing files |

## API Overview

All routes are prefixed with `/api`.

### Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a customer account |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |
| GET | `/api/auth/me` | Logged in | Get the current user |
| GET | `/api/auth/admin-only` | Admin | Example of role-protected route |

### Products

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/products` | Public | List active products |
| POST | `/api/products` | Admin | Create a product |
| PATCH | `/api/products/:id` | Admin | Update a product |
| DELETE | `/api/products/:id` | Admin | Deactivate a product |

### Cart

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/cart` | Logged in | View the cart |
| POST | `/api/cart/items` | Logged in | Add an item |
| PATCH | `/api/cart/items/:productId` | Logged in | Change an item's quantity |
| DELETE | `/api/cart/items/:productId` | Logged in | Remove an item |
| DELETE | `/api/cart` | Logged in | Clear the cart |

### Orders

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/orders` | Logged in | Place an order from the cart |
| GET | `/api/orders` | Logged in | List your orders |
| GET | `/api/orders/:id` | Owner or admin | View one order |
| PATCH | `/api/orders/:id/cancel` | Owner (pending only) or admin | Cancel an order |
| PATCH | `/api/orders/:id/status` | Admin | Move an order through its status workflow |

Order statuses flow `pending → paid → shipped → delivered`. An order can be cancelled while it's `pending` or `paid`.

### Example: register, log in, and place an order

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"<your-password>"}'

# Log in and copy the token from the response
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"<your-password>"}'

# Add a product to the cart
curl -X POST http://localhost:5000/api/cart/items \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"productId":"<product-id>","quantity":2}'

# Place the order
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"shippingAddress":{"fullName":"John Doe","phone":"9876543210","addressLine1":"12 Park Street","city":"Pune","state":"Maharashtra","postalCode":"411001","country":"India"}}'
```

## Testing

```bash
npm test
```

Tests use Jest and Supertest to call the API routes and check the responses. They need a running MongoDB instance, which the CI pipeline starts automatically.

## Continuous Integration

Every push and pull request to `main` runs the following checks through GitHub Actions:

1. **Format check.** Code must match the project's style.
2. **Tests.** Run against a temporary MongoDB container.
3. **Dependency audit.** Fails on high or critical vulnerabilities in production dependencies.
4. **Secret scan.** Gitleaks checks for accidentally committed credentials.
5. **CodeQL.** Static analysis for security issues in the code.

## Roadmap

These features are planned and not yet implemented:

- [ ] Redis caching for product listings
- [ ] Rate limiting on authentication endpoints
- [ ] RabbitMQ for background jobs, such as order confirmation emails
- [ ] Payment gateway integration
- [ ] Refresh tokens and logout with token revocation
- [ ] Docker setup for one-command local development
- [ ] Swagger/OpenAPI documentation

## License

This project is licensed under the MIT License.