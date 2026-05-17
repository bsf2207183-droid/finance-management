import React, { useState, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { FiDownload } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate, exportToCSV, getMonthName } from '../utils/helpers';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import CategoryChart from '../components/CategoryChart';
import BalanceTrendChart from '../components/BalanceTrendChart';

const Reports = () => {
  const { user } = useAuth();
  const { reportsData, loading, fetchReportsData } = useFinance();

  const [reportType, setReportType] = useState('summary');
  const [dateRange, setDateRange] = useState('month');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [categoryType, setCategoryType] = useState('expense');

  useEffect(() => {
    loadReportData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportType, dateRange, selectedYear, selectedMonth, categoryType]);

  const loadReportData = () => {
    const params = getReportParams();
    fetchReportsData(reportType, params);
  };

  const getReportParams = () => {
    let params = {};
    switch (reportType) {
      case 'monthly':
        params = { year: selectedYear, month: selectedMonth };
        break;
      case 'yearly':
        params = { year: selectedYear };
        break;
      case 'category':
        params = { type: categoryType };
        if (dateRange === 'month') {
          params.startDate = new Date(selectedYear, selectedMonth - 1, 1).toISOString();
          params.endDate = new Date(selectedYear, selectedMonth, 0).toISOString();
        } else if (dateRange === 'year') {
          params.startDate = new Date(selectedYear, 0, 1).toISOString();
          params.endDate = new Date(selectedYear, 11, 31).toISOString();
        }
        break;
      case 'balance-trend':
        params = { period: 'monthly' };
        if (dateRange === 'year') {
          params.startDate = new Date(selectedYear, 0, 1).toISOString();
          params.endDate = new Date(selectedYear, 11, 31).toISOString();
        }
        break;
      default:
        if (dateRange === 'month') {
          params.startDate = new Date(selectedYear, selectedMonth - 1, 1).toISOString();
          params.endDate = new Date(selectedYear, selectedMonth, 0).toISOString();
        } else if (dateRange === 'year') {
          params.startDate = new Date(selectedYear, 0, 1).toISOString();
          params.endDate = new Date(selectedYear, 11, 31).toISOString();
        }
    }
    return params;
  };

  const handleExportCSV = () => {
    if (!reportsData) return toast.error('No data to export');

    let exportData = [];
    let filename = 'financial-report.csv';

    switch (reportType) {
      case 'summary':
        exportData = [
          {
            'Report Type': 'Financial Summary',
            'Total Income': reportsData.summary?.totalIncome || 0,
            'Total Expenses': reportsData.summary?.totalExpenses || 0,
            'Net Balance': reportsData.summary?.netBalance || 0,
            'Total Transactions': reportsData.summary?.totalTransactions || 0,
            'Period': `${reportsData.summary?.period?.startDate || ''} to ${reportsData.summary?.period?.endDate || ''}`
          }
        ];
        filename = 'financial-summary.csv';
        break;
      case 'category':
        exportData = reportsData.categoryReport?.map(item => ({
          Category: item._id,
          Amount: item.total,
          Percentage: item.percentage,
          'Transaction Count': item.count
        })) || [];
        filename = `${categoryType}-by-category.csv`;
        break;
      case 'monthly':
        exportData = reportsData.report?.dailyData?.map(item => ({
          Day: item.day,
          Income: item.income,
          Expenses: item.expenses,
          Balance: item.balance
        })) || [];
        filename = `monthly-report-${selectedYear}-${selectedMonth}.csv`;
        break;
      case 'yearly':
        exportData = reportsData.report?.monthlyData?.map(item => ({
          Month: item.monthName,
          Income: item.income,
          Expenses: item.expenses,
          Balance: item.balance
        })) || [];
        filename = `yearly-report-${selectedYear}.csv`;
        break;
      default:
        return toast.error('Export not available for this report type');
    }

    if (!exportData.length) return toast.error('No data to export');

    exportToCSV(exportData, filename);
    toast.success('Report exported successfully');
  };

  const handleExportPDF = () => {
    if (!reportsData) return toast.error('No data to export');

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    doc.setFontSize(20);
    doc.text('Financial Report', pageWidth / 2, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.text(`Generated on: ${formatDate(new Date())}`, pageWidth / 2, 30, { align: 'center' });
    doc.text(`User: ${user?.name || ''}`, pageWidth / 2, 40, { align: 'center' });

    let yPosition = 60;

    switch (reportType) {
      case 'summary':
        const summary = reportsData.summary;
        if (!summary) break;

        doc.setFontSize(16);
        doc.text('Financial Summary', 20, yPosition);
        yPosition += 20;

        const summaryData = [
          ['Total Income', formatCurrency(summary.totalIncome || 0, user?.currency)],
          ['Total Expenses', formatCurrency(summary.totalExpenses || 0, user?.currency)],
          ['Net Balance', formatCurrency(summary.netBalance || 0, user?.currency)],
          ['Total Transactions', summary.totalTransactions || 0]
        ];

        doc.autoTable({
          startY: yPosition,
          head: [['Metric', 'Value']],
          body: summaryData,
          theme: 'grid'
        });
        break;

      case 'category':
        const categoryData = reportsData.categoryReport?.map(item => [
          item._id,
          formatCurrency(item.total, user?.currency),
          `${item.percentage}%`,
          item.count
        ]) || [];
        if (!categoryData.length) break;

        doc.setFontSize(16);
        doc.text(`${categoryType.charAt(0).toUpperCase() + categoryType.slice(1)} by Category`, 20, yPosition);
        yPosition += 20;

        doc.autoTable({
          startY: yPosition,
          head: [['Category', 'Amount', 'Percentage', 'Count']],
          body: categoryData,
          theme: 'grid'
        });
        break;

      default:
        doc.text('PDF export not available for this report type', 20, yPosition);
    }

    doc.save(`financial-report-${Date.now()}.pdf`);
    toast.success('PDF report generated successfully');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="mt-1 text-sm text-gray-500">
            Analyze your financial data with detailed reports and charts
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <button onClick={handleExportCSV} className="btn btn-secondary btn-sm">
            <FiDownload className="w-4 h-4 mr-2" />
            Export CSV
          </button>
          <button onClick={handleExportPDF} className="btn btn-primary btn-sm">
            <FiDownload className="w-4 h-4 mr-2" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Filters Section */}
      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Report Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Report Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="summary">Summary</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
              <option value="category">By Category</option>
            </select>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date Range
            </label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="month">Monthly</option>
              <option value="year">Yearly</option>
            </select>
          </div>

          {/* Year */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Year
            </label>
            <input
              type="number"
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>

          {/* Month (conditional) */}
          {dateRange === 'month' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Month
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {getMonthName(i)}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Category Type (conditional) */}
        {reportType === 'category' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category Type
            </label>
            <select
              value={categoryType}
              onChange={(e) => setCategoryType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="expense">Expenses</option>
              <option value="income">Income</option>
            </select>
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && <LoadingSpinner />}

      {/* No Data Message */}
      {!loading && !reportsData && (
        <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
          <p>No data available. Please adjust filters and try again.</p>
        </div>
      )}

      {/* Report Content */}
      {!loading && reportsData && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {reportType === 'summary' && 'Financial Summary'}
            {reportType === 'monthly' && 'Monthly Report'}
            {reportType === 'yearly' && 'Yearly Report'}
            {reportType === 'category' && 'Report by Category'}
          </h2>

          {/* Summary Report */}
          {reportType === 'summary' && reportsData.summary && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Total Income</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(reportsData.summary.totalIncome || 0, user?.currency)}
                </p>
              </div>
              <div className="bg-red-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Total Expenses</p>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(reportsData.summary.totalExpenses || 0, user?.currency)}
                </p>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Net Balance</p>
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(reportsData.summary.netBalance || 0, user?.currency)}
                </p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Total Transactions</p>
                <p className="text-2xl font-bold text-purple-600">
                  {reportsData.summary.totalTransactions || 0}
                </p>
              </div>
            </div>
          )}

          {/* Category Report */}
          {reportType === 'category' && reportsData.categoryReport && (
            <div className="space-y-6">
              <div className="h-96">
                <CategoryChart data={reportsData.categoryReport} type={categoryType} />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-sm font-semibold text-gray-900">Category</th>
                      <th className="px-4 py-2 text-right text-sm font-semibold text-gray-900">Amount</th>
                      <th className="px-4 py-2 text-right text-sm font-semibold text-gray-900">Percentage</th>
                      <th className="px-4 py-2 text-right text-sm font-semibold text-gray-900">Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportsData.categoryReport.map((item, index) => (
                      <tr key={index} className="border-t border-gray-200 hover:bg-gray-50">
                        <td className="px-4 py-2 text-sm text-gray-900">{item._id}</td>
                        <td className="px-4 py-2 text-sm text-gray-900 text-right">
                          {formatCurrency(item.total, user?.currency)}
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-900 text-right">{item.percentage}%</td>
                        <td className="px-4 py-2 text-sm text-gray-900 text-right">{item.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Monthly/Yearly Report */}
          {(reportType === 'monthly' || reportType === 'yearly') && reportsData.report && (
            <div className="space-y-6">
              {/* Summary Stats */}
              {reportsData.report.summary && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Total Income</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(reportsData.report.summary.totalIncome || 0, user?.currency)}
                    </p>
                  </div>
                  <div className="bg-red-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Total Expenses</p>
                    <p className="text-2xl font-bold text-red-600">
                      {formatCurrency(reportsData.report.summary.totalExpenses || 0, user?.currency)}
                    </p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Net Balance</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {formatCurrency(reportsData.report.summary.netBalance || 0, user?.currency)}
                    </p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Total Transactions</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {reportsData.report.summary.totalTransactions || 0}
                    </p>
                  </div>
                </div>
              )}

              {/* Chart */}
              <div className="h-96">
                <BalanceTrendChart data={reportsData.report} />
              </div>

              {/* Category Breakdown Table */}
              {(reportsData.report.incomeByCategory || reportsData.report.expensesByCategory) && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {reportsData.report.incomeByCategory && reportsData.report.incomeByCategory.length > 0 && (
                    <div className="overflow-x-auto">
                      <h3 className="text-md font-semibold text-gray-900 mb-4">Income by Category</h3>
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-sm font-semibold text-gray-900">Category</th>
                            <th className="px-4 py-2 text-right text-sm font-semibold text-gray-900">Amount</th>
                            <th className="px-4 py-2 text-right text-sm font-semibold text-gray-900">Count</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reportsData.report.incomeByCategory.map((item, index) => (
                            <tr key={index} className="border-t border-gray-200 hover:bg-gray-50">
                              <td className="px-4 py-2 text-sm text-gray-900">{item._id}</td>
                              <td className="px-4 py-2 text-sm text-gray-900 text-right">
                                {formatCurrency(item.total, user?.currency)}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-900 text-right">{item.count}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  
                  {reportsData.report.expensesByCategory && reportsData.report.expensesByCategory.length > 0 && (
                    <div className="overflow-x-auto">
                      <h3 className="text-md font-semibold text-gray-900 mb-4">Expenses by Category</h3>
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-sm font-semibold text-gray-900">Category</th>
                            <th className="px-4 py-2 text-right text-sm font-semibold text-gray-900">Amount</th>
                            <th className="px-4 py-2 text-right text-sm font-semibold text-gray-900">Count</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reportsData.report.expensesByCategory.map((item, index) => (
                            <tr key={index} className="border-t border-gray-200 hover:bg-gray-50">
                              <td className="px-4 py-2 text-sm text-gray-900">{item._id}</td>
                              <td className="px-4 py-2 text-sm text-gray-900 text-right">
                                {formatCurrency(item.total, user?.currency)}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-900 text-right">{item.count}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Reports;
