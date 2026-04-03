# Finance Dashboard Backend

A role-based finance management backend built with Node.js, Express, and MongoDB. Built as part of the Zovryn backend assessment.

---

## Tech Stack

| Component        | Technology                       |
| ---------------- | -------------------------------- |
| Runtime          | Node.js                          |
| Framework        | Express.js v5                    |
| Database         | MongoDB + Mongoose               |
| Authentication   | JWT + httpOnly Cookie            |
| Validation       | Zod                              |
| Password Hashing | bcryptjs                         |
| Security         | Helmet, CORS, express-rate-limit |
| Logger           | Morgan                           |

---

## Project Structure

```
finance_dashboard/
├── index.js                   Entry point
├── seed.js                    Admin seed script
├── app/
│   ├── main.js                Server start
│   ├── bootstrap.js           App setup (middleware, routes)
│   ├── core/
│   │   ├── config.js          Environment config
│   │   └── services.js        JWT helpers (generateToken, sendTokenCookie)
│   ├── db/
│   │   └── dbConnect.js       MongoDB connection
│   ├── middlewares/
│   │   ├── authmiddleware.js  protect + restrict
│   │   ├── ratelimiter.js     Rate limiting
│   │   └── validate.js        Zod validation middleware
│   ├── models/
│   │   ├── User.js            User schema
│   │   └── finanicalrecord.js Financial record schema
│   └── api/v1/
│       ├── routes/            Route definitions
│       └── controllers/       Business logic
├── .env                       Environment variables
└── package.json
```

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create `.env` file

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/dashboard_assessment
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
ENVIRONMENT=development
```

### 3. Seed first Admin

```bash
node seed.js
# Email:    admin@company.com
# Password: Admin@123
```

### 4. Start server

```bash
npm start
```

### 5. Health check

```
GET http://localhost:3000/health
```

---

## Roles

| Role        | Who                | Can Do                               |
| ----------- | ------------------ | ------------------------------------ |
| **Viewer**  | Boss / Stakeholder | View dashboard + records             |
| **Analyst** | Accountant         | View records + insights + trends     |
| **Admin**   | Finance Manager    | Full access — manage users + records |

> Admin creates all users. No self-registration is allowed.

---

## Access Control Matrix

| Action                     | Viewer | Analyst | Admin |
| -------------------------- | ------ | ------- | ----- |
| View Dashboard Summary     | Yes    | Yes     | Yes   |
| View Financial Records     | Yes    | Yes     | Yes   |
| Filter Financial Records   | Yes    | Yes     | Yes   |
| View Monthly Trends        | No     | Yes     | Yes   |
| View Category Insights     | No     | Yes     | Yes   |
| Create Financial Record    | No     | No      | Yes   |
| Update Financial Record    | No     | No      | Yes   |
| Soft Delete Record         | No     | No      | Yes   |
| Hard Delete Record         | No     | No      | Yes   |
| Create User                | No     | No      | Yes   |
| Update User Role           | No     | No      | Yes   |
| Activate / Deactivate User | No     | No      | Yes   |
| Delete User                | No     | No      | Yes   |

---

## Middlewares

### 1. `protect` — Authentication Middleware

Verifies the JWT token on every protected route. Token can be sent via:

- `httpOnly Cookie` — set automatically on login
- `Authorization: Bearer <token>` header — for API clients like Postman

If token is missing, invalid, or expired — request is blocked with `401 Unauthorized`.
If user account is inactive — request is blocked with `403 Forbidden`.

### 2. `restrict(...roles)` — Role-Based Access Control

Applied after `protect`. Checks if the logged-in user's role is allowed to access the route.

````javascript
recordRouter.post("/record/create", protect, restrict("admin"), createRecord);
recordRouter.get(
  "/records",
  protect,
  restrict("admin", "analyst", "viewer"),
  getRecords,
);```

If role does not match — request is blocked with `403 Forbidden`.

