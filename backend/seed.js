const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('./models/User');
const Product = require('./models/Product');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/thiranex_ecommerce';

const sampleProducts = [
  {
    name: 'Wireless Headphones',
    description: 'Premium noise-cancelling wireless headphones with 30-hour battery life. Features deep bass and crystal-clear audio for an immersive listening experience.',
    price: 79.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    stock: 50
  },
  {
    name: 'Running Shoes',
    description: 'Lightweight and comfortable running shoes with responsive cushioning. Perfect for daily runs and marathon training.',
    price: 89.99,
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    stock: 35
  },
  {
    name: 'Smart Watch',
    description: 'Advanced smartwatch with health monitoring, GPS tracking, and 7-day battery life. Water resistant to 50 meters.',
    price: 199.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
    stock: 25
  },
  {
    name: 'Leather Backpack',
    description: 'Handcrafted genuine leather backpack with padded laptop compartment and multiple organizers. Perfect for work or travel.',
    price: 129.99,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
    stock: 20
  },
  {
    name: 'Coffee Maker',
    description: 'Programmable 12-cup coffee maker with built-in grinder and thermal carafe. Brews the perfect cup every morning.',
    price: 59.99,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400',
    stock: 40
  },
  {
    name: 'Yoga Mat',
    description: 'Premium non-slip yoga mat with alignment lines. Extra thick for joint protection during your practice.',
    price: 34.99,
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400',
    stock: 60
  },
  {
    name: 'Sunglasses',
    description: 'Polarized UV400 protection sunglasses with lightweight titanium frame. Includes carrying case and cleaning cloth.',
    price: 149.99,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400',
    stock: 30
  },
  {
    name: 'Mechanical Keyboard',
    description: 'RGB mechanical gaming keyboard with Cherry MX switches and programmable keys. Durable aluminum frame.',
    price: 119.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400',
    stock: 45
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@thiranex.com',
      password: 'admin123',
      role: 'admin'
    });
    console.log(`Admin user created: admin@thiranex.com / admin123`);

    // Create regular user
    const user = await User.create({
      name: 'Test User',
      email: 'user@test.com',
      password: 'user123',
      role: 'user'
    });
    console.log(`Test user created: user@test.com / user123`);

    // Insert sample products
    const products = await Product.insertMany(sampleProducts);
    console.log(`Inserted ${products.length} sample products`);

    console.log('\nDatabase seeded successfully!');
    console.log('-------------------------------');
    console.log('Admin Login: admin@thiranex.com / admin123');
    console.log('User Login:  user@test.com / user123');
    console.log('-------------------------------\n');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
}

seedDatabase();