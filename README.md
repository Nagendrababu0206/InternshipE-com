# Thiranex E-Commerce Application

A full-stack e-commerce web application built with Node.js, Express, MongoDB, and vanilla JavaScript. Features product management, shopping cart, checkout, user authentication with role-based access (Admin/User), and order tracking.

## Project Structure

```
thiranex/
├── backend/
│   ├── models/          # Mongoose schemas (User, Product, Order)
│   ├── routes/          # API routes (auth, products, orders)
│   ├── middleware/      # JWT auth middleware
│   ├── data.js         # Unified data access layer
│   ├── store.js        # In-memory fallback store
│   ├── seed.js         # MongoDB seed script
│   └── server.js       # Express server entry point
├── public/
│   ├── index.html      # SPA frontend
│   ├── css/style.css   # Full responsive styles
│   └── js/app.js       # Frontend application logic
├── .env                # Environment configuration
├── package.json
└── README.md