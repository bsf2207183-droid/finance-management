const Income = require('../models/Income');
const Expense = require('../models/Expense');
const mongoose = require('mongoose');

// Helper to convert user ID to ObjectId
const getUserObjectId = (userId) => {
  return new mongoose.Types.ObjectId(userId);
};

// @desc    Get financial summary
// @route   GET /api/reports/summary
// @access  Private
const getFinancialSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = getUserObjectId(req.user.id);

    // Get total income and expenses
    const [totalIncome, totalExpenses] = await Promise.all([
      Income.getTotalIncome(userId, startDate, endDate),
      Expense.getTotalExpenses(userId, startDate, endDate)
    ]);

    // Get category breakdowns
    const [incomeByCategory, expensesByCategory] = await Promise.all([
      Income.getIncomeByCategory(userId, startDate, endDate),
      Expense.getExpensesByCategory(userId, startDate, endDate)
    ]);

    // Get recent transactions
    const recentTransactions = await getRecentTransactions(userId, 10);

    const summary = {
      totalIncome: totalIncome.total,
      totalExpenses: totalExpenses.total,
      netBalance: totalIncome.total - totalExpenses.total,
      totalTransactions: totalIncome.count + totalExpenses.count,
      incomeByCategory,
      expensesByCategory,
      recentTransactions,
      period: {
        startDate: startDate || 'All time',
        endDate: endDate || 'All time'
      }
    };

    res.status(200).json({
      success: true,
      data: {
        summary: {
          ...summary,
          expensesByCategory: expensesByCategory.map(cat => ({
            _id: cat._id,
            total: cat.total,
            count: cat.count,
            percentage: totalExpenses.total > 0 ? ((cat.total / totalExpenses.total) * 100).toFixed(2) : 0
          }))
        }
      }
    });
  } catch (error) {
    console.error('Get financial summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get monthly report
// @route   GET /api/reports/monthly/:year/:month
// @access  Private
const getMonthlyReport = async (req, res) => {
  try {
    const { year, month } = req.params;
    const userId = getUserObjectId(req.user.id);

    // Create date range for the month
    const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
    const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);

    // Get monthly data
    const [monthlyIncome, monthlyExpenses] = await Promise.all([
      Income.getTotalIncome(userId, startDate, endDate),
      Expense.getTotalExpenses(userId, startDate, endDate)
    ]);

    // Get category breakdowns
    const [incomeByCategory, expensesByCategory] = await Promise.all([
      Income.getIncomeByCategory(userId, startDate, endDate),
      Expense.getExpensesByCategory(userId, startDate, endDate)
    ]);

    // Get daily breakdown
    const dailyData = await getDailyBreakdown(userId, startDate, endDate);

    const report = {
      period: {
        year: parseInt(year),
        month: parseInt(month),
        monthName: startDate.toLocaleString('default', { month: 'long' }),
        startDate,
        endDate
      },
      summary: {
        totalIncome: monthlyIncome.total,
        totalExpenses: monthlyExpenses.total,
        netBalance: monthlyIncome.total - monthlyExpenses.total,
        totalTransactions: monthlyIncome.count + monthlyExpenses.count
      },
      incomeByCategory,
      expensesByCategory,
      dailyData
    };

    res.status(200).json({
      success: true,
      data: { report }
    });
  } catch (error) {
    console.error('Get monthly report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get yearly report
// @route   GET /api/reports/yearly/:year
// @access  Private
const getYearlyReport = async (req, res) => {
  try {
    const { year } = req.params;
    const userId = getUserObjectId(req.user.id);

    // Create date range for the year
    const startDate = new Date(parseInt(year), 0, 1);
    const endDate = new Date(parseInt(year), 11, 31, 23, 59, 59);

    // Get yearly data
    const [yearlyIncome, yearlyExpenses] = await Promise.all([
      Income.getTotalIncome(userId, startDate, endDate),
      Expense.getTotalExpenses(userId, startDate, endDate)
    ]);

    // Get monthly breakdown
    const monthlyData = await getMonthlyBreakdown(userId, parseInt(year));

    // Get category breakdowns
    const [incomeByCategory, expensesByCategory] = await Promise.all([
      Income.getIncomeByCategory(userId, startDate, endDate),
      Expense.getExpensesByCategory(userId, startDate, endDate)
    ]);

    const report = {
      period: {
        year: parseInt(year),
        startDate,
        endDate
      },
      summary: {
        totalIncome: yearlyIncome.total,
        totalExpenses: yearlyExpenses.total,
        netBalance: yearlyIncome.total - yearlyExpenses.total,
        totalTransactions: yearlyIncome.count + yearlyExpenses.count
      },
      monthlyData,
      incomeByCategory,
      expensesByCategory
    };

    res.status(200).json({
      success: true,
      data: { report }
    });
  } catch (error) {
    console.error('Get yearly report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get category report
// @route   GET /api/reports/category
// @access  Private
const getCategoryReport = async (req, res) => {
  try {
    const { startDate, endDate, type = 'expense' } = req.query;
    const userId = getUserObjectId(req.user.id);

    let categoryData;
    if (type === 'income') {
      categoryData = await Income.getIncomeByCategory(userId, startDate, endDate);
    } else {
      categoryData = await Expense.getExpensesByCategory(userId, startDate, endDate);
    }

    // Calculate percentages
    const total = categoryData.reduce((sum, item) => sum + item.total, 0);
    const categoryReport = categoryData.map(item => ({
      ...item,
      percentage: total > 0 ? ((item.total / total) * 100).toFixed(2) : 0
    }));

    res.status(200).json({
      success: true,
      data: {
        categoryReport,
        total,
        type,
        period: {
          startDate: startDate || 'All time',
          endDate: endDate || 'All time'
        }
      }
    });
  } catch (error) {
    console.error('Get category report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get balance trend
// @route   GET /api/reports/balance-trend
// @access  Private
const getBalanceTrend = async (req, res) => {
  try {
    const { startDate, endDate, period = 'monthly' } = req.query;
    const userId = getUserObjectId(req.user.id);

    let balanceTrend;
    if (period === 'daily') {
      balanceTrend = await getDailyBalanceTrend(userId, startDate, endDate);
    } else {
      balanceTrend = await getMonthlyBalanceTrend(userId, startDate, endDate);
    }

    res.status(200).json({
      success: true,
      data: {
        balanceTrend,
        period,
        dateRange: {
          startDate: startDate || 'All time',
          endDate: endDate || 'All time'
        }
      }
    });
  } catch (error) {
    console.error('Get balance trend error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Helper function to get recent transactions
const getRecentTransactions = async (userId, limit = 10) => {
  const [recentIncome, recentExpenses] = await Promise.all([
    Income.find({ user: userId })
      .sort({ date: -1 })
      .limit(limit)
      .select('title amount category date')
      .lean(),
    Expense.find({ user: userId })
      .sort({ date: -1 })
      .limit(limit)
      .select('title amount category date')
      .lean()
  ]);

  // Combine and sort by date
  const allTransactions = [
    ...recentIncome.map(item => ({ ...item, type: 'income' })),
    ...recentExpenses.map(item => ({ ...item, type: 'expense' }))
  ];

  return allTransactions
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, limit);
};

// Helper function to get daily breakdown
const getDailyBreakdown = async (userId, startDate, endDate) => {
  const [dailyIncome, dailyExpenses] = await Promise.all([
    Income.aggregate([
      {
        $match: {
          user: userId,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dayOfMonth: '$date' },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]),
    Expense.aggregate([
      {
        $match: {
          user: userId,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dayOfMonth: '$date' },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ])
  ]);

  // Combine daily data
  const daysInMonth = new Date(endDate.getFullYear(), endDate.getMonth() + 1, 0).getDate();
  const dailyData = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const incomeData = dailyIncome.find(item => item._id === day);
    const expenseData = dailyExpenses.find(item => item._id === day);

    dailyData.push({
      day,
      income: incomeData ? incomeData.total : 0,
      expenses: expenseData ? expenseData.total : 0,
      balance: (incomeData ? incomeData.total : 0) - (expenseData ? expenseData.total : 0)
    });
  }

  return dailyData;
};

// Helper function to get monthly breakdown
const getMonthlyBreakdown = async (userId, year) => {
  const [monthlyIncome, monthlyExpenses] = await Promise.all([
    Income.aggregate([
      {
        $match: {
          user: userId,
          date: {
            $gte: new Date(year, 0, 1),
            $lt: new Date(year + 1, 0, 1)
          }
        }
      },
      {
        $group: {
          _id: { $month: '$date' },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]),
    Expense.getMonthlyExpenses(userId, year)
  ]);

  // Combine monthly data
  const monthlyData = [];
  for (let month = 1; month <= 12; month++) {
    const incomeData = monthlyIncome.find(item => item._id === month);
    const expenseData = monthlyExpenses.find(item => item._id === month);

    monthlyData.push({
      month,
      monthName: new Date(year, month - 1).toLocaleString('default', { month: 'long' }),
      income: incomeData ? incomeData.total : 0,
      expenses: expenseData ? expenseData.total : 0,
      balance: (incomeData ? incomeData.total : 0) - (expenseData ? expenseData.total : 0)
    });
  }

  return monthlyData;
};

// Helper function to get monthly balance trend
const getMonthlyBalanceTrend = async (userId, startDate, endDate) => {
  // Implementation for monthly balance trend
  const currentDate = new Date();
  const start = startDate ? new Date(startDate) : new Date(currentDate.getFullYear() - 1, 0, 1);
  const end = endDate ? new Date(endDate) : currentDate;

  const balanceTrend = [];
  let runningBalance = 0;

  // Get initial balance before start date
  const [initialIncome, initialExpenses] = await Promise.all([
    Income.getTotalIncome(userId, null, start),
    Expense.getTotalExpenses(userId, null, start)
  ]);
  runningBalance = initialIncome.total - initialExpenses.total;

  // Calculate monthly balance changes
  const current = new Date(start);
  while (current <= end) {
    const monthStart = new Date(current.getFullYear(), current.getMonth(), 1);
    const monthEnd = new Date(current.getFullYear(), current.getMonth() + 1, 0);

    const [monthIncome, monthExpenses] = await Promise.all([
      Income.getTotalIncome(userId, monthStart, monthEnd),
      Expense.getTotalExpenses(userId, monthStart, monthEnd)
    ]);

    runningBalance += monthIncome.total - monthExpenses.total;

    balanceTrend.push({
      period: `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}`,
      balance: runningBalance,
      income: monthIncome.total,
      expenses: monthExpenses.total
    });

    current.setMonth(current.getMonth() + 1);
  }

  return balanceTrend;
};

// Helper function to get daily balance trend
const getDailyBalanceTrend = async (userId, startDate, endDate) => {
  // Implementation for daily balance trend
  const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const end = endDate ? new Date(endDate) : new Date();

  const balanceTrend = [];
  let runningBalance = 0;

  // Get initial balance before start date
  const [initialIncome, initialExpenses] = await Promise.all([
    Income.getTotalIncome(userId, null, start),
    Expense.getTotalExpenses(userId, null, start)
  ]);
  runningBalance = initialIncome.total - initialExpenses.total;

  // Calculate daily balance changes
  const current = new Date(start);
  while (current <= end) {
    const dayStart = new Date(current);
    const dayEnd = new Date(current.getFullYear(), current.getMonth(), current.getDate(), 23, 59, 59);

    const [dayIncome, dayExpenses] = await Promise.all([
      Income.getTotalIncome(userId, dayStart, dayEnd),
      Expense.getTotalExpenses(userId, dayStart, dayEnd)
    ]);

    runningBalance += dayIncome.total - dayExpenses.total;

    balanceTrend.push({
      date: current.toISOString().split('T')[0],
      balance: runningBalance,
      income: dayIncome.total,
      expenses: dayExpenses.total
    });

    current.setDate(current.getDate() + 1);
  }

  return balanceTrend;
};

module.exports = {
  getFinancialSummary,
  getMonthlyReport,
  getYearlyReport,
  getCategoryReport,
  getBalanceTrend
};