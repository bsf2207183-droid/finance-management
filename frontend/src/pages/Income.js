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
  FiTrendingUp
} from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate, formatDateForInput, exportToCSV } from '../utils/helpers';
import toast from 'react-hot-toast';

const Income = () => {
  const { user } = useAuth();
  const { 
    income, 
    loading, 
    fetchIncome, 
    createIncome, 
    updateIncome, 
    deleteIncome 
  } = useFinance();

  const [showModal, setShowModal] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);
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
    recurringType: ''
  });

  const [errors, setErrors] = useState({});

  const incomeCategories = [
    'Salary',
    'Freelance',
    'Business',
    'Investment',
    'Rental',
    'Gift',
    'Bonus',
    'Other'
  ];

  useEffect(() => {
    fetchIncome({ page: currentPage, limit: 10 });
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
    fetchIncome(params);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setCategoryFilter('');
    setDateFilter('');
    setCurrentPage(1);
    fetchIncome({ page: 1, limit: 10 });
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
      const incomeData = {
        ...formData,
        amount: parseFloat(formData.amount)
      };

      // Don't send recurringType if not recurring
      if (!incomeData.isRecurring) {
        delete incomeData.recurringType;
      }

      if (editingIncome) {
        await updateIncome(editingIncome._id, incomeData);
      } else {
        await createIncome(incomeData);
      }

      handleCloseModal();
      fetchIncome({ page: currentPage, limit: 10 });
    } catch (error) {
      console.error('Error saving income:', error);
    }
  };

  const handleEdit = (incomeItem) => {
    setEditingIncome(incomeItem);
    setFormData({
      title: incomeItem.title,
      amount: incomeItem.amount.toString(),
      category: incomeItem.category,
      description: incomeItem.description || '',
      date: formatDateForInput(incomeItem.date),
      isRecurring: incomeItem.isRecurring || false,
      recurringType: incomeItem.recurringType || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this income record?')) {
      try {
        await deleteIncome(id);
        fetchIncome({ page: currentPage, limit: 10 });
      } catch (error) {
        console.error('Error deleting income:', error);
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingIncome(null);
    setFormData({
      title: '',
      amount: '',
      category: '',
      description: '',
      date: formatDateForInput(new Date()),
      isRecurring: false,
      recurringType: ''
    });
    setErrors({});
  };

  const handleExport = () => {
    if (!income.incomes || income.incomes.length === 0) {
      toast.error('No data to export');
      return;
    }

    const exportData = income.incomes.map(item => ({
      Title: item.title,
      Amount: item.amount,
      Category: item.category,
      Description: item.description || '',
      Date: formatDate(item.date),
      'Is Recurring': item.isRecurring ? 'Yes' : 'No',
      'Recurring Type': item.recurringType || ''
    }));

    exportToCSV(exportData, 'income-records.csv');
    toast.success('Income data exported successfully');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Income Management</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track and manage your income sources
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
            className="btn btn-success btn-sm"
          >
            <FiPlus className="w-4 h-4 mr-2" />
            Add Income
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiTrendingUp className="w-8 h-8 text-success-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Income</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(income.summary?.totalAmount || 0, user?.currency)}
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
                {income.pagination?.totalRecords || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiTrendingUp className="w-8 h-8 text-warning-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Average Income</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(
                  income.pagination?.totalRecords > 0 
                    ? (income.summary?.totalAmount || 0) / income.pagination.totalRecords 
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
                  placeholder="Search income..."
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
                {incomeCategories.map(category => (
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

      {/* Income Table */}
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
                    <th className="table-head">Recurring</th>
                    <th className="table-head">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {income.incomes?.map((incomeItem) => (
                    <tr key={incomeItem._id} className="table-row">
                      <td className="table-cell">
                        <div>
                          <div className="font-medium text-gray-900">
                            {incomeItem.title}
                          </div>
                          {incomeItem.description && (
                            <div className="text-sm text-gray-500">
                              {incomeItem.description}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className="badge badge-success">
                          {incomeItem.category}
                        </span>
                      </td>
                      <td className="table-cell">
                        <span className="font-medium text-success-600">
                          {formatCurrency(incomeItem.amount, user?.currency)}
                        </span>
                      </td>
                      <td className="table-cell text-gray-500">
                        {formatDate(incomeItem.date)}
                      </td>
                      <td className="table-cell">
                        {incomeItem.isRecurring ? (
                          <span className="badge badge-warning">
                            {incomeItem.recurringType}
                          </span>
                        ) : (
                          <span className="text-gray-400">No</span>
                        )}
                      </td>
                      <td className="table-cell">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(incomeItem)}
                            className="text-primary-600 hover:text-primary-900"
                          >
                            <FiEdit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(incomeItem._id)}
                            className="text-danger-600 hover:text-danger-900"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) || (
                    <tr>
                      <td colSpan="6" className="table-cell text-center text-gray-500 py-8">
                        No income records found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {income.pagination && income.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-gray-500">
                Showing {((currentPage - 1) * 10) + 1} to {Math.min(currentPage * 10, income.pagination.totalRecords)} of {income.pagination.totalRecords} results
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={!income.pagination.hasPrev}
                  className="btn btn-secondary btn-sm disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  disabled={!income.pagination.hasNext}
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
                {editingIncome ? 'Edit Income' : 'Add New Income'}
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
                    placeholder="Enter income title"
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
                    {incomeCategories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="mt-1 text-sm text-red-600">{errors.category}</p>
                  )}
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
                    This is a recurring income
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
                    className="btn btn-success"
                  >
                    {editingIncome ? 'Update' : 'Create'}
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

export default Income;