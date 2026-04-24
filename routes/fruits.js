
const express = require('express');
const router  = express.Router();
const { Fruit, Invoice, StockLog } = require('../models');
const { v4: uuidv4 } = require('uuid');


function getStatus(expiryDate) {
  const today  = new Date(); today.setHours(0,0,0,0);
  const expiry = new Date(expiryDate); expiry.setHours(0,0,0,0);
  const diff   = Math.ceil((expiry - today) / 86400000);
  if (diff < 0)  return { label: 'Expired',       cls: 'badge-expired',  row: 'row-expired'  };
  if (diff <= 2) return { label: 'Expiring Soon',  cls: 'badge-expiring', row: 'row-expiring' };
  return           { label: 'Fresh',              cls: 'badge-fresh',    row: ''             };
}

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
}

function toInputDate(d) {
  if (!d) return '';
  const dt = new Date(d);
  return dt.toISOString().split('T')[0];
}


router.get('/', async (req, res) => {
  try {
    const fruits = await Fruit.find().sort({ name: 1 });
    const enriched  = fruits.map(f => ({
      ...f.toObject(),
      status:          getStatus(f.expiry_date),
      refill_date_fmt: fmtDate(f.refill_date),
      expiry_date_fmt: fmtDate(f.expiry_date),
      refill_input:    toInputDate(f.refill_date),
      expiry_input:    toInputDate(f.expiry_date),
    }));

    res.render('inventory', {
      title:     'Inventory',
      fruits:    enriched,
      editFruit: null,
      success:   req.flash('success'),
      error:     req.flash('error'),
      invoice:   req.flash('invoice')[0] || null,
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load inventory.');
    res.redirect('/');
  }
});


router.post('/add', async (req, res) => {
  try {
    const { name, qty, price, refillDate, expiryDate } = req.body;
    if (!name || !qty || !price || !expiryDate) {
      req.flash('error', 'Please fill all required fields.');
      return res.redirect('/inventory');
    }
    const id = uuidv4();
    const fruit = new Fruit({
      id,
      name: name.trim(),
      qty: parseInt(qty),
      price: parseFloat(price),
      refill_date: refillDate ? new Date(refillDate) : null,
      expiry_date: new Date(expiryDate)
    });
    await fruit.save();
    // Log initial stock
    const log = new StockLog({
      fruit_id: id,
      fruit_name: name.trim(),
      action: 'initial',
      qty_change: parseInt(qty),
      qty_before: 0,
      qty_after: parseInt(qty),
      note: 'Fruit added to inventory'
    });
    await log.save();
    req.flash('success', `✅ "${name}" added to inventory.`);
    res.redirect('/inventory');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to add fruit: ' + err.message);
    res.redirect('/inventory');
  }
});


router.get('/edit/:id', async (req, res) => {
  try {
    const fruits = await Fruit.find().sort({ name: 1 });
    const editFruit = await Fruit.findOne({ id: req.params.id });
    if (!editFruit) { req.flash('error', 'Fruit not found.'); return res.redirect('/inventory'); }

    editFruit.refill_input = toInputDate(editFruit.refill_date);
    editFruit.expiry_input = toInputDate(editFruit.expiry_date);

    const enriched = fruits.map(f => ({
      ...f.toObject(),
      status:          getStatus(f.expiry_date),
      refill_date_fmt: fmtDate(f.refill_date),
      expiry_date_fmt: fmtDate(f.expiry_date),
    }));

    res.render('inventory', {
      title: 'Inventory', fruits: enriched, editFruit: editFruit.toObject(),
      success: req.flash('success'), error: req.flash('error'), invoice: null,
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load fruit.');
    res.redirect('/inventory');
  }
});


router.post('/update/:id', async (req, res) => {
  try {
    const { name, qty, price, refillDate, expiryDate } = req.body;
    await Fruit.findOneAndUpdate(
      { id: req.params.id },
      {
        name: name.trim(),
        qty: parseInt(qty),
        price: parseFloat(price),
        refill_date: refillDate ? new Date(refillDate) : null,
        expiry_date: new Date(expiryDate)
      },
      { new: true }
    );
    req.flash('success', `✅ "${name}" updated successfully.`);
    res.redirect('/inventory');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to update fruit.');
    res.redirect('/inventory');
  }
});


router.get('/delete/:id', async (req, res) => {
  try {
    const fruit = await Fruit.findOne({ id: req.params.id });
    if (!fruit) { req.flash('error', 'Fruit not found.'); return res.redirect('/inventory'); }
    const invoiceCount = await Invoice.countDocuments({ fruit_id: req.params.id });
    if (invoiceCount > 0) {
      req.flash('error', `❌ Cannot delete "${fruit.name}" — it has ${invoiceCount} invoice(s) linked.`);
      return res.redirect('/inventory');
    }
    await StockLog.deleteMany({ fruit_id: req.params.id });
    await Fruit.findOneAndDelete({ id: req.params.id });
    req.flash('success', `🗑️ "${fruit.name}" deleted.`);
    res.redirect('/inventory');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to delete fruit.');
    res.redirect('/inventory');
  }
});


router.post('/stock/:id', async (req, res) => {
  try {
    const { action, amount } = req.body;
    const qty = Math.max(1, parseInt(amount) || 1);
    const fruit = await Fruit.findOne({ id: req.params.id });
    if (!fruit) { req.flash('error', 'Fruit not found.'); return res.redirect('/inventory'); }

    let newQty = fruit.qty;
    if (action === 'add')    newQty = fruit.qty + qty;
    if (action === 'reduce') newQty = Math.max(0, fruit.qty - qty);

    await Fruit.findOneAndUpdate({ id: fruit.id }, { qty: newQty });
    const log = new StockLog({
      fruit_id: fruit.id,
      fruit_name: fruit.name,
      action,
      qty_change: action === 'add' ? qty : -qty,
      qty_before: fruit.qty,
      qty_after: newQty,
      note: `Manual ${action === 'add' ? 'addition' : 'reduction'}`
    });
    await log.save();
    req.flash('success', `📦 Stock ${action === 'add' ? 'added' : 'reduced'} for "${fruit.name}". New qty: ${newQty}`);
    res.redirect('/inventory');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Stock update failed.');
    res.redirect('/inventory');
  }
});


router.post('/invoice', async (req, res) => {
  try {
    const { customerName, fruitId, invoiceQty } = req.body;
    if (!customerName || !fruitId || !invoiceQty) {
      req.flash('error', 'Please fill all invoice fields.');
      return res.redirect('/inventory');
    }

    const fruit = await Fruit.findOne({ id: fruitId });
    if (!fruit) { req.flash('error', 'Selected fruit not found.'); return res.redirect('/inventory'); }

    const qty = Math.min(parseInt(invoiceQty), fruit.qty);
    if (qty <= 0) { req.flash('error', 'Insufficient stock to create invoice.'); return res.redirect('/inventory'); }

    const total = parseFloat((qty * fruit.price).toFixed(2));
    const invId = uuidv4();

    // Save invoice
    const invoice = new Invoice({
      id: invId,
      customer_name: customerName.trim(),
      fruit_id: fruit.id,
      fruit_name: fruit.name,
      qty,
      price_each: fruit.price,
      total,
      invoice_date: new Date()
    });
    await invoice.save();

    // Deduct stock
    const newQty = fruit.qty - qty;
    await Fruit.findOneAndUpdate({ id: fruit.id }, { qty: newQty });

    // Log stock change
    const log = new StockLog({
      fruit_id: fruit.id,
      fruit_name: fruit.name,
      action: 'invoice',
      qty_change: -qty,
      qty_before: fruit.qty,
      qty_after: newQty,
      note: `Invoice to ${customerName.trim()}`
    });
    await log.save();

    req.flash('invoice', JSON.stringify({
      id: invId, customerName: customerName.trim(),
      fruit: fruit.name, qty, priceEach: fruit.price, total,
      date: new Date().toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }),
    }));
    res.redirect('/inventory');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Invoice creation failed: ' + err.message);
    res.redirect('/inventory');
  }
});

module.exports = { router, getStatus, fmtDate, toInputDate };
