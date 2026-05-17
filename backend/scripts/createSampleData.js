#!/usr/bin/env node

/**
 * Sample Data Creation Script
 * 
 * This script creates sample data for the Personal Finance Tracking Application
 * Run this script to populate your database with test data
 * 
 * Usage:
 * node scripts/createSampleData.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { createSampleData, clearAllData } = require('../utils/sampleData');

const args = process.argv.slice(2);
const command = args[0];

async function main() {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB successfully');

    switch (command) {
      case 'create':
        console.log('\n🚀 Creating sample data...');
        await createSampleData();
        console.log('\n✅ Sample data created successfully!');
        console.log('\n📋 You can now login with:');
        console.log('   Email: john@example.com');
        console.log('   Password: password123');
        break;

      case 'clear':
        console.log('\n🗑️  Clearing all data...');
        await clearAllData();
        console.log('\n✅ All data cleared successfully!');
        break;

      case 'reset':
        console.log('\n🔄 Resetting database...');
        await clearAllData();
        console.log('✅ Data cleared');
        console.log('\n🚀 Creating fresh sample data...');
        await createSampleData();
        console.log('\n✅ Database reset with fresh sample data!');
        console.log('\n📋 You can now login with:');
        console.log('   Email: john@example.com');
        console.log('   Password: password123');
        break;

      default:
        console.log('\n📖 Personal Finance App - Sample Data Script');
        console.log('\nUsage:');
        console.log('  node scripts/createSampleData.js <command>');
        console.log('\nCommands:');
        console.log('  create  - Create sample data (user, income, expenses)');
        console.log('  clear   - Clear all data from database');
        console.log('  reset   - Clear all data and create fresh sample data');
        console.log('\nExamples:');
        console.log('  node scripts/createSampleData.js create');
        console.log('  node scripts/createSampleData.js reset');
        break;
    }

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit(0);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('\n❌ Unhandled Promise Rejection:', err.message);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('\n❌ Uncaught Exception:', err.message);
  process.exit(1);
});

// Run the main function
main();