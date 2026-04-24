const mongoose = require('mongoose');

const stockLogSchema = new mongoose.Schema({
  fruit_id: { type: String, required: true },
  fruit_name: { type: String, required: true },
  action: { type: String, required: true, enum: ['add', 'reduce', 'invoice', 'initial'] },
  qty_change: { type: Number, required: true },
  qty_before: { type: Number, required: true },
  qty_after: { type: Number, required: true },
  note: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('StockLog', stockLogSchema);