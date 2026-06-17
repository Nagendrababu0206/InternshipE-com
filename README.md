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
```

## Features

### 1. Product Catalog
- Browse products with grid layout
- Search products by name
- Filter by category and price range
- View product details, stock status, and pricing
- 8 pre-loaded sample products across multiple categories

### 2. Shopping Cart
- Add/remove products with one click
- Adjust quantities with +/- controls
- Real-time price calculation
- Free shipping on orders over $50
- Persistent cart (localStorage)

### 3. Checkout
- Shipping address form
- Order summary with itemized list
- Stock validation before order placement
- Automatic inventory deduction

### 4. User Authentication
- JWT-based secure authentication
- Registration with name, email, and password
- Login/logout functionality
- Persistent sessions via localStorage tokens
- Role-based access control (User / Admin)

### 5. Order Management (User)
- View order history with status tracking
- Order details including items, totals, and shipping address
- Order status indicators with color-coded badges

### 6. Admin Dashboard
- **Product Management:** Add new products, view all products, delete products
- **Order Management:** View all orders, update order status (pending → processing → shipped → delivered → cancelled)
- Quick-action buttons for shipping and delivery status updates

### 7. Responsive Design
- Mobile-friendly navigation with hamburger menu
- Responsive grid layouts
- Adaptive tables for admin panel
- Works seamlessly on desktop, tablet, and mobile

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose ODM) with automatic in-memory fallback
- **Authentication:** JSON Web Tokens (JWT), bcrypt password hashing
- **Frontend:** Vanilla JavaScript, CSS3, HTML5 (SPA architecture)
- **Styling:** Custom CSS with responsive design

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (optional - falls back to in-memory store)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Nagendrababu0206/Thiranex.git
   cd Thiranex
   ```

2. Install dependencies:
   ```bash
   cd backend && npm install
   ```

3. (Optional) Configure environment variables in `.env`:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/thiranex_ecommerce
   JWT_SECRET=thiranex_ecommerce_jwt_secret_key_2024
   JWT_EXPIRES_IN=7d
   ```

4. (Optional) Seed MongoDB database:
   ```bash
   node backend/seed.js
   ```

5. Start the server:
   ```bash
   node backend/server.js
   ```

6. Open your browser and navigate to:
   ```
   http://localhost:5000
   ```

## Test Accounts

| Role  | Email                 | Password  |
|-------|-----------------------|-----------|
| Admin | admin@thiranex.com    | admin123  |
| User  | user@test.com         | user123   |

## API Endpoints

### Authentication
| Method | Endpoint               | Description          | Auth Required |
|--------|------------------------|----------------------|---------------|
| POST   | /api/auth/register     | Register new user    | No            |
| POST   | /api/auth/login        | Login user           | No            |
| GET    | /api/auth/profile      | Get user profile     | Yes           |

### Products
| Method | Endpoint               | Description          | Auth Required |
|--------|------------------------|----------------------|---------------|
| GET    | /api/products          | List all products    | No            |
| GET    | /api/products/:id      | Get single product   | No            |
| POST   | /api/products          | Add product          | Admin         |
| PUT    | /api/products/:id      | Update product       | Admin         |
| DELETE | /api/products/:id      | Delete product       | Admin         |

**Query Parameters for GET /api/products:**
- `category` - Filter by category
- `search` - Search product name (case-insensitive)
- `minPrice` - Minimum price filter
- `maxPrice` - Maximum price filter

### Orders
| Method | Endpoint                    | Description            | Auth Required |
|--------|-----------------------------|------------------------|---------------|
| POST   | /api/orders                 | Place new order        | Yes           |
| GET    | /api/orders/myorders        | Get user's orders      | Yes           |
| GET    | /api/orders                 | Get all orders         | Admin         |
| GET    | /api/orders/:id             | Get order by ID        | Yes (Owner/Admin) |
| PUT    | /api/orders/:id/status      | Update order status    | Admin         |

## Database

- Uses **MongoDB** when available (connection string in `.env`)
- Automatically falls back to **in-memory data store** when MongoDB is unavailable
- 8 sample products pre-loaded with seed data
- 2 user accounts (Admin + User) pre-seeded

### Sample Products
| Product             | Category     | Price   |
|---------------------|--------------|---------|
| Wireless Headphones | Electronics  | $79.99  |
| Running Shoes       | Sports       | $89.99  |
| Smart Watch         | Electronics  | $199.99 |
| Leather Backpack    | Accessories  | $129.99 |
| Coffee Maker        | Home         | $59.99  |
| Yoga Mat            | Sports       | $34.99  |
| Sunglasses          | Accessories  | $149.99 |
| Mechanical Keyboard | Electronics  | $119.99 |

## License

This project is created for educational purposes as part of Thiranex full-stack development training.