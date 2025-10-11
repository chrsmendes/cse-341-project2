const express = require('express');
const mongoose = require('mongoose');
const Budget = require('../models/Budget');

const router = express.Router();

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);
const isValidPeriod = (period) => ['weekly', 'monthly', 'annual'].includes(period);

// GET all budgets
router.get('/', async (req, res) => {
  // #swagger.tags = ['Budgets']
  // #swagger.security = [{ BearerAuth: [] }]
  try {
    const budgets = await Budget.find({ user: req.user.id });
    res.json(budgets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single budget
router.get('/:id', async (req, res) => {
  /* #swagger.tags = ['Budgets']
  #swagger.security = [{ BearerAuth: [] }]
     #swagger.parameters['id'] = {
       description: 'Budget ID',
       required: true,
       type: 'string'
     }
     #swagger.responses[200] = {
       description: 'Budget retrieved',
       schema: { $ref: '#/definitions/Budget' }
     }
     #swagger.responses[400] = { description: 'Invalid id' }
     #swagger.responses[404] = { description: 'Not found' }
  */
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid budget id' });
  }
  try {
    const budget = await Budget.findOne({ _id: req.params.id, user: req.user.id });
    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    res.json(budget);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST new budget
router.post('/', async (req, res) => {
  /* #swagger.tags = ['Budgets']
  #swagger.security = [{ BearerAuth: [] }]
     #swagger.parameters['body'] = {
       in: 'body',
       description: 'Budget data',
       required: true,
       schema: { $ref: '#/definitions/BudgetInput' }
     }
     #swagger.responses[201] = {
       description: 'Budget created',
       schema: { $ref: '#/definitions/Budget' }
     }
  */
  const { name, limit, period, category, startDate, currency, notes, alertsEnabled } = req.body;

  if (!name || typeof name !== 'string') {
    return res.status(400).json({ message: 'Name is required and must be a string' });
  }
  if (typeof limit !== 'number') {
    return res.status(400).json({ message: 'Limit is required and must be a number' });
  }
  if (!period || !isValidPeriod(period)) {
    return res.status(400).json({ message: 'Period is required and must be weekly, monthly, or annual' });
  }
  if (!category || typeof category !== 'string') {
    return res.status(400).json({ message: 'Category is required and must be a string' });
  }
  if (startDate && Number.isNaN(Date.parse(startDate))) {
    return res.status(400).json({ message: 'Start date, if provided, must be a valid date string' });
  }
  if (currency !== undefined) {
    if (typeof currency !== 'string' || !/^[A-Za-z]{3}$/.test(currency)) {
      return res.status(400).json({ message: 'Currency, if provided, must be a 3-letter ISO code string' });
    }
  }
  if (notes !== undefined) {
    if (typeof notes !== 'string' || notes.trim().length === 0 || notes.length > 500) {
      return res.status(400).json({ message: 'Notes, if provided, must be a non-empty string up to 500 characters' });
    }
  }
  if (alertsEnabled !== undefined && typeof alertsEnabled !== 'boolean') {
    return res.status(400).json({ message: 'Alerts enabled flag, if provided, must be a boolean' });
  }

  const budgetData = {
    name: name.trim(),
    limit,
    period,
    category: category.trim(),
    startDate,
    user: req.user.id
  };

  if (currency !== undefined) {
    budgetData.currency = currency.toUpperCase();
  }
  if (notes !== undefined) {
    budgetData.notes = notes.trim();
  }
  if (alertsEnabled !== undefined) {
    budgetData.alertsEnabled = alertsEnabled;
  }

  const budget = new Budget(budgetData);

  try {
    const newBudget = await budget.save();
    res.status(201).json(newBudget);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update budget
router.put('/:id', async (req, res) => {
  /* #swagger.tags = ['Budgets']
  #swagger.security = [{ BearerAuth: [] }]
     #swagger.parameters['id'] = {
       description: 'Budget ID',
       required: true,
       type: 'string'
     }
     #swagger.parameters['body'] = {
       in: 'body',
       description: 'Budget data',
       required: true,
       schema: { $ref: '#/definitions/BudgetInput' }
     }
     #swagger.responses[200] = {
       description: 'Budget updated',
       schema: { $ref: '#/definitions/Budget' }
     }
     #swagger.responses[400] = { description: 'Validation error' }
     #swagger.responses[404] = { description: 'Not found' }
  */
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid budget id' });
  }

  const updates = {};
  const { name, limit, period, category, startDate, currency, notes, alertsEnabled } = req.body;

  if (name !== undefined) {
    if (typeof name !== 'string' || !name) {
      return res.status(400).json({ message: 'Name must be a non-empty string' });
    }
    updates.name = name.trim();
  }
  if (limit !== undefined) {
    if (typeof limit !== 'number') {
      return res.status(400).json({ message: 'Limit must be a number' });
    }
    updates.limit = limit;
  }
  if (period !== undefined) {
    if (!isValidPeriod(period)) {
      return res.status(400).json({ message: 'Period must be weekly, monthly, or annual' });
    }
    updates.period = period;
  }
  if (category !== undefined) {
    if (typeof category !== 'string' || !category) {
      return res.status(400).json({ message: 'Category must be a non-empty string' });
    }
    updates.category = category.trim();
  }
  if (startDate !== undefined) {
    if (Number.isNaN(Date.parse(startDate))) {
      return res.status(400).json({ message: 'Start date must be a valid date string' });
    }
    updates.startDate = startDate;
  }
  if (currency !== undefined) {
    if (typeof currency !== 'string' || !/^[A-Za-z]{3}$/.test(currency)) {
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
  if (alertsEnabled !== undefined) {
    if (typeof alertsEnabled !== 'boolean') {
      return res.status(400).json({ message: 'Alerts enabled flag must be a boolean' });
    }
    updates.alertsEnabled = alertsEnabled;
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'At least one valid field is required to update' });
  }

  try {
    const updatedBudget = await Budget.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      updates,
      { new: true, runValidators: true }
    );
    if (!updatedBudget) {
      return res.status(404).json({ message: 'Budget not found' });
    }
    res.json(updatedBudget);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE budget
router.delete('/:id', async (req, res) => {
  /* #swagger.tags = ['Budgets']
  #swagger.security = [{ BearerAuth: [] }]
     #swagger.parameters['id'] = {
       description: 'Budget ID',
       required: true,
       type: 'string'
     }
     #swagger.responses[200] = { description: 'Deleted' }
     #swagger.responses[400] = { description: 'Invalid id' }
     #swagger.responses[404] = { description: 'Not found' }
  */
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid budget id' });
  }
  try {
    const deletedBudget = await Budget.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });
    if (!deletedBudget) {
      return res.status(404).json({ message: 'Budget not found' });
    }
    res.json({ message: 'Budget deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
