
require('dotenv').config();

const express        = require('express');
const expressLayouts = require('express-ejs-layouts');
const session        = require('express-session');
const flash          = require('connect-flash');
const methodOverride = require('method-override');
const path           = require('path');
const { dbConnection } = require('./config/db');
const { requireAdmin } = require('./middleware/auth');

const app  = express();
const PORT = process.env.PORT || 3000;


app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'partials/layout');


app.use(express.static(path.join(__dirname, 'public')));


app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));


app.use(session({
  secret:            process.env.SESSION_SECRET || 'fruit_vault_secret',
  resave:            false,
  saveUninitialized: false,
  cookie:            { maxAge: 1000 * 60 * 60 * 24 }, // 24 hours
}));
app.use(flash());


app.use((req, res, next) => {
  res.locals.formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
  };
  res.locals.formatCurrency = (n) => '₹' + parseFloat(n || 0).toFixed(2);
  res.locals.adminName = req.session?.adminName || 'Admin';
  res.locals.isAdmin   = req.session?.isAdmin   || false;
  next();
});


app.use('/', require('./routes/auth'));


app.use('/',          requireAdmin, require('./routes/dashboard'));
app.use('/inventory', requireAdmin, require('./routes/fruits').router);
app.use('/suppliers', requireAdmin, require('./routes/suppliers'));


app.use((req, res) => {
  res.status(404).render('404', { title: '404 — Not Found' });
});


app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('<h2>Internal Server Error</h2><pre>' + err.message + '</pre>');
});


dbConnection.then(() => {
  app.listen(PORT, () => {
    console.log(`\n🍉  FruitVault WMS running at http://localhost:${PORT}`);
    console.log(`    Environment : ${process.env.NODE_ENV || 'development'}`);
    console.log(`    Database    : MongoDB inventoryDB @ localhost:27017\n`);
  });
});
module.exports = app;
