const express = require('express');
const {
  getExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  getExpenseCategories,
  getExpenseSummaryByCategory,
  getMonthlyExpenses
} = require('../controllers/expenseController');
const { protect } = require('../middleware/auth');
const { validateExpense } = require('../middleware/validation');

const router = express.Router();

// All routes are protected
router.use(protect);

router.route('/')
  .get(getExpenses)
  .post(validateExpense, createExpense);

router.route('/:id')
  .get(getExpense)
  .put(validateExpense, updateExpense)
  .delete(deleteExpense);

router.get('/categories/list', getExpenseCategories);
router.get('/summary/category', getExpenseSummaryByCategory);
router.get('/summary/monthly/:year', getMonthlyExpenses);

module.exports = router;