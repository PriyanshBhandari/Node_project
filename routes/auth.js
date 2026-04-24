
const express = require('express');
const router  = express.Router();


router.get('/login', (req, res) => {
  if (req.session && req.session.isAdmin) return res.redirect('/');
  res.render('login', {
    layout: false,          
    title:  'Admin Login',
    error:  req.flash('error'),
  });
});


router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const adminUser = process.env.ADMIN_USERNAME || 'admin';
  const adminPass = process.env.ADMIN_PASSWORD || 'admin123';

  if (username === adminUser && password === adminPass) {
    req.session.isAdmin = true;
    req.session.adminName = username;
    return res.redirect('/');
  }

  req.flash('error', 'Invalid username or password. Please try again.');
  res.redirect('/login');
});


router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;
