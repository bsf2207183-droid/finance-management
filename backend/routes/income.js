const express = require('express');
const {
  getIncomes,
  getIncome,
  createIncome,
  updateIncome,
  deleteIncome,
  getIncomeCategories,
  getIncomeSummaryByCategory
} = require('../controllers/incomeController');
const { protect } = require('../middleware/auth');
const { validateIncome } = require('../middleware/validation');

const router = express.Router();

// All routes are protected
router.use(protect);

router.route('/')
  .get(getIncomes)
  .post(validateIncome, createIncome);

router.route('/:id')
  .get(getIncome)
  .put(validateIncome, updateIncome)
  .delete(deleteIncome);

router.get('/categories/list', getIncomeCategories);
router.get('/summary/category', getIncomeSummaryByCategory);

module.exports = router;