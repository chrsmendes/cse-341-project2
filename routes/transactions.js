const express = require('express');
const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

const router = express.Router();

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// GET all transactions
router.get('/', async (req, res) => {
  // #swagger.tags = ['Transactions']
  // #swagger.security = [{ BearerAuth: [] }]
  try {
    const transactions = await Transaction.find({ user: req.user.id });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single transaction
router.get('/:id', async (req, res) => {
  /* #swagger.tags = ['Transactions']
  #swagger.security = [{ BearerAuth: [] }]
     #swagger.parameters['id'] = {
       description: 'Transaction ID',
       required: true,
       type: 'string'
     }
     #swagger.responses[200] = {
       description: 'Transaction retrieved',
       schema: { $ref: '#/definitions/Transaction' }
     }
     #swagger.responses[400] = { description: 'Invalid id' }
     #swagger.responses[404] = { description: 'Not found' }
  */
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid transaction id' });
  }
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user.id });
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    res.json(transaction);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const isValidType = (type) => ['income', 'expense'].includes(type);
const isValidCurrency = (value) => typeof value === 'string' && /^[A-Za-z]{3}$/.test(value);

// POST new transaction
router.post('/', async (req, res) => {
  /* #swagger.tags = ['Transactions']
  #swagger.security = [{ BearerAuth: [] }]
     #swagger.parameters['body'] = {
       in: 'body',
       description: 'Transaction data',
       required: true,
       schema: { $ref: '#/definitions/TransactionInput' }
     }
     #swagger.responses[201] = {
       description: 'Transaction created',
       schema: { $ref: '#/definitions/Transaction' }
     }
  */
  const { amount, description, category, type, date, currency, notes } = req.body;

  if (typeof amount !== 'number') {
    return res.status(400).json({ message: 'Amount is required and must be a number' });
  }
  if (!description || typeof description !== 'string') {
    return res.status(400).json({ message: 'Description is required and must be a string' });
  }
  if (!category || typeof category !== 'string') {
    return res.status(400).json({ message: 'Category is required and must be a string' });
  }
  if (!type || !isValidType(type)) {
    return res.status(400).json({ message: 'Type is required and must be "income" or "expense"' });
  }
  if (date && Number.isNaN(Date.parse(date))) {
    return res.status(400).json({ message: 'Date, if provided, must be a valid date string' });
  }
  if (currency !== undefined && !isValidCurrency(currency)) {
    return res.status(400).json({ message: 'Currency, if provided, must be a 3-letter ISO code string' });
  }
  if (notes !== undefined) {
    if (typeof notes !== 'string' || notes.trim().length === 0 || notes.length > 500) {
      return res.status(400).json({ message: 'Notes, if provided, must be a non-empty string up to 500 characters' });
    }
  }

  const transactionData = {
    amount,
    description: description.trim(),
    category: category.trim(),
    type,
    date,
    user: req.user.id
  };

  if (currency !== undefined) {
    transactionData.currency = currency.toUpperCase();
  }
  if (notes !== undefined) {
    transactionData.notes = notes.trim();
  }

  const transaction = new Transaction(transactionData);
  try {
    const newTransaction = await transaction.save();
    res.status(201).json(newTransaction);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update transaction
router.put('/:id', async (req, res) => {
  /* #swagger.tags = ['Transactions']
  #swagger.security = [{ BearerAuth: [] }]
     #swagger.parameters['id'] = {
       description: 'Transaction ID',
       required: true,
       type: 'string'
     }
     #swagger.parameters['body'] = {
       in: 'body',
       description: 'Transaction data',
       required: true,
       schema: { $ref: '#/definitions/TransactionInput' }
     }
     #swagger.responses[200] = {
       description: 'Transaction updated',
       schema: { $ref: '#/definitions/Transaction' }
     }
     #swagger.responses[400] = { description: 'Validation error' }
     #swagger.responses[404] = { description: 'Not found' }
  */
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid transaction id' });
  }
  const updates = {};
  const { amount, description, category, type, date, currency, notes } = req.body;

  if (amount !== undefined) {
    if (typeof amount !== 'number') {
      return res.status(400).json({ message: 'Amount must be a number' });
    }
    updates.amount = amount;
  }
  if (description !== undefined) {
    if (typeof description !== 'string' || !description) {
      return res.status(400).json({ message: 'Description must be a non-empty string' });
    }
    updates.description = description.trim();
  }
  if (category !== undefined) {
    if (typeof category !== 'string' || !category) {
      return res.status(400).json({ message: 'Category must be a non-empty string' });
    }
    updates.category = category.trim();
  }
  if (type !== undefined) {
    if (!isValidType(type)) {
      return res.status(400).json({ message: 'Type must be "income" or "expense"' });
    }
    updates.type = type;
  }
  if (date !== undefined) {
    if (Number.isNaN(Date.parse(date))) {
      return res.status(400).json({ message: 'Date must be a valid date string' });
    }
    updates.date = date;
  }
  if (currency !== undefined) {
    if (!isValidCurrency(currency)) {
      return res.status(400).json({ message: 'Currency must be a 3-letter ISO code string' });
    }
    updates.currency = currency.toUpperCase();
  }
  if (notes !== undefined) {
    if (typeof notes !== 'string' || notes.trim().length === 0 || notes.length > 500) {
      return res.status(400).json({ message: 'Notes must be a non-empty string up to 500 characters' });
    }
    updates.notes = notes;
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'At least one valid field is required to update' });
  }

  try {
    const updatedTransaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      updates,
      { new: true, runValidators: true }
    );
    if (!updatedTransaction) return res.status(404).json({ message: 'Transaction not found' });
    res.json(updatedTransaction);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE transaction
router.delete('/:id', async (req, res) => {
  /* #swagger.tags = ['Transactions']
  #swagger.security = [{ BearerAuth: [] }]
     #swagger.parameters['id'] = {
       description: 'Transaction ID',
       required: true,
       type: 'string'
     }
     #swagger.responses[200] = { description: 'Deleted' }
     #swagger.responses[400] = { description: 'Invalid id' }
     #swagger.responses[404] = { description: 'Not found' }
  */
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid transaction id' });
  }
  try {
    const deletedTransaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });
    if (!deletedTransaction) return res.status(404).json({ message: 'Transaction not found' });
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;