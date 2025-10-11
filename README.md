# Finance Management API

A simple REST API for managing financial transactions and budgets using Node.js, Express, and MongoDB.

## Setup

1. Clone the repository.
2. Install dependencies: `npm install`
3. Create a `.env` file with your MongoDB URI and authentication secrets:
   ```
   MONGODB_URI=mongodb+srv://your-username:your-password@cluster0.mongodb.net/finance-db?retryWrites=true&w=majority
   PORT=3000
   SESSION_SECRET=superSecureSessionSecret
   JWT_SECRET=superSecureJwtSecret
   JWT_EXPIRES_IN=1h
   GITHUB_CLIENT_ID=your-github-client-id
   GITHUB_CLIENT_SECRET=your-github-client-secret
   GITHUB_CALLBACK_URL=https://your-render-url.onrender.com/api/auth/github/callback
   ```
     You can generate strong random values for `SESSION_SECRET` and `JWT_SECRET` with:

     ```bash
     npm run generate-secret
     ```

     Run the command twice (or copy the output twice) so each secret is unique.
4. Run the server (Swagger documentation is regenerated automatically before the server starts):

```bash
npm start
```

To refresh the Swagger spec without starting the server, run:

```bash
npm run swagger
```

## API Endpoints

Two collections are available: `transactions` and `budgets`. Each supports the standard CRUD operations with request validation and consistent error responses. All routes require a valid Bearer token obtained through the authentication flow and only return or modify data owned by the authenticated user.

## Authentication

### Register (Local Account)

`POST /api/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!"
}
```

**Response:** Returns a JWT and user profile. Passwords are hashed using `bcryptjs` before storage.

### Login (Local Account)

`POST /api/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "Password123!"
}
```

**Response:** Returns a JWT and user profile.

### GitHub OAuth

1. Navigate to `/api/auth/github` in a browser.
2. Authenticate with GitHub and approve access.
3. The callback responds with a JWT and user profile you can use in the Authorization header.

When using Swagger UI:

- Click the **Authorize** button.
- Paste your token in the dialog **including** the prefix, for example `Bearer eyJhb...`.
- Once authorized, all protected requests in Swagger automatically include the header—no need to add it manually per route.

> **Note:** Every transaction or budget created through the API is automatically linked to the authenticated user. Any legacy documents created before this feature must be updated with a valid `user` ObjectId to remain accessible.

### Logout

`POST /api/auth/logout`

Clears the server session (when used) and reminds the client to discard the token.

### Protected Profile

`GET /api/auth/profile`

Requires an `Authorization: Bearer <token>` header and returns the authenticated user details.

### GET /api/transactions
Retrieve all transactions.

**Response:** Array of transaction objects (requires Authorization header).

> Only the transactions belonging to the authenticated user are returned.

### GET /api/transactions/:id
Retrieve a single transaction by ID.

**Response:** Transaction object or 404 if not found.

### POST /api/transactions
Create a new transaction.

**Request Body:**
```json
{
  "amount": 100.5,
  "description": "Grocery shopping",
  "category": "Food",
  "type": "expense",
  "date": "2025-10-04"
}
```

**Response:** The created transaction object.

**Validation:**
- `amount`: Required, number
- `description`: Required, string
- `category`: Required, string
- `type`: Required, "income" or "expense"
- `date`: Optional, valid date string

### PUT /api/transactions/:id
Update an existing transaction.

**Request Body:** At least one of the POST fields; partial updates allowed.

**Response:** The updated transaction object.

### DELETE /api/transactions/:id
Delete a transaction by ID.

**Response:** `{ "message": "Transaction deleted" }`

### GET /api/budgets
Retrieve all budgets.

**Response:** Array of budget objects.

> Only the budgets belonging to the authenticated user are returned.

### GET /api/budgets/:id
Retrieve a single budget by ID.

**Response:** Budget object or 404 if not found.

### POST /api/budgets
Create a new budget.

**Request Body:**
```json
{
  "name": "Food",
  "limit": 300,
  "period": "monthly",
  "category": "Essentials",
  "startDate": "2025-10-01"
}
```

**Validation:**
- `name`: Required, string
- `limit`: Required, number
- `period`: Required, "weekly", "monthly", or "annual"
- `category`: Required, string
- `startDate`: Optional, valid date string

**Response:** The created budget object.

### PUT /api/budgets/:id
Update an existing budget.

**Request Body:** At least one of the POST fields; partial updates allowed.

**Response:** The updated budget object.

### DELETE /api/budgets/:id
Delete a budget by ID.

**Response:** `{ "message": "Budget deleted" }`

## Error Handling
- 400: Bad Request (validation errors)
- 404: Not Found
- 500: Internal Server Error

## API Documentation

Swagger documentation is generated with [`swagger-autogen`](https://www.npmjs.com/package/swagger-autogen) using the route annotations in `routes/transactions.js` and `routes/budgets.js`.

- Interactive Swagger UI: http://localhost:3000/api-docs
- Raw OpenAPI document: http://localhost:3000/swagger.json
