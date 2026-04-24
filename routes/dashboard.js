
const express = require('express');
const router  = express.Router();
const { Fruit, Supplier, Invoice, StockLog } = require('../models');
const { getStatus } = require('./fruits');

router.get('/', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const twoDaysLater = new Date(today);
    twoDaysLater.setDate(twoDaysLater.getDate() + 2);

    const totalFruits = await Fruit.countDocuments();
    const totalQtyResult = await Fruit.aggregate([{ $group: { _id: null, total: { $sum: "$qty" } } }]);
    const totalQty = totalQtyResult[0]?.total || 0;
    const totalSuppliers = await Supplier.countDocuments();
    const expiredCount = await Fruit.countDocuments({ expiry_date: { $lt: today } });
    const expiringCount = await Fruit.countDocuments({ expiry_date: { $gte: today, $lte: twoDaysLater } });

    const fruits = await Fruit.find().sort({ name: 1 });
    const recentInvoices = await Invoice.find().sort({ createdAt: -1 }).limit(6);
    const recentLogs = await StockLog.find().sort({ createdAt: -1 }).limit(8);

    const enriched = fruits.map(f => ({ ...f.toObject(), status: getStatus(f.expiry_date) }));
    const maxQty = Math.max(...enriched.map(f => f.qty), 1);

    res.render('dashboard', {
      title: 'Dashboard',
      totalFruits, totalQty, totalSuppliers, expiredCount, expiringCount,
      fruits: enriched, maxQty, recentInvoices, recentLogs,
      success: req.flash('success'),
      error: req.flash('error'),
    });
  } catch (err) {
    console.error(err);
    res.render('dashboard', {
      title: 'Dashboard',
      totalFruits: 0, totalQty: 0, totalSuppliers: 0, expiredCount: 0, expiringCount: 0,
      fruits: [], maxQty: 1, recentInvoices: [], recentLogs: [],
      success: [], error: ['Database error: ' + err.message],
    });
  }
});

module.exports = router;
