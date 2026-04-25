# 🍉 FruitVault WMS - Smart Fruit Warehouse Management System

[![Node.js](https://img.shields.io/badge/Node.js-v18+-43853d?style=flat-square&logo=node.js)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb)](https://mongodb.com/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express)](https://expressjs.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

## 🌟 Overview

**FruitVault WMS** is a full-stack web application for managing fruit warehouse operations. Track inventory, manage suppliers, generate invoices, and log stock movements with a clean, responsive admin dashboard.

**Demo**: http://localhost:3000 (after setup)

## ✨ Features

- 👨‍💼 **Admin Authentication** - Secure login with bcrypt-hashed passwords
- 📊 **Dashboard** - Overview of inventory, recent activity, and key metrics
- 🍎 **Fruit Inventory** - CRUD operations for fruits (add/edit/delete items, stock levels)
- 🏪 **Supplier Management** - Add/edit suppliers, track purchases
- 📄 **Invoicing & Stock Logs** - Record purchases/sales, automatic stock updates
- 💾 **MongoDB Backend** - Persistent data storage with Mongoose ODM
- 🎨 **Responsive UI** - EJS templates with layouts, custom CSS styling
- ⚡ **Real-time Updates** - Flash messages, session management
- 🔒 **Protected Routes** - Middleware-enforced admin access

## 🛠 Tech Stack

| Category | Technologies |
|----------|--------------|
| **Backend** | Node.js, Express.js, Mongoose |
| **Database** | MongoDB |
| **Frontend** | EJS, Express-EJS-Layouts, CSS |
| **Auth/Security** | bcryptjs, express-session, connect-flash |
| **Utils** | dotenv, method-override, uuid |
| **Dev** | nodemon |

## 📋 Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://mongodb.com/) (Community/Server edition, running locally on port 27017)
- Git

## 🚀 Quick Start

1. **Clone the repo**
   ```bash
   git clone <your-repo-url>
   cd Node_project-main
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup Environment Variables**
   Create `.env` file in root:
   ```env
   PORT=3000
   MONGO_URI=mongodb://127.0.0.1:27017/inventoryDB
   SESSION_SECRET=your_super_secret_key_here_change_me
   NODE_ENV=development
   ```

4. **Start MongoDB**
   Ensure MongoDB is running:
   ```bash
   mongod
   ```

5. **Run the app**
   ```bash
   # Production
   npm start

   # Development (auto-restart)
   npm run dev
   ```

6. **Access the app**
   Open [http://localhost:3000](http://localhost:3000)

   Default login: Check initial admin setup in routes/auth.js or create via UI.

## 📁 Project Structure

```
Node_project-main/
├── app.js                 # Main Express server
├── package.json           # Dependencies & scripts
├── config/
│   └── db.js             # MongoDB connection
├── middleware/
│   └── auth.js           # Admin authentication middleware
├── models/                # Mongoose schemas
│   ├── Fruit.js
│   ├── Invoice.js
│   ├── StockLog.js
│   ├── Supplier.js
│   └── index.js
├── routes/                # Express routers
│   ├── auth.js           # Login/Logout
│   ├── dashboard.js
│   ├── fruits.js         # Inventory CRUD
│   └── suppliers.js
├── public/
│   └── css/style.css     # Custom styles
├── views/                 # EJS templates
│   ├── partials/layout.ejs
│   ├── dashboard.ejs
│   ├── inventory.ejs
│   ├── suppliers.ejs
│   ├── login.ejs
│   └── 404.ejs
├── .env                   # Environment variables (create)
├── .gitignore
└── README.md
```

## 🔐 Default Admin Login

- **Username**: admin
- **Password**: admin123

*(Update in database or auth routes for production)*

## 🗄 Database Models

### Fruit
- `name`, `variety`, `unitPrice`, `stockQuantity`, `supplierId`, etc.

### Supplier
- `name`, `contact`, `address`, `phone`, etc.

### Invoice / StockLog
- Track purchases, sales, stock movements with timestamps.

## 📖 Usage Examples

1. **Login**: `/` → Enter credentials
2. **Dashboard**: `/dashboard` → Overview stats
3. **Manage Inventory**: `/inventory` → Add fruits, update stock
4. **Suppliers**: `/suppliers` → CRUD suppliers

## ⚙️ Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | Server port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/inventoryDB` | MongoDB connection string |
| `SESSION_SECRET` | `fruit_vault_secret` | Session encryption key |
| `NODE_ENV` | `development` | Environment mode |

## 🚨 Troubleshooting

- **MongoDB Connection Failed**: Ensure `mongod` is running, check `MONGO_URI`.
- **Port in Use**: Change `PORT` in `.env`.
- **Session Issues**: Regenerate `SESSION_SECRET`.
- **No Styles**: Ensure `public/css/style.css` exists.

## 🤝 Contributing

1. Fork the repo
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is [MIT](LICENSE) licensed.

---

⭐ **Star this repo if you found it useful!** ⭐

**Built with ❤️ for fruit warehouse managers**

