/**
 * Data Access Layer - provides unified interface for MongoDB and in-memory store
 */
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');
const store = require('./store');

let useMongoDB = true;

function setUseMongoDB(value) {
  useMongoDB = value;
  console.log(`Data layer using ${useMongoDB ? 'MongoDB' : 'in-memory store'}`);
}

// User operations
async function findUserByEmail(email) {
  if (useMongoDB) {
    try {
      return await User.findOne({ email }).select('+password');
    } catch { return null; }
  }
  const users = store.collection('users');
  const user = users.findOne({ email });
  return user || null;
}

async function findUserById(id) {
  if (useMongoDB) {
    try { return await User.findById(id); } catch { return null; }
  }
  return store.collection('users').findById(id) || null;
}

async function createUser(data) {
  if (useMongoDB) {
    try { return await User.create(data); } catch (e) { throw e; }
  }
  return store.collection('users').insertOne(data);
}

async function findAllUsers() {
  if (useMongoDB) {
    try { return await User.find({}); } catch { return []; }
  }
  return store.collection('users').find();
}

// Product operations
async function findProducts(query = {}) {
  if (useMongoDB) {
    try { return await Product.find(query).sort({ createdAt: -1 }); } catch { return []; }
  }
  let products = store.collection('products');
  let results = products.find(query);
  // Sort descending by createdAt
  results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return results;
}

async function findProductById(id) {
  if (useMongoDB) {
    try { return await Product.findById(id); } catch { return null; }
  }
  return store.collection('products').findById(id) || null;
}

async function createProduct(data) {
  if (useMongoDB) {
    try { return await Product.create(data); } catch (e) { throw e; }
  }
  return store.collection('products').insertOne(data);
}

async function updateProduct(id, data) {
  if (useMongoDB) {
    try { return await Product.findByIdAndUpdate(id, data, { new: true, runValidators: true }); } catch { return null; }
  }
  return store.collection('products').findByIdAndUpdate(id, data);
}

async function deleteProduct(id) {
  if (useMongoDB) {
    try {
      const p = await Product.findByIdAndDelete(id);
      return p;
    } catch { return null; }
  }
  return store.collection('products').findByIdAndDelete(id);
}

// Order operations
async function createOrder(data) {
  if (useMongoDB) {
    try { return await Order.create(data); } catch (e) { throw e; }
  }
  return store.collection('orders').insertOne(data);
}

async function findOrdersByUser(userId) {
  if (useMongoDB) {
    try { return await Order.find({ user: userId }).sort({ createdAt: -1 }); } catch { return []; }
  }
  let orders = store.collection('orders').find({ user: userId });
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return orders;
}

async function findOrderById(id) {
  if (useMongoDB) {
    try { return await Order.findById(id).populate('user', 'name email'); } catch { return null; }
  }
  return store.collection('orders').findById(id) || null;
}

async function findAllOrders(query = {}) {
  if (useMongoDB) {
    try { return await Order.find(query).populate('user', 'name email').sort({ createdAt: -1 }); } catch { return []; }
  }
  let orders = store.collection('orders').find(query);
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  // Populate user info
  const users = store.collection('users');
  return orders.map(o => {
    const user = users.findById(o.user);
    return { ...o, user: user ? { _id: user._id, name: user.name, email: user.email } : null };
  });
}

async function updateOrderStatus(id, status) {
  if (useMongoDB) {
    try { return await Order.findByIdAndUpdate(id, { status }, { new: true }); } catch { return null; }
  }
  return store.collection('orders').findByIdAndUpdate(id, { $set: { status } });
}

async function findProductAndUpdateStock(productId, quantity) {
  if (useMongoDB) {
    try {
      const product = await Product.findById(productId);
      if (!product || product.stock < quantity) return null;
      product.stock -= quantity;
      await product.save();
      return product;
    } catch { return null; }
  }
  const products = store.collection('products');
  const product = products.findById(productId);
  if (!product || product.stock < quantity) return null;
  return products.findByIdAndUpdate(productId, { stock: product.stock - quantity });
}

module.exports = {
  setUseMongoDB,
  findUserByEmail,
  findUserById,
  createUser,
  findAllUsers,
  findProducts,
  findProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createOrder,
  findOrdersByUser,
  findOrderById,
  findAllOrders,
  updateOrderStatus,
  findProductAndUpdateStock
};