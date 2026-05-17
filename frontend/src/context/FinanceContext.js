import React, { createContext, useContext, useReducer } from 'react';
import { incomeAPI, expenseAPI, reportAPI } from '../services/api';
import toast from 'react-hot-toast';

const FinanceContext = createContext();

// Finance reducer
const financeReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };
    case 'SET_INCOME_DATA':
      return {
        ...state,
        income: action.payload,
        loading: false
      };
    case 'SET_EXPENSE_DATA':
      return {
        ...state,
        expenses: action.payload,
        loading: false
      };
    case 'SET_DASHBOARD_DATA':
      return {
        ...state,
        dashboardData: action.payload,
        loading: false
      };
    case 'SET_REPORTS_DATA':
      return {
        ...state,
        reportsData: action.payload,
        loading: false
      };
    case 'ADD_INCOME':
      return {
        ...state,
        income: {
          ...state.income,
          incomes: [action.payload, ...state.income.incomes]
        }
      };
    case 'UPDATE_INCOME':
      return {
        ...state,
        income: {
          ...state.income,
          incomes: state.income.incomes.map(item =>
            item._id === action.payload._id ? action.payload : item
          )
        }
      };
    case 'DELETE_INCOME':
      return {
        ...state,
        income: {
          ...state.income,
          incomes: state.income.incomes.filter(item => item._id !== action.payload)
        }
      };
    case 'ADD_EXPENSE':
      return {
        ...state,
        expenses: {
          ...state.expenses,
          expenses: [action.payload, ...state.expenses.expenses]
        }
      };
    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: {
          ...state.expenses,
          expenses: state.expenses.expenses.map(item =>
            item._id === action.payload._id ? action.payload : item
          )
        }
      };
    case 'DELETE_EXPENSE':
      return {
        ...state,
        expenses: {
          ...state.expenses,
          expenses: state.expenses.expenses.filter(item => item._id !== action.payload)
        }
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        loading: false
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      };
    default:
      return state;
  }
};

// Initial state
const initialState = {
  income: {
    incomes: [],
    pagination: {},
    summary: {}
  },
  expenses: {
    expenses: [],
    pagination: {},
    summary: {}
  },
  dashboardData: null,
  reportsData: null,
  loading: false,
  error: null
};

export const FinanceProvider = ({ children }) => {
  const [state, dispatch] = useReducer(financeReducer, initialState);

  // Helper function to handle API errors
  const handleError = (error, defaultMessage = 'An error occurred') => {
    const errorMessage = error.response?.data?.message || defaultMessage;
    dispatch({ type: 'SET_ERROR', payload: errorMessage });
    toast.error(errorMessage);
    return errorMessage;
  };

  // Income functions
  const fetchIncome = async (params = {}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await incomeAPI.getAll(params);
      dispatch({ type: 'SET_INCOME_DATA', payload: response.data.data });
      return response.data.data;
    } catch (error) {
      handleError(error, 'Failed to fetch income data');
    }
  };

  const createIncome = async (incomeData) => {
    try {
      const response = await incomeAPI.create(incomeData);
      dispatch({ type: 'ADD_INCOME', payload: response.data.data.income });
      toast.success('Income record created successfully');
      return response.data.data.income;
    } catch (error) {
      handleError(error, 'Failed to create income record');
      throw error;
    }
  };

  const updateIncome = async (id, incomeData) => {
    try {
      const response = await incomeAPI.update(id, incomeData);
      dispatch({ type: 'UPDATE_INCOME', payload: response.data.data.income });
      toast.success('Income record updated successfully');
      return response.data.data.income;
    } catch (error) {
      handleError(error, 'Failed to update income record');
      throw error;
    }
  };

  const deleteIncome = async (id) => {
    try {
      await incomeAPI.delete(id);
      dispatch({ type: 'DELETE_INCOME', payload: id });
      toast.success('Income record deleted successfully');
    } catch (error) {
      handleError(error, 'Failed to delete income record');
      throw error;
    }
  };

  // Expense functions
  const fetchExpenses = async (params = {}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await expenseAPI.getAll(params);
      dispatch({ type: 'SET_EXPENSE_DATA', payload: response.data.data });
      return response.data.data;
    } catch (error) {
      handleError(error, 'Failed to fetch expense data');
    }
  };

  const createExpense = async (expenseData) => {
    try {
      const response = await expenseAPI.create(expenseData);
      dispatch({ type: 'ADD_EXPENSE', payload: response.data.data.expense });
      toast.success('Expense record created successfully');
      return response.data.data.expense;
    } catch (error) {
      handleError(error, 'Failed to create expense record');
      throw error;
    }
  };

  const updateExpense = async (id, expenseData) => {
    try {
      const response = await expenseAPI.update(id, expenseData);
      dispatch({ type: 'UPDATE_EXPENSE', payload: response.data.data.expense });
      toast.success('Expense record updated successfully');
      return response.data.data.expense;
    } catch (error) {
      handleError(error, 'Failed to update expense record');
      throw error;
    }
  };

  const deleteExpense = async (id) => {
    try {
      await expenseAPI.delete(id);
      dispatch({ type: 'DELETE_EXPENSE', payload: id });
      toast.success('Expense record deleted successfully');
    } catch (error) {
      handleError(error, 'Failed to delete expense record');
      throw error;
    }
  };

  // Dashboard functions
  const fetchDashboardData = async (params = {}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      // Fetch both summary and yearly data for charts
      const summaryResponse = await reportAPI.getSummary(params);
      const yearlyResponse = await reportAPI.getYearlyReport(new Date().getFullYear());
      
      const summaryData = summaryResponse.data.data.summary;
      const yearlyData = yearlyResponse.data.data.report;
      
      // Combine data for dashboard
      const dashboardData = {
        ...summaryData,
        monthlyData: yearlyData.monthlyData
      };
      
      dispatch({ type: 'SET_DASHBOARD_DATA', payload: dashboardData });
      return dashboardData;
    } catch (error) {
      handleError(error, 'Failed to fetch dashboard data');
    }
  };

  // Reports functions
  const fetchReportsData = async (type, params = {}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      let response;
      
      switch (type) {
        case 'monthly':
          response = await reportAPI.getMonthlyReport(params.year, params.month);
          break;
        case 'yearly':
          response = await reportAPI.getYearlyReport(params.year);
          break;
        case 'category':
          response = await reportAPI.getCategoryReport(params);
          break;
        case 'balance-trend':
          response = await reportAPI.getBalanceTrend(params);
          break;
        default:
          response = await reportAPI.getSummary(params);
      }
      
      dispatch({ type: 'SET_REPORTS_DATA', payload: response.data.data });
      return response.data.data;
    } catch (error) {
      handleError(error, 'Failed to fetch reports data');
    }
  };

  // Utility functions
  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value = {
    ...state,
    // Income functions
    fetchIncome,
    createIncome,
    updateIncome,
    deleteIncome,
    // Expense functions
    fetchExpenses,
    createExpense,
    updateExpense,
    deleteExpense,
    // Dashboard functions
    fetchDashboardData,
    // Reports functions
    fetchReportsData,
    // Utility functions
    clearError
  };

  return (
    <FinanceContext.Provider value={value}>
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};