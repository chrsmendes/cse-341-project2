const swaggerAutogen = require('swagger-autogen')();
const fs = require('fs');
require('dotenv').config();

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || 'localhost';
const SCHEME = process.env.SCHEME || 'https';

const doc = {
  info: {
    title: 'Finance Management API',
    description: 'CRUD API for managing transactions and budgets.'
  },
  host: `${HOST}:${PORT}`,
  schemes: [SCHEME],
  basePath: '/',
  consumes: ['application/json'],
  produces: ['application/json'],
  tags: [
    { name: 'Transactions', description: 'Transactions CRUD endpoints' },
    { name: 'Budgets', description: 'Budgets CRUD endpoints' },
    { name: 'Auth', description: 'Authentication and authorization endpoints' }
  ],
  securityDefinitions: {
    BearerAuth: {
      type: 'apiKey',
      name: 'Authorization',
      in: 'header',
      description: 'JWT Authorization header using the Bearer scheme. Enter your token as: Bearer <jwt-token>'
    }
  },
  definitions: {
    Transaction: {
      _id: '60f7b2c4f1d2c842d8f0e123',
      amount: 120.5,
      description: 'Grocery shopping',
      category: 'Food',
      type: 'expense',
      date: '2025-10-04T12:34:56.789Z',
      currency: 'USD',
      notes: 'Weekly grocery run with coupons applied',
      createdAt: '2025-10-04T13:00:00.000Z',
      updatedAt: '2025-10-04T13:05:42.000Z',
      user: '65123abc456def7890123456'
    },
    TransactionInput: {
      amount: 120.5,
      description: 'Grocery shopping',
      category: 'Food',
      type: 'expense',
      date: '2025-10-04',
      currency: 'USD',
      notes: 'Weekly grocery run with coupons applied'
    },
    Budget: {
      _id: '60f7b2c4f1d2c842d8f0e456',
      name: 'Food budget',
      limit: 300,
      period: 'monthly',
      category: 'Essentials',
      startDate: '2025-10-01T00:00:00.000Z',
      currency: 'USD',
      notes: 'Focused on fresh produce and pantry staples',
      alertsEnabled: true,
      createdAt: '2025-09-30T18:43:12.123Z',
      updatedAt: '2025-10-02T08:11:04.987Z',
      user: '65123abc456def7890123456'
    },
    BudgetInput: {
      name: 'Food budget',
      limit: 300,
      period: 'monthly',
      category: 'Essentials',
      startDate: '2025-10-01',
      currency: 'USD',
      notes: 'Trim eating out to once a week.',
      alertsEnabled: false
    },
    User: {
      _id: '65123abc456def7890123456',
      name: 'John Doe',
      email: 'john@example.com',
      provider: 'local'
    }
  }
};

const outputFile = './swagger.json';
const endpointsFiles = ['./server.js'];

swaggerAutogen(outputFile, endpointsFiles, doc).then(async () => {
  try {
    const raw = fs.readFileSync(outputFile, 'utf-8');
    const swaggerDoc = JSON.parse(raw);

    Object.values(swaggerDoc.paths || {}).forEach((pathItem) => {
      Object.values(pathItem || {}).forEach((operation) => {
        if (operation && Array.isArray(operation.parameters)) {
          operation.parameters = operation.parameters.filter((param) => param.name !== 'authorization');
          if (operation.parameters.length === 0) {
            delete operation.parameters;
          }
        }
      });
    });

    fs.writeFileSync(outputFile, JSON.stringify(swaggerDoc, null, 2));
    console.log('Swagger specification generated successfully.');
  } catch (err) {
    console.error('Failed to post-process Swagger specification:', err);
  }
});
