# Finance Management API

A simple REST API for managing financial transactions and budgets using Node.js, Express, and MongoDB.

## Setup

1. Clone the repository.
2. Install dependencies: `npm install`
3. Create a `.env` file with your MongoDB URI:
   ```
   MONGODB_URI=mongodb+srv://your-username:your-password@cluster0.mongodb.net/finance-db?retryWrites=true&w=majority
   PORT=3000
   ```
4. Run the server (Swagger documentation is regenerated automatically before the server starts):

```bash
npm start
```

To refresh the Swagger spec without starting the server, run:

```bash
npm run swagger
```

## API Endpoints

Two collections are available: `transactions` and `budgets`. Each supports the standard CRUD operations with request validation and consistent error responses.

### GET /api/transactions
Retrieve all transactions.

**Response:** Array of transaction objects.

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
