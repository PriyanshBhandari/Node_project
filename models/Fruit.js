
const mongoose = require('mongoose');

const fruitSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  qty: { type: Number, required: true, min: 0 },
  price: { type: Number, required: true, min: 0 },
  refill_date: { type: Date },
  expiry_date: { type: Date, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Fruit', fruitSchema);