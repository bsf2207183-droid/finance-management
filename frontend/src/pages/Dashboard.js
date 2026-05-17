import React, { useEffect, useState, useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  FiTrendingUp, FiTrendingDown, FiDollarSign, FiActivity,
  FiPlus, FiArrowUpRight, FiArrowDownRight, FiZap,
  FiAlertTriangle, FiCheckCircle, FiAward, FiClock
} from 'react-icons/fi';
import { formatCurrency, formatDate } from '../utils/helpers';
import IncomeExpenseChart from '../components/IncomeExpenseChart';
import CategoryChart from '../components/CategoryChart';

// ── Skeleton loader ──────────────────────────────────────────────────────────
const Skeleton = ({ className = '' }) => (
  <div className={`skeleton ${className}`} />
);

// ── Financial Mood ───────────────────────────────────────────────────────────
function FinancialMood({ income, expenses, budget }) {
  const ratio = income > 0 ? expenses / income : 1;
  const budgetUsed = budget > 0 ? expenses / budget : 0;

  let mood, icon, color, bg, message;

  if (ratio < 0.5 && budgetUsed < 0.7) {
    mood = 'Excellent';
    icon = '🏆';
    color = 'text-emerald-700';
    bg = 'from-emerald-50 to-teal-50 border-emerald-200';
    message = 'You saved more than half your income this month. Outstanding!';
  } else if (ratio < 0.75 && budgetUsed < 0.9) {
    mood = 'On Track';
    icon = '✅';
    color = 'text-blue-700';
    bg = 'from-blue-50 to-indigo-50 border-blue-200';
    message = 'Your spending is well within healthy limits. Keep it up!';
  } else if (ratio < 1 && budgetUsed < 1) {
    mood = 'Watch Out';
    icon = '⚠️';
    color = 'text-amber-700';
    bg = 'from-amber-50 to-yellow-50 border-amber-200';
    message = 'You are spending a large portion of your income. Consider cutting back.';
  } else {
    mood = 'Overspending';
    icon = '🚨';
    color = 'text-rose-700';
    bg = 'from-rose-50 to-pink-50 border-rose-200';
    message = 'Your expenses exceed your income this month. Review your spending!';
  }

  return (
    <div className={`card p-5 bg-gradient-to-r ${bg} border animate-slide-up`}>
      <div className="flex items-center gap-4">
        <span className="text-4xl">{icon}</span>
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-0.5">Financial Mood</p>
          <p className={`text-xl font-bold ${color}`}>{mood}</p>
          <p className="text-sm text-gray-600 mt-0.5">{message}</p>
        </div>
      </div>
    </div>
  );
}

