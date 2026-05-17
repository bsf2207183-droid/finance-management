import React, { useState, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiFilter,
  FiDownload,
  FiTrendingDown
} from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate, formatDateForInput, exportToCSV } from '../utils/helpers';
import toast from 'react-hot-toast';

const Expenses = () => {
  const { user } = useAuth();
  const { 
    expenses, 
    loading, 
    fetchExpenses, 
    createExpense, 
    updateExpense, 
    deleteExpense 
  } = useFinance();

  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: '',
    description: '',
    date: formatDateForInput(new Date()),
    isRecurring: false,
    recurringType: '',
    paymentMethod: 'Cash'
  });

  const [errors, setErrors] = useState({});

  const expenseCategories = [
    'Food & Dining',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Bills & Utilities',
    'Healthcare',
    'Education',
    'Travel',
    'Housing',
    'Insurance',
    'Investment',
    'Other'
  ];

  const paymentMethods = [
    'Cash',
    'Credit Card',
    'Debit Card',
    'Bank Transfer',
    'Digital Wallet',
    'Other'
  ];

  useEffect(() => {
    fetchExpenses({ page: currentPage, limit: 10 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  const handleSearch = () => {
    const params = {
      page: 1,
      limit: 10,
      ...(searchTerm && { search: searchTerm }),
      ...(categoryFilter && { category: categoryFilter }),
      ...(dateFilter && { startDate: dateFilter, endDate: dateFilter })
    };
    fetchExpenses(params);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setCategoryFilter('');
    setDateFilter('');
    setCurrentPage(1);
    fetchExpenses({ page: 1, limit: 10 });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    if (!formData.date) {
      newErrors.date = 'Date is required';
    }

    if (formData.isRecurring && !formData.recurringType) {
      newErrors.recurringType = 'Recurring type is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const expenseData = {
        ...formData,
        amount: parseFloat(formData.amount)
      };

      // Don't send recurringType if not recurring
      if (!expenseData.isRecurring) {
        delete expenseData.recurringType;
      }

      if (editingExpense) {
        await updateExpense(editingExpense._id, expenseData);
      } else {
        await createExpense(expenseData);
      }

      handleCloseModal();
      fetchExpenses({ page: currentPage, limit: 10 });
    } catch (error) {
      console.error('Error saving expense:', error);
    }
  };

  const handleEdit = (expenseItem) => {
    setEditingExpense(expenseItem);
    setFormData({
      title: expenseItem.title,
      amount: expenseItem.amount.toString(),
      category: expenseItem.category,
      description: expenseItem.description || '',
      date: formatDateForInput(expenseItem.date),
      isRecurring: expenseItem.isRecurring || false,
      recurringType: expenseItem.recurringType || '',
      paymentMethod: expenseItem.paymentMethod || 'Cash'
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense record?')) {
      try {
        await deleteExpense(id);
        fetchExpenses({ page: currentPage, limit: 10 });
      } catch (error) {
        console.error('Error deleting expense:', error);
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingExpense(null);
    setFormData({
      title: '',
      amount: '',
      category: '',
      description: '',
      date: formatDateForInput(new Date()),
      isRecurring: false,
      recurringType: '',
      paymentMethod: 'Cash'
    });
    setErrors({});
  };

  const handleExport = () => {
    if (!expenses.expenses || expenses.expenses.length === 0) {
      toast.error('No data to export');
      return;
    }

    const exportData = expenses.expenses.map(item => ({
      Title: item.title,
      Amount: item.amount,
      Category: item.category,
      Description: item.description || '',
      Date: formatDate(item.date),
      'Payment Method': item.paymentMethod,
      'Is Recurring': item.isRecurring ? 'Yes' : 'No',
      'Recurring Type': item.recurringType || ''
    }));

    exportToCSV(exportData, 'expense-records.csv');
    toast.success('Expense data exported successfully');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expense Management</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track and manage your expenses
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <button
            onClick={handleExport}
            className="btn btn-secondary btn-sm"
          >
            <FiDownload className="w-4 h-4 mr-2" />
            Export
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="btn btn-danger btn-sm"
          >
            <FiPlus className="w-4 h-4 mr-2" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiTrendingDown className="w-8 h-8 text-danger-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Expenses</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(expenses.summary?.totalAmount || 0, user?.currency)}
              </p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiFilter className="w-8 h-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Records</p>
              <p className="text-2xl font-bold text-gray-900">
                {expenses.pagination?.totalRecords || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiTrendingDown className="w-8 h-8 text-warning-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Average Expense</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(
                  expenses.pagination?.totalRecords > 0 
                    ? (expenses.summary?.totalAmount || 0) / expenses.pagination.totalRecords 
                    : 0, 
                  user?.currency
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Search
              </label>
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search expenses..."
                  className="input pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                className="input"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="">All Categories</option>
                {expenseCategories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <input
                type="date"
                className="input"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
            <div className="flex items-end space-x-2">
              <button
                onClick={handleSearch}
                className="btn btn-primary"
              >
                <FiSearch className="w-4 h-4 mr-2" />
                Search
              </button>
              <button
                onClick={handleClearFilters}
                className="btn btn-secondary"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Expense Table */}
      <div className="card">
        <div className="card-content">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead className="table-header">
                  <tr>
                    <th className="table-head">Title</th>
                    <th className="table-head">Category</th>
                    <th className="table-head">Amount</th>
                    <th className="table-head">Date</th>
                    <th className="table-head">Payment Method</th>
                    <th className="table-head">Recurring</th>
                    <th className="table-head">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.expenses?.map((expenseItem) => (
                    <tr key={expenseItem._id} className="table-row">
                      <td className="table-cell">
                        <div>
                          <div className="font-medium text-gray-900">
                            {expenseItem.title}
                          </div>
                          {expenseItem.description && (
                            <div className="text-sm text-gray-500">
                              {expenseItem.description}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className="badge badge-danger">
                          {expenseItem.category}
                        </span>
                      </td>
                      <td className="table-cell">
                        <span className="font-medium text-danger-600">
                          -{formatCurrency(expenseItem.amount, user?.currency)}
                        </span>
                      </td>
                      <td className="table-cell text-gray-500">
                        {formatDate(expenseItem.date)}
                      </td>
                      <td className="table-cell">
                        <span className="badge badge-secondary">
                          {expenseItem.paymentMethod}
                        </span>
                      </td>
                      <td className="table-cell">
                        {expenseItem.isRecurring ? (
                          <span className="badge badge-warning">
                            {expenseItem.recurringType}
                          </span>
                        ) : (
                          <span className="text-gray-400">No</span>
                        )}
                      </td>
                      <td className="table-cell">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(expenseItem)}
                            className="text-primary-600 hover:text-primary-900"
                          >
                            <FiEdit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(expenseItem._id)}
                            className="text-danger-600 hover:text-danger-900"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) || (
                    <tr>
                      <td colSpan="7" className="table-cell text-center text-gray-500 py-8">
                        No expense records found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {expenses.pagination && expenses.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-gray-500">
                Showing {((currentPage - 1) * 10) + 1} to {Math.min(currentPage * 10, expenses.pagination.totalRecords)} of {expenses.pagination.totalRecords} results
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={!expenses.pagination.hasPrev}
                  className="btn btn-secondary btn-sm disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  disabled={!expenses.pagination.hasNext}
                  className="btn btn-secondary btn-sm disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingExpense ? 'Edit Expense' : 'Add New Expense'}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    className={`input ${errors.title ? 'border-red-300' : ''}`}
                    placeholder="Enter expense title"
                    value={formData.title}
                    onChange={handleInputChange}
                  />
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount *
                  </label>
                  <input
                    type="number"
                    name="amount"
                    step="0.01"
                    min="0"
                    className={`input ${errors.amount ? 'border-red-300' : ''}`}
                    placeholder="Enter amount"
                    value={formData.amount}
                    onChange={handleInputChange}
                  />
                  {errors.amount && (
                    <p className="mt-1 text-sm text-red-600">{errors.amount}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category *
                  </label>
                  <select
                    name="category"
                    className={`input ${errors.category ? 'border-red-300' : ''}`}
                    value={formData.category}
                    onChange={handleInputChange}
                  >
                    <option value="">Select category</option>
                    {expenseCategories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="mt-1 text-sm text-red-600">{errors.category}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Method
                  </label>
                  <select
                    name="paymentMethod"
                    className="input"
                    value={formData.paymentMethod}
                    onChange={handleInputChange}
                  >
                    {paymentMethods.map(method => (
                      <option key={method} value={method}>{method}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    name="date"
                    className={`input ${errors.date ? 'border-red-300' : ''}`}
                    value={formData.date}
                    onChange={handleInputChange}
                  />
                  {errors.date && (
                    <p className="mt-1 text-sm text-red-600">{errors.date}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    rows="3"
                    className="input"
                    placeholder="Enter description (optional)"
                    value={formData.description}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="isRecurring"
                    id="isRecurring"
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    checked={formData.isRecurring}
                    onChange={handleInputChange}
                  />
                  <label htmlFor="isRecurring" className="ml-2 block text-sm text-gray-900">
                    This is a recurring expense
                  </label>
                </div>

                {formData.isRecurring && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Recurring Type *
                    </label>
                    <select
                      name="recurringType"
                      className={`input ${errors.recurringType ? 'border-red-300' : ''}`}
                      value={formData.recurringType}
                      onChange={handleInputChange}
                    >
                      <option value="">Select type</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                    {errors.recurringType && (
                      <p className="mt-1 text-sm text-red-600">{errors.recurringType}</p>
                    )}
                  </div>
                )}

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-danger"
                  >
                    {editingExpense ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;