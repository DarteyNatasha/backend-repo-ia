const mongoose = require('mongoose');

const cryptocurrencySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a cryptocurrency name'],
    unique: true,
    trim: true
  },
  symbol: {
    type: String,
    required: [true, 'Please provide a symbol'],
    unique: true,
    uppercase: true,
    trim: true,
    maxlength: 10
  },
  price: {
    type: Number,
    required: [true, 'Please provide a price'],
    min: [0, 'Price cannot be negative']
  },
  image: {
    type: String,
    required: [true, 'Please provide an image URL'],
    match: [/^https?:\/\/.+/, 'Please provide a valid URL']
  },
  change24h: {
    type: Number,
    required: [true, 'Please provide 24h change percentage'],
    default: 0
  },
  marketCap: {
    type: Number,
    default: 0,
    min: 0
  },
  volume24h: {
    type: Number,
    default: 0,
    min: 0
  },
  circulatingSupply: {
    type: Number,
    default: 0,
    min: 0
  },
  rank: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Remove duplicate index - only keep the unique indexes from schema definition
// The indexes are automatically created by the `unique: true` option

// Virtual for price change class
cryptocurrencySchema.virtual('changeClass').get(function() {
  return this.change24h >= 0 ? 'positive' : 'negative';
});

// Method to format price
cryptocurrencySchema.methods.formatPrice = function() {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(this.price);
};

module.exports = mongoose.model('Cryptocurrency', cryptocurrencySchema);