// ── Smart Insight Card ───────────────────────────────────────────────────────
function InsightCard({ icon, title, value, sub, color }) {
  return (
    <div className="insight-card">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-500 font-medium">{title}</p>
        <p className="text-sm font-bold text-gray-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ── Budget Progress Bar ──────────────────────────────────────────────────────
function BudgetBar({ label, spent, total, color }) {
  const pct = total > 0 ? Math.min((spent / total) * 100, 100) : 0;
  const isOver = pct >= 90;
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className={`text-xs font-semibold ${isOver ? 'text-rose-600' : 'text-gray-500'}`}>
          {pct.toFixed(0)}%
        </span>
      </div>
      <div className="progress-bar">
        <div
          className={`progress-fill ${isOver ? 'bg-gradient-to-r from-rose-400 to-rose-500' : color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

// ── Timeline Item ────────────────────────────────────────────────────────────
function TimelineItem({ transaction, currency }) {
  const isIncome = transaction.type === 'income';
  return (
    <div className="timeline-item">
      <div className={`timeline-dot ${isIncome ? 'bg-emerald-500' : 'bg-rose-500'}`}>
        {isIncome
          ? <FiTrendingUp className="w-3 h-3 text-white" />
          : <FiTrendingDown className="w-3 h-3 text-white" />
        }
      </div>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-gray-900">{transaction.title}</p>
          <p className="text-xs text-gray-400 mt-0.5">{transaction.category} · {formatDate(transaction.date)}</p>
        </div>
        <span className={`text-sm font-bold flex-shrink-0 ${isIncome ? 'text-emerald-600' : 'text-rose-600'}`}>
          {isIncome ? '+' : '-'}{formatCurrency(transaction.amount, currency)}
        </span>
      </div>
    </div>
  );
}

// ── Category icon map ────────────────────────────────────────────────────────
const CAT_ICONS = {
  'Food & Dining': '🍔', 'Transportation': '🚗', 'Shopping': '🛍️',
  'Entertainment': '🎬', 'Bills & Utilities': '💡', 'Healthcare': '🏥',
  'Education': '📚', 'Travel': '✈️', 'Housing': '🏠',
  'Insurance': '🛡️', 'Investment': '📈', 'Other': '📦',
  'Salary': '💼', 'Freelance': '💻', 'Business': '🏢',
  'Rental': '🏘️', 'Gift': '🎁', 'Bonus': '🎉',
};

// ── Main Dashboard ───────────────────────────────────────────────────────────
const Dashboard = () => {
  const { user } = useAuth();
  const { dashboardData, loading, fetchDashboardData } = useFinance();
  const [timeFilter, setTimeFilter] = useState('all');

  useEffect(() => { fetchDashboardData(); }, []); // eslint-disable-line

  const handleFilterChange = (filter) => {
    setTimeFilter(filter);
    const now = new Date();
    const params = filter === 'month'
      ? { startDate: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(), endDate: now.toISOString() }
      : filter === 'year'
        ? { startDate: new Date(now.getFullYear(), 0, 1).toISOString(), endDate: now.toISOString() }
        : {};
    fetchDashboardData(params);
  };

  const totalIncome   = dashboardData?.totalIncome   || 0;
  const totalExpenses = dashboardData?.totalExpenses || 0;
  const netBalance    = dashboardData?.netBalance    || 0;
  const totalTx       = dashboardData?.totalTransactions || 0;
  const budget        = user?.monthlyBudget || 0;

  // Top expense category
  const topCategory = useMemo(() => {
    const cats = dashboardData?.expensesByCategory;
    if (!cats || cats.length === 0) return null;
    return cats[0];
  }, [dashboardData]);

  // Savings rate
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100) : 0;

  const stats = [
    {
      name: 'Total Income',
      value: formatCurrency(totalIncome, user?.currency),
      icon: FiTrendingUp,
      gradient: 'from-emerald-500 to-teal-600',
      bg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      change: savingsRate > 0 ? `${savingsRate.toFixed(0)}% saved` : 'No savings',
      positive: savingsRate > 0,
    },
    {
      name: 'Total Expenses',
      value: formatCurrency(totalExpenses, user?.currency),
      icon: FiTrendingDown,
      gradient: 'from-rose-500 to-pink-600',
      bg: 'bg-rose-50',
      iconColor: 'text-rose-600',
      change: topCategory ? `Top: ${topCategory._id}` : 'No expenses',
      positive: false,
    },
    {
      name: 'Net Balance',
      value: formatCurrency(netBalance, user?.currency),
      icon: FiDollarSign,
      gradient: netBalance >= 0 ? 'from-blue-500 to-indigo-600' : 'from-rose-500 to-pink-600',
      bg: netBalance >= 0 ? 'bg-blue-50' : 'bg-rose-50',
      iconColor: netBalance >= 0 ? 'text-blue-600' : 'text-rose-600',
      change: netBalance >= 0 ? 'Positive balance' : 'Negative balance',
      positive: netBalance >= 0,
    },
    {
      name: 'Transactions',
      value: totalTx,
      icon: FiActivity,
      gradient: 'from-violet-500 to-purple-600',
      bg: 'bg-violet-50',
      iconColor: 'text-violet-600',
      change: 'All time',
      positive: true,
    },
  ];

  // Category budget bars (top 4 expense categories)
  const catBudgets = useMemo(() => {
    const cats = dashboardData?.expensesByCategory?.slice(0, 4) || [];
    const total = cats.reduce((s, c) => s + c.total, 0) || 1;
    const barColors = [
      'bg-gradient-to-r from-blue-400 to-blue-500',
      'bg-gradient-to-r from-violet-400 to-violet-500',
      'bg-gradient-to-r from-amber-400 to-amber-500',
      'bg-gradient-to-r from-teal-400 to-teal-500',
    ];
    return cats.map((c, i) => ({ label: c._id, spent: c.total, total, color: barColors[i] }));
  }, [dashboardData]);

  return (
    <div className="space-y-6 animate-page-enter">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'},{' '}
            <span className="text-gradient">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="mt-1 text-sm text-gray-500">Here's your financial overview for today.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/income"   className="btn btn-success btn-sm gap-1.5"><FiPlus className="w-3.5 h-3.5" /> Income</Link>
          <Link to="/expenses" className="btn btn-danger  btn-sm gap-1.5"><FiPlus className="w-3.5 h-3.5" /> Expense</Link>
        </div>
      </div>

      {/* ── Time filter ── */}
      <div className="flex gap-1 bg-white border border-gray-100 p-1 rounded-xl w-fit shadow-sm">
        {[{ key: 'all', label: 'All Time' }, { key: 'year', label: 'This Year' }, { key: 'month', label: 'This Month' }].map(f => (
          <button
            key={f.key}
            onClick={() => handleFilterChange(f.key)}
            className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${
              timeFilter === f.key
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* ── Financial Mood ── */}
      {loading
        ? <Skeleton className="h-24 w-full" />
        : <FinancialMood income={totalIncome} expenses={totalExpenses} budget={budget} />
      }

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32" />)
          : stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.name} className="stat-card group hover:-translate-y-0.5 transition-transform duration-200">
                  <div className="flex items-start justify-between">
                    <div className={`w-11 h-11 rounded-2xl ${stat.bg} flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${stat.iconColor}`} />
                    </div>
                    <span className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                      stat.positive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}>
                      {stat.positive ? <FiArrowUpRight className="w-3 h-3" /> : <FiArrowDownRight className="w-3 h-3" />}
                      {stat.change}
                    </span>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm text-gray-500 font-medium">{stat.name}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  </div>
                </div>
              );
            })
        }
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Income vs Expenses */}
        <div className="card lg:col-span-2">
          <div className="card-header">
            <h3 className="card-title">Income vs Expenses</h3>
            <p className="card-description">Monthly comparison for {new Date().getFullYear()}</p>
          </div>
          <div className="card-content" style={{ height: '280px' }}>
            {loading
              ? <Skeleton className="h-full w-full" />
              : <IncomeExpenseChart data={dashboardData} year={new Date().getFullYear()} />
            }
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Expense Categories</h3>
            <p className="card-description">Top spending areas</p>
          </div>
          <div className="card-content" style={{ height: '280px' }}>
            {loading
              ? <Skeleton className="h-full w-full" />
              : dashboardData?.expensesByCategory?.length > 0
                ? <CategoryChart data={dashboardData.expensesByCategory} type="expense" />
                : <div className="h-full flex items-center justify-center text-gray-400 text-sm">No expense data yet</div>
            }
          </div>
        </div>
      </div>

      {/* ── Smart Insights + Budget Tracker ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Smart Insights */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <FiZap className="w-5 h-5 text-amber-500" />
              <h3 className="card-title">Smart Insights</h3>
            </div>
            <p className="card-description">Personalized financial observations</p>
          </div>
          <div className="card-content space-y-3">
            {loading
              ? Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-16" />)
              : <>
                  <InsightCard
                    icon={<FiAward className="w-4 h-4 text-amber-600" />}
                    title="Savings Rate"
                    value={`${Math.max(0, savingsRate).toFixed(1)}%`}
                    sub={savingsRate >= 20 ? 'Great savings habit!' : savingsRate > 0 ? 'Try to save at least 20%' : 'No savings this period'}
                    color="bg-amber-50"
                  />
                  <InsightCard
                    icon={<FiAlertTriangle className="w-4 h-4 text-rose-600" />}
                    title="Top Expense Category"
                    value={topCategory ? `${CAT_ICONS[topCategory._id] || '📦'} ${topCategory._id}` : 'No expenses yet'}
                    sub={topCategory ? `${formatCurrency(topCategory.total, user?.currency)} spent` : ''}
                    color="bg-rose-50"
                  />
                  <InsightCard
                    icon={<FiCheckCircle className="w-4 h-4 text-emerald-600" />}
                    title="Budget Status"
                    value={budget > 0
                      ? totalExpenses > budget ? '🚨 Over budget' : `${((totalExpenses / budget) * 100).toFixed(0)}% used`
                      : 'No budget set'}
                    sub={budget > 0 ? `${formatCurrency(budget, user?.currency)} monthly limit` : 'Set a budget in Profile'}
                    color="bg-emerald-50"
                  />
                  <InsightCard
                    icon={<FiActivity className="w-4 h-4 text-blue-600" />}
                    title="Expense vs Income Ratio"
                    value={totalIncome > 0 ? `${((totalExpenses / totalIncome) * 100).toFixed(0)}%` : 'N/A'}
                    sub={totalIncome > 0 && totalExpenses / totalIncome < 0.8 ? 'Healthy ratio' : 'Consider reducing expenses'}
                    color="bg-blue-50"
                  />
                </>
            }
          </div>
        </div>

        {/* Budget Tracker */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <FiActivity className="w-5 h-5 text-blue-500" />
              <h3 className="card-title">Category Budget Tracker</h3>
            </div>
            <p className="card-description">Spending distribution across categories</p>
          </div>
          <div className="card-content space-y-4">
            {loading
              ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-10" />)
              : catBudgets.length > 0
                ? catBudgets.map(b => (
                    <BudgetBar key={b.label} label={`${CAT_ICONS[b.label] || '📦'} ${b.label}`} spent={b.spent} total={b.total} color={b.color} />
                  ))
                : <div className="text-center text-gray-400 text-sm py-8">No expense data to display</div>
            }
            {!loading && budget > 0 && (
              <div className="pt-2 border-t border-gray-100">
                <BudgetBar
                  label="💰 Monthly Budget"
                  spent={totalExpenses}
                  total={budget}
                  color="bg-gradient-to-r from-blue-400 to-blue-500"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Expense Story Timeline + Recent Transactions ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timeline */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <FiClock className="w-5 h-5 text-violet-500" />
              <h3 className="card-title">Expense Story</h3>
            </div>
            <p className="card-description">Your recent financial activity timeline</p>
          </div>
          <div className="card-content">
            {loading
              ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-14 mb-3" />)
              : dashboardData?.recentTransactions?.length > 0
                ? <div className="space-y-0">
                    {dashboardData.recentTransactions.slice(0, 6).map(tx => (
                      <TimelineItem key={tx._id} transaction={tx} currency={user?.currency} />
                    ))}
                  </div>
                : <div className="text-center text-gray-400 text-sm py-8">No transactions yet</div>
            }
          </div>
        </div>

        {/* Recent Transactions Table */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="card-title">Recent Transactions</h3>
                <p className="card-description">Latest financial activities</p>
              </div>
              <Link to="/reports" className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline">
                View all →
              </Link>
            </div>
          </div>
          <div className="card-content">
            {loading
              ? Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-12 mb-2" />)
              : <div className="space-y-2">
                  {dashboardData?.recentTransactions?.slice(0, 5).map(tx => (
                    <div key={tx._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${
                        tx.type === 'income' ? 'bg-emerald-50' : 'bg-rose-50'
                      }`}>
                        {CAT_ICONS[tx.category] || (tx.type === 'income' ? '💰' : '💸')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{tx.title}</p>
                        <p className="text-xs text-gray-400">{tx.category} · {formatDate(tx.date)}</p>
                      </div>
                      <span className={`text-sm font-bold flex-shrink-0 ${
                        tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, user?.currency)}
                      </span>
                    </div>
                  )) || <div className="text-center text-gray-400 text-sm py-8">No recent transactions</div>}
                </div>
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
