const User = require('../models/User');
const Income = require('../models/Income');
const Expense = require('../models/Expense');
const bcrypt = require('bcryptjs');

// Sample data for testing
const createSampleData = async () => {
  try {
    console.log('Creating sample data...');

    // Create sample user
    const sampleUser = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      currency: 'USD',
      monthlyBudget: 3000
    });

    console.log('Sample user created:', sampleUser.email);

    // Sample income data
    const incomeData = [
      {
        user: sampleUser._id,
        title: 'Monthly Salary',
        amount: 5000,
        category: 'Salary',
        description: 'Regular monthly salary',
        date: new Date('2024-01-15'),
        isRecurring: true,
        recurringType: 'monthly'
      },
      {
        user: sampleUser._id,
        title: 'Freelance Project',
        amount: 1200,
        category: 'Freelance',
        description: 'Web development project',
        date: new Date('2024-01-20')
      },
      {
        user: sampleUser._id,
        title: 'Investment Returns',
        amount: 300,
        category: 'Investment',
        description: 'Stock dividends',
        date: new Date('2024-01-25')
      },
      {
        user: sampleUser._id,
        title: 'Bonus',
        amount: 800,
        category: 'Bonus',
        description: 'Performance bonus',
        date: new Date('2024-02-01')
      }
    ];

    // Sample expense data
    const expenseData = [
      {
        user: sampleUser._id,
        title: 'Rent',
        amount: 1200,
        category: 'Housing',
        description: 'Monthly rent payment',
        date: new Date('2024-01-01'),
        isRecurring: true,
        recurringType: 'monthly',
        paymentMethod: 'Bank Transfer'
      },
      {
        user: sampleUser._id,
        title: 'Groceries',
        amount: 150,
        category: 'Food & Dining',
        description: 'Weekly grocery shopping',
        date: new Date('2024-01-05'),
        paymentMethod: 'Credit Card'
      },
      {
        user: sampleUser._id,
        title: 'Gas Bill',
        amount: 80,
        category: 'Bills & Utilities',
        description: 'Monthly gas bill',
        date: new Date('2024-01-10'),
        paymentMethod: 'Bank Transfer'
      },
      {
        user: sampleUser._id,
        title: 'Movie Tickets',
        amount: 25,
        category: 'Entertainment',
        description: 'Weekend movie',
        date: new Date('2024-01-12'),
        paymentMethod: 'Credit Card'
      },
      {
        user: sampleUser._id,
        title: 'Uber Ride',
        amount: 15,
        category: 'Transportation',
        description: 'Ride to office',
        date: new Date('2024-01-15'),
        paymentMethod: 'Digital Wallet'
      },
      {
        user: sampleUser._id,
        title: 'Coffee',
        amount: 5,
        category: 'Food & Dining',
        description: 'Morning coffee',
        date: new Date('2024-01-16'),
        paymentMethod: 'Cash'
      },
      {
        user: sampleUser._id,
        title: 'Internet Bill',
        amount: 60,
        category: 'Bills & Utilities',
        description: 'Monthly internet bill',
        date: new Date('2024-01-18'),
        paymentMethod: 'Bank Transfer'
      },
      {
        user: sampleUser._id,
        title: 'Gym Membership',
        amount: 50,
        category: 'Healthcare',
        description: 'Monthly gym membership',
        date: new Date('2024-01-20'),
        paymentMethod: 'Credit Card'
      },
      {
        user: sampleUser._id,
        title: 'Shopping',
        amount: 120,
        category: 'Shopping',
        description: 'Clothes shopping',
        date: new Date('2024-01-22'),
        paymentMethod: 'Credit Card'
      },
      {
        user: sampleUser._id,
        title: 'Phone Bill',
        amount: 45,
        category: 'Bills & Utilities',
        description: 'Monthly phone bill',
        date: new Date('2024-01-25'),
        paymentMethod: 'Bank Transfer'
      }
    ];

    // Create sample income records
    const createdIncome = await Income.insertMany(incomeData);
    console.log(`Created ${createdIncome.length} sample income records`);

    // Create sample expense records
    const createdExpenses = await Expense.insertMany(expenseData);
    console.log(`Created ${createdExpenses.length} sample expense records`);

    console.log('Sample data created successfully!');
    console.log('Login credentials:');
    console.log('Email: john@example.com');
    console.log('Password: password123');

    return {
      user: sampleUser,
      income: createdIncome,
      expenses: createdExpenses
    };
  } catch (error) {
    console.error('Error creating sample data:', error);
    throw error;
  }
};

// Clear all data
const clearAllData = async () => {
  try {
    console.log('Clearing all data...');
    
    await Promise.all([
      User.deleteMany({}),
      Income.deleteMany({}),
      Expense.deleteMany({})
    ]);

    console.log('All data cleared successfully!');
  } catch (error) {
    console.error('Error clearing data:', error);
    throw error;
  }
};

module.exports = {
  createSampleData,
  clearAllData
};