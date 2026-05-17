const express = require('express');
const {
  getFinancialSummary,
  getMonthlyReport,
  getYearlyReport,
  getCategoryReport,
  getBalanceTrend
} = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/summary', getFinancialSummary);
router.get('/monthly/:year/:month', getMonthlyReport);
router.get('/yearly/:year', getYearlyReport);
router.get('/category', getCategoryReport);
router.get('/balance-trend', getBalanceTrend);

module.exports = router;