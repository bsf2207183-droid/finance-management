import React, { useEffect, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  FiTrendingUp,
  FiTrendingDown,
  FiDollarSign,
  FiPieChart,
  FiPlus,
  FiArrowUpRight,
  FiArrowDownRight
} from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/helpers';
import IncomeExpenseChart from '../components/IncomeExpenseChart';
import CategoryChart from '../components/CategoryChart';

const Dashboard = () => {
  const { user } = useAuth();
  const { dashboardData, loading, fetchDashboardData } = useFinance();
  const [timeFilter, setTimeFilter] = useState('all');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getFilterParams = () => {
    const now = new Date();
    switch (timeFilter) {
      case 'month':
        return {
          startDate: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
          endDate: now.toISOString()
        };
      case 'year':
        return {
          startDate: new Date(now.getFullYear(), 0, 1).toISOString(),
          endDate: now.toISOString()
        };
      default:
        return {};
    }
  };

  const handleFilterChange = (filter) => {
    setTimeFilter(filter);
    const params = filter === 'all' ? {} : getFilterParams();
    fetchDashboardData(params);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const stats = [
    {
      name: 'Total Income',
      value: formatCurrency(dashboardData?.totalIncome || 0, user?.currency),
      icon: FiTrendingUp,
      color: 'text-success-600',
      bgColor: 'bg-success-50',
      change: '+12%',
      changeType: 'positive'
    },
    {
      name: 'Total Expenses',
      value: formatCurrency(dashboardData?.totalExpenses || 0, user?.currency),
      icon: FiTrendingDown,
      color: 'text-danger-600',
      bgColor: 'bg-danger-50',
      change: '+8%',
      changeType: 'negative'
    },
    {
      name: 'Net Balance',
      value: formatCurrency(dashboardData?.netBalance || 0, user?.currency),
      icon: FiDollarSign,
      color: dashboardData?.netBalance >= 0 ? 'text-success-600' : 'text-danger-600',
      bgColor: dashboardData?.netBalance >= 0 ? 'bg-success-50' : 'bg-danger-50',
      change: '+4%',
      changeType: dashboardData?.netBalance >= 0 ? 'positive' : 'negative'
    },
    {
      name: 'Total Transactions',
      value: dashboardData?.totalTransactions || 0,
      icon: FiPieChart,
      color: 'text-primary-600',
      bgColor: 'bg-primary-50',
      change: '+16%',
      changeType: 'positive'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back, {user?.name}! Here's your financial overview.
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <Link
            to="/income"
            className="btn btn-success btn-sm"
          >
            <FiPlus className="w-4 h-4 mr-2" />
            Add Income
          </Link>
          <Link
            to="/expenses"
            className="btn btn-danger btn-sm"
          >
            <FiPlus className="w-4 h-4 mr-2" />
            Add Expense
          </Link>
        </div>
      </div>

      {/* Time Filter */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        {[
          { key: 'all', label: 'All Time' },
          { key: 'year', label: 'This Year' },
          { key: 'month', label: 'This Month' }
        ].map((filter) => (
          <button
            key={filter.key}
            onClick={() => handleFilterChange(filter.key)}
            className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
              timeFilter === filter.key
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="stat-card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`w-8 h-8 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {stat.value}
                      </div>
                      <div className={`ml-2 flex items-baseline text-sm font-semibold ${
                        stat.changeType === 'positive' ? 'text-success-600' : 'text-danger-600'
                      }`}>
                        {stat.changeType === 'positive' ? (
                          <FiArrowUpRight className="self-center flex-shrink-0 h-4 w-4" />
                        ) : (
                          <FiArrowDownRight className="self-center flex-shrink-0 h-4 w-4" />
                        )}
                        <span className="sr-only">
                          {stat.changeType === 'positive' ? 'Increased' : 'Decreased'} by
                        </span>
                        {stat.change}
                      </div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts and Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income vs Expenses Chart */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Income vs Expenses</h3>
            <p className="card-description">Monthly comparison for this year</p>
          </div>
          <div className="card-content h-96">
            <IncomeExpenseChart data={dashboardData} year={new Date().getFullYear()} />
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Expense Categories</h3>
            <p className="card-description">Top spending categories</p>
          </div>
          <div className="card-content h-96">
            {dashboardData?.expensesByCategory && dashboardData.expensesByCategory.length > 0 ? (
              <CategoryChart data={dashboardData.expensesByCategory} type="expense" />
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                <p>No expense data available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="card-title">Recent Transactions</h3>
              <p className="card-description">Your latest financial activities</p>
            </div>
            <Link
              to="/reports"
              className="text-sm font-medium text-primary-600 hover:text-primary-500"
            >
              View all
            </Link>
          </div>
        </div>
        <div className="card-content">
          <div className="overflow-hidden">
            <table className="table">
              <thead className="table-header">
                <tr>
                  <th className="table-head">Description</th>
                  <th className="table-head">Category</th>
                  <th className="table-head">Date</th>
                  <th className="table-head">Amount</th>
                </tr>
              </thead>
              <tbody>
                {dashboardData?.recentTransactions?.slice(0, 5).map((transaction) => (
                  <tr key={transaction._id} className="table-row">
                    <td className="table-cell">
                      <div className="flex items-center">
                        <div className={`w-2 h-2 rounded-full mr-3 ${
                          transaction.type === 'income' ? 'bg-success-500' : 'bg-danger-500'
                        }`} />
                        <span className="font-medium">{transaction.title}</span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className="badge badge-secondary">
                        {transaction.category}
                      </span>
                    </td>
                    <td className="table-cell text-gray-500">
                      {formatDate(transaction.date)}
                    </td>
                    <td className="table-cell">
                      <span className={`font-medium ${
                        transaction.type === 'income' ? 'text-success-600' : 'text-danger-600'
                      }`}>
                        {transaction.type === 'income' ? '+' : '-'}
                        {formatCurrency(transaction.amount, user?.currency)}
                      </span>
                    </td>
                  </tr>
                )) || (
                  <tr>
                    <td colSpan="4" className="table-cell text-center text-gray-500 py-8">
                      No recent transactions
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;