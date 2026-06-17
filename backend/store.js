/**
 * In-memory data store fallback for when MongoDB is unavailable.
 */
const crypto = require('crypto');

class InMemoryStore {
  constructor() {
    this.collections = {};
  }

  collection(name) {
    if (!this.collections[name]) {
      this.collections[name] = [];
    }
    return new Collection(name, this.collections[name]);
  }
}

class Collection {
  constructor(name, data) {
    this.name = name;
    this.data = data;
  }

  _generateId() {
    return crypto.randomBytes(12).toString('hex');
  }

  _clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  find(query = {}) {
    let results = [...this.data];
    for (const key of Object.keys(query)) {
      if (typeof query[key] === 'object' && query[key] !== null) {
        const q = query[key];
        if (q.$regex) {
          const flags = q.$options || '';
          const re = new RegExp(q.$regex, flags);
          results = results.filter(item => re.test(item[key]));
        } else if (q.$gte !== undefined || q.$lte !== undefined) {
          results = results.filter(item => {
            let match = true;
            if (q.$gte !== undefined && item[key] < q.$gte) match = false;
            if (q.$lte !== undefined && item[key] > q.$lte) match = false;
            return match;
          });
        }
      } else {
        results = results.filter(item => item[key] === query[key]);
      }
    }
    return results;
  }

  findOne(query = {}) {
    const results = this.find(query);
    return results.length > 0 ? this._clone(results[0]) : null;
  }

  findById(id) {
    return this.findOne({ _id: id });
  }

  insertOne(doc) {
    const _id = doc._id || this._generateId();
    const newDoc = { _id, ...this._clone(doc) };
    if (!newDoc.createdAt) newDoc.createdAt = new Date().toISOString();
    this.data.push(newDoc);
    return this._clone(newDoc);
  }

  insertMany(docs) {
    return docs.map(doc => this.insertOne(doc));
  }

  findByIdAndUpdate(id, update, options = {}) {
    const index = this.data.findIndex(item => item._id === id);
    if (index === -1) return null;

    if (update.$set) {
      Object.assign(this.data[index], update.$set);
    } else if (update.$inc) {
      for (const key of Object.keys(update.$inc)) {
        this.data[index][key] = (this.data[index][key] || 0) + update.$inc[key];
      }
    } else {
      Object.assign(this.data[index], update);
    }

    return options.new !== false ? this._clone(this.data[index]) : this._clone(this.data[index]);
  }

  findByIdAndDelete(id) {
    const index = this.data.findIndex(item => item._id === id);
    if (index === -1) return null;
    const deleted = this.data.splice(index, 1)[0];
    return this._clone(deleted);
  }

  deleteMany(query = {}) {
    const toDelete = this.find(query);
    this.data = this.data.filter(item => !toDelete.some(d => d._id === item._id));
    return { deletedCount: toDelete.length };
  }
}

// Initialize store
const store = new InMemoryStore();

// Pre-seed with sample data (using a simple hash to avoid async issues)
const sampleProducts = [
  { _id: 'prod001', name: 'Wireless Headphones', description: 'Premium noise-cancelling wireless headphones with 30-hour battery life. Features deep bass and crystal-clear audio for an immersive listening experience.', price: 79.99, category: 'Electronics', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', stock: 50 },
  { _id: 'prod002', name: 'Running Shoes', description: 'Lightweight and comfortable running shoes with responsive cushioning. Perfect for daily runs and marathon training.', price: 89.99, category: 'Sports', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', stock: 35 },
  { _id: 'prod003', name: 'Smart Watch', description: 'Advanced smartwatch with health monitoring, GPS tracking, and 7-day battery life. Water resistant to 50 meters.', price: 199.99, category: 'Electronics', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400', stock: 25 },
  { _id: 'prod004', name: 'Leather Backpack', description: 'Handcrafted genuine leather backpack with padded laptop compartment and multiple organizers. Perfect for work or travel.', price: 129.99, category: 'Accessories', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', stock: 20 },
  { _id: 'prod005', name: 'Coffee Maker', description: 'Programmable 12-cup coffee maker with built-in grinder and thermal carafe. Brews the perfect cup every morning.', price: 59.99, category: 'Home', image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400', stock: 40 },
  { _id: 'prod006', name: 'Yoga Mat', description: 'Premium non-slip yoga mat with alignment lines. Extra thick for joint protection during your practice.', price: 34.99, category: 'Sports', image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400', stock: 60 },
  { _id: 'prod007', name: 'Sunglasses', description: 'Polarized UV400 protection sunglasses with lightweight titanium frame. Includes carrying case and cleaning cloth.', price: 149.99, category: 'Accessories', image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400', stock: 30 },
  { _id: 'prod008', name: 'Mechanical Keyboard', description: 'RGB mechanical gaming keyboard with Cherry MX switches and programmable keys. Durable aluminum frame.', price: 119.99, category: 'Electronics', image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400', stock: 45 }
];

// Seed products
store.collection('products').insertMany(sampleProducts);

// Seed users (passwords hashed via simple hash - will be replaced with bcrypt compare at runtime)
// We pre-compute bcrypt hashes at module load time
function initializeUsers() {
  const bcrypt = require('bcryptjs');
  const salt = bcrypt.genSaltSync(10);
  const adminHash = bcrypt.hashSync('admin123', salt);
  const userHash = bcrypt.hashSync('user123', salt);

  store.collection('users').insertMany([
    { _id: 'user_admin', name: 'Admin User', email: 'admin@thiranex.com', password: adminHash, role: 'admin', createdAt: new Date().toISOString() },
    { _id: 'user_test', name: 'Test User', email: 'user@test.com', password: userHash, role: 'user', createdAt: new Date().toISOString() }
  ]);

  console.log('In-memory store seeded with sample data');
}

initializeUsers();

module.exports = store;