### 3. `validate(schema)` — Zod Validation Middleware
Validates request body against a Zod schema before it reaches the controller.

```javascript
router.post("/login", validate(loginSchema), login);
````

If validation fails — returns `400 Bad Request` with detailed error messages.

### 4. `rateLimiter` — Rate Limiting

Prevents brute force and abuse using `express-rate-limit`.

- General APIs — max 100 requests per 15 minutes
- Auth APIs (login) — max 10 requests per 15 minutes

---

## Validation

All input validation is handled using **Zod schemas** via the `validate` middleware.

Validations include:

- Required field checks
- Type validation (string, number, date)
- Enum validation (role, status, category, type)
- Min/max length on name, notes, password
- Email format validation
- Amount must be a positive number greater than 0

Example error response when validation fails:

```json
{
  "success": false,
  "errors": [
    { "path": ["email"], "message": "Invalid email format" },
    { "path": ["amount"], "message": "Amount must be greater than 0" }
  ]
}
```

---

## API Endpoints

### Auth

| Method | Endpoint              | Access | Description             |
| ------ | --------------------- | ------ | ----------------------- |
| POST   | `/api/v1/auth/login`  | Public | Login and get token     |
| POST   | `/api/v1/auth/logout` | All    | Logout and clear cookie |
| GET    | `/api/v1/auth/me`     | All    | Get current user info   |

### Users (Admin only)

| Method | Endpoint                   | Description                |
| ------ | -------------------------- | -------------------------- |
| POST   | `/api/v1/create/user`      | Create new user            |
| GET    | `/api/v1/users`            | List all users             |
| PATCH  | `/api/v1/users/:id/role`   | Update user role           |
| PATCH  | `/api/v1/users/:id/status` | Activate / Deactivate user |
| DELETE | `/api/v1/users/:id`        | Delete user                |

### Financial Records

| Method | Endpoint                          | Access         | Description           |
| ------ | --------------------------------- | -------------- | --------------------- |
| POST   | `/api/v1/record/create`           | Admin          | Create record         |
| GET    | `/api/v1/records`                 | All            | List + filter records |
| GET    | `/api/v1/record/:id`              | Admin, Analyst | Single record         |
| PUT    | `/api/v1/records/:id`             | Admin          | Update record         |
| PATCH  | `/api/v1/records/:id/soft-delete` | Admin          | Soft delete           |
| DELETE | `/api/v1/records/:id`             | Admin          | Hard delete           |

### Dashboard

| Method | Endpoint                     | Access         | Description                     |
| ------ | ---------------------------- | -------------- | ------------------------------- |
| GET    | `/api/v1/dashboard/summary`  | All            | Total income, expense, balance  |
| GET    | `/api/v1/dashboard/trends`   | Admin, Analyst | Monthly trends                  |
| GET    | `/api/v1/dashboard/insights` | Admin, Analyst | Category wise + recent activity |

---

## Error Handling

All errors follow a consistent response format:

```json
{
  "success": false,
  "message": "Human readable error message",
  "error": "Detailed error — shown only in development mode"
}
```

| Status Code | Meaning                                 |
| ----------- | --------------------------------------- |
| 200         | OK — Success                            |
| 201         | Created                                 |
| 400         | Bad Request — Validation failed         |
| 401         | Unauthorized — Token missing or invalid |
| 403         | Forbidden — Role not allowed            |
| 404         | Not Found                               |
| 409         | Conflict — Duplicate entry              |
| 500         | Internal Server Error                   |

---

## Assumptions

- Admin is pre-created via seed script — no public registration
- Users cannot register themselves — only Admin can create new users
- Category is a fixed enum string — no separate collection needed
- Soft delete is preferred over hard delete to maintain audit trail
- JWT is stored in httpOnly cookie for browser security, and also returned in response body for API clients like Postman

---

## Author

**Ronak Varshney** — Zovryn Backend Assessment
