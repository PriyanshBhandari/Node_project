require('dotenv').config();
const mongoose = require('mongoose');

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/inventoryDB';

const dbConnection = mongoose.connect(mongoURI)
.then(() => {
  console.log('✅  MongoDB connected successfully to inventoryDB');
  return mongoose;
})
.catch(err => {
  console.error('❌  MongoDB connection failed:', err.message);
  console.error('   → Check your .env file and make sure MongoDB is running.');
  process.exit(1);
});

module.exports = { mongoose, dbConnection };
