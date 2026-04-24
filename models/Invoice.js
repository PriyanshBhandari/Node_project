
const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  customer_name: { type: String, required: true },
  fruit_id: { type: String, required: true },
  fruit_name: { type: String, required: true },
  qty: { type: Number, required: true, min: 1 },
  price_each: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 0 },
  invoice_date: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Invoice', invoiceSchema);