const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
dotenv.config();

// Import models
const User = require('../models/User');
const Cryptocurrency = require('../models/Cryptocurrency');

// Sample cryptocurrency data
const sampleCryptos = [
  {
    name: 'bitcoin',
    symbol: 'BTC',
    price: 43250.75,
    image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
    change24h: 2.5,
    marketCap: 845000000000,
    volume24h: 28500000000,
    circulatingSupply: 19500000,
    rank: 1,
    isActive: true
  },
  {
    name: 'ethereum',
    symbol: 'ETH',
    price: 2250.30,
    image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
    change24h: 1.8,
    marketCap: 270000000000,
    volume24h: 15000000000,
    circulatingSupply: 120000000,
    rank: 2,
    isActive: true
  },
  {
    name: 'binance coin',
    symbol: 'BNB',
    price: 310.25,
    image: 'https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png',
    change24h: -0.5,
    marketCap: 48000000000,
    volume24h: 1200000000,
    circulatingSupply: 153000000,
    rank: 3,
    isActive: true
  },
  {
    name: 'ripple',
    symbol: 'XRP',
    price: 0.62,
    image: 'https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png',
    change24h: -2.1,
    marketCap: 33000000000,
    volume24h: 1100000000,
    circulatingSupply: 52000000000,
    rank: 4,
    isActive: true
  },
  {
    name: 'solana',
    symbol: 'SOL',
    price: 98.45,
    image: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
    change24h: 8.3,
    marketCap: 42000000000,
    volume24h: 2200000000,
    circulatingSupply: 420000000,
    rank: 5,
    isActive: true
  },
  {
    name: 'cardano',
    symbol: 'ADA',
    price: 0.52,
    image: 'https://assets.coingecko.com/coins/images/975/large/cardano.png',
    change24h: 5.2,
    marketCap: 18500000000,
    volume24h: 450000000,
    circulatingSupply: 35000000000,
    rank: 6,
    isActive: true
  },
  {
    name: 'dogecoin',
    symbol: 'DOGE',
    price: 0.082,
    image: 'https://assets.coingecko.com/coins/images/5/large/dogecoin.png',
    change24h: 12.5,
    marketCap: 11500000000,
    volume24h: 890000000,
    circulatingSupply: 142000000000,
    rank: 7,
    isActive: true
  },
  {
    name: 'polkadot',
    symbol: 'DOT',
    price: 7.25,
    image: 'https://assets.coingecko.com/coins/images/12171/large/polkadot.png',
    change24h: 3.2,
    marketCap: 9200000000,
    volume24h: 280000000,
    circulatingSupply: 1270000000,
    rank: 8,
    isActive: true
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/coinbase_clone');
    console.log('✅ Connected to MongoDB\n');

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Cryptocurrency.deleteMany({});
    console.log('✅ Cleared existing data\n');

    // Insert cryptocurrencies
    console.log('Inserting cryptocurrencies...');
    const insertedCryptos = await Cryptocurrency.insertMany(sampleCryptos);
    console.log(`✅ Inserted ${insertedCryptos.length} cryptocurrencies\n`);

    // Create users - manually hash passwords
    console.log('Creating users...');
    
    const salt = await bcrypt.genSalt(10);
    
    // Hash passwords manually
    const adminHashedPassword = await bcrypt.hash('admin123456', salt);
    const admin = new User({
      name: 'Admin User',
      email: 'admin@example.com',
      password: adminHashedPassword,
      role: 'admin',
      balance: 100000
    });
    await admin.save();
    console.log('✅ Created admin user - Email: admin@example.com, Password: admin123456');

    // Create regular user
    const userHashedPassword = await bcrypt.hash('test123456', salt);
    const user = new User({
      name: 'Test User',
      email: 'test@example.com',
      password: userHashedPassword,
      role: 'user',
      balance: 50000
    });
    await user.save();
    console.log('✅ Created regular user - Email: test@example.com, Password: test123456\n');

    // Display summary
    console.log('📊 Database Summary:');
    console.log('-------------------');
    console.log(`Cryptocurrencies: ${insertedCryptos.length}`);
    console.log(`Users: 2 (1 admin, 1 regular)`);
    console.log(`\n🚀 Database seeded successfully!\n`);
    console.log('You can now:');
    console.log('1. Start the server: npm run dev');
    console.log('2. Test login with:');
    console.log('   - Admin: admin@example.com / admin123456');
    console.log('   - User: test@example.com / test123456');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    console.error('Error details:', error.message);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase();