
const express = require('express');
const router  = express.Router();
const { Supplier } = require('../models');
const { v4: uuidv4 } = require('uuid');


router.get('/', async (req, res) => {
  try {
    const suppliers = await Supplier.find().sort({ name: 1 });
    res.render('suppliers', {
      title:       'Suppliers',
      suppliers: suppliers.map(s => s.toObject()),
      editSupplier: null,
      success:     req.flash('success'),
      error:       req.flash('error'),
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load suppliers.');
    res.redirect('/');
  }
});


router.post('/add', async (req, res) => {
  try {
    const { name, contact, email, address } = req.body;
    if (!name || !contact) {
      req.flash('error', 'Supplier name and contact are required.');
      return res.redirect('/suppliers');
    }
    const supplier = new Supplier({
      id: uuidv4(),
      name: name.trim(),
      contact: contact.trim(),
      email: email?.trim() || null,
      address: address?.trim() || null
    });
    await supplier.save();
    req.flash('success', `✅ Supplier "${name}" added.`);
    res.redirect('/suppliers');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to add supplier.');
    res.redirect('/suppliers');
  }
});


router.get('/edit/:id', async (req, res) => {
  try {
    const suppliers = await Supplier.find().sort({ name: 1 });
    const editSupplier = await Supplier.findOne({ id: req.params.id });
    if (!editSupplier) { req.flash('error', 'Supplier not found.'); return res.redirect('/suppliers'); }
    res.render('suppliers', {
      title: 'Suppliers', suppliers: suppliers.map(s => s.toObject()), editSupplier: editSupplier.toObject(),
      success: req.flash('success'), error: req.flash('error'),
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load supplier.');
    res.redirect('/suppliers');
  }
});


router.post('/update/:id', async (req, res) => {
  try {
    const { name, contact, email, address } = req.body;
    await Supplier.findOneAndUpdate(
      { id: req.params.id },
      {
        name: name.trim(),
        contact: contact.trim(),
        email: email?.trim() || null,
        address: address?.trim() || null
      },
      { new: true }
    );
    req.flash('success', `✅ Supplier "${name}" updated.`);
    res.redirect('/suppliers');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to update supplier.');
    res.redirect('/suppliers');
  }
});


router.get('/delete/:id', async (req, res) => {
  try {
    const supplier = await Supplier.findOne({ id: req.params.id });
    if (!supplier) { req.flash('error', 'Supplier not found.'); return res.redirect('/suppliers'); }
    await Supplier.findOneAndDelete({ id: req.params.id });
    req.flash('success', `🗑️ Supplier "${supplier.name}" deleted.`);
    res.redirect('/suppliers');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to delete supplier.');
    res.redirect('/suppliers');
  }
});

module.exports = router;
