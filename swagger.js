const swaggerAutogen = require('swagger-autogen')();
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
    { name: 'Budgets', description: 'Budgets CRUD endpoints' }
  ],
  definitions: {
    Transaction: {
      _id: '60f7b2c4f1d2c842d8f0e123',
      amount: 120.5,
      description: 'Grocery shopping',
      category: 'Food',
      type: 'expense',
      date: '2025-10-04T12:34:56.789Z'
    },
    TransactionInput: {
      amount: 120.5,
      description: 'Grocery shopping',
      category: 'Food',
      type: 'expense',
      date: '2025-10-04'
    },
    Budget: {
      _id: '60f7b2c4f1d2c842d8f0e456',
      name: 'Food budget',
      limit: 300,
      period: 'monthly',
      category: 'Essentials',
      startDate: '2025-10-01T00:00:00.000Z'
    },
    BudgetInput: {
      name: 'Food budget',
      limit: 300,
      period: 'monthly',
      category: 'Essentials',
      startDate: '2025-10-01'
    }
  }
};

const outputFile = './swagger.json';
const endpointsFiles = ['./server.js'];

swaggerAutogen(outputFile, endpointsFiles, doc).then(() => {
  console.log('Swagger specification generated successfully.');
});
