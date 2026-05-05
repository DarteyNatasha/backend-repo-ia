const Cryptocurrency = require('../models/Cryptocurrency');

// @desc    Get all cryptocurrencies
// @route   GET /api/crypto
// @access  Public
const getAllCryptocurrencies = async (req, res) => {
  try {
    const { page = 1, limit = 50, sort = '-rank', search } = req.query;
    
    let query = { isActive: true };
    
    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { symbol: { $regex: search, $options: 'i' } }
      ];
    }
    
    const cryptocurrencies = await Cryptocurrency.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Cryptocurrency.countDocuments(query);
    
    res.json({
      success: true,
      count: cryptocurrencies.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: cryptocurrencies
    });
  } catch (error) {
    console.error('Get all cryptocurrencies error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching cryptocurrencies',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get cryptocurrency by ID
// @route   GET /api/crypto/:id
// @access  Public
const getCryptocurrencyById = async (req, res) => {
  try {
    const cryptocurrency = await Cryptocurrency.findById(req.params.id);
    
    if (!cryptocurrency) {
      return res.status(404).json({
        success: false,
        message: 'Cryptocurrency not found'
      });
    }
    
    res.json({
      success: true,
      data: cryptocurrency
    });
  } catch (error) {
    console.error('Get cryptocurrency error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching cryptocurrency',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get top gainers (highest 24h change)
// @route   GET /api/crypto/gainers
// @access  Public
const getTopGainers = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    const gainers = await Cryptocurrency.find({ isActive: true })
      .sort({ change24h: -1 })
      .limit(limit);
    
    res.json({
      success: true,
      count: gainers.length,
      data: gainers
    });
  } catch (error) {
    console.error('Get top gainers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching top gainers',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get top losers (lowest 24h change)
// @route   GET /api/crypto/losers
// @access  Public
const getTopLosers = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    const losers = await Cryptocurrency.find({ isActive: true })
      .sort({ change24h: 1 })
      .limit(limit);
    
    res.json({
      success: true,
      count: losers.length,
      data: losers
    });
  } catch (error) {
    console.error('Get top losers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching top losers',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get new listings (most recent)
// @route   GET /api/crypto/new
// @access  Public
const getNewListings = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    const newListings = await Cryptocurrency.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(limit);
    
    res.json({
      success: true,
      count: newListings.length,
      data: newListings
    });
  } catch (error) {
    console.error('Get new listings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching new listings',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Add new cryptocurrency (Any authenticated user)
// @route   POST /api/crypto
// @access  Private (Authenticated users only)
const addCryptocurrency = async (req, res) => {
  try {
    const { 
      name, 
      symbol, 
      price, 
      image, 
      change24h, 
      marketCap, 
      volume24h, 
      circulatingSupply,
      rank 
    } = req.body;

    // Validate required fields
    if (!name || !symbol || !price || !image || change24h === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, symbol, price, image, change24h'
      });
    }

    // Check if cryptocurrency already exists
    const existingCrypto = await Cryptocurrency.findOne({ 
      $or: [
        { name: name.toLowerCase() }, 
        { symbol: symbol.toUpperCase() }
      ] 
    });
    
    if (existingCrypto) {
      return res.status(400).json({
        success: false,
        message: 'Cryptocurrency with this name or symbol already exists'
      });
    }

    // Create new cryptocurrency
    const crypto = new Cryptocurrency({
      name: name.toLowerCase(),
      symbol: symbol.toUpperCase(),
      price: Number(price),
      image,
      change24h: Number(change24h),
      marketCap: marketCap || 0,
      volume24h: volume24h || 0,
      circulatingSupply: circulatingSupply || 0,
      rank: rank || 0
    });

    await crypto.save();

    res.status(201).json({
      success: true,
      message: 'Cryptocurrency added successfully',
      data: crypto
    });
  } catch (error) {
    console.error('Add cryptocurrency error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding cryptocurrency',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update cryptocurrency (Admin only)
// @route   PUT /api/crypto/:id
// @access  Private/Admin
const updateCryptocurrency = async (req, res) => {
  try {
    const crypto = await Cryptocurrency.findById(req.params.id);
    
    if (!crypto) {
      return res.status(404).json({
        success: false,
        message: 'Cryptocurrency not found'
      });
    }
    
    const updates = req.body;
    const allowedUpdates = ['name', 'symbol', 'price', 'image', 'change24h', 'marketCap', 'volume24h', 'circulatingSupply', 'rank', 'isActive'];
    
    allowedUpdates.forEach(field => {
      if (updates[field] !== undefined) {
        crypto[field] = field === 'symbol' ? updates[field].toUpperCase() : 
                       field === 'name' ? updates[field].toLowerCase() : 
                       updates[field];
      }
    });
    
    await crypto.save();
    
    res.json({
      success: true,
      message: 'Cryptocurrency updated successfully',
      data: crypto
    });
  } catch (error) {
    console.error('Update cryptocurrency error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating cryptocurrency',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete cryptocurrency (Admin only)
// @route   DELETE /api/crypto/:id
// @access  Private/Admin
const deleteCryptocurrency = async (req, res) => {
  try {
    const crypto = await Cryptocurrency.findById(req.params.id);
    
    if (!crypto) {
      return res.status(404).json({
        success: false,
        message: 'Cryptocurrency not found'
      });
    }
    
    await crypto.deleteOne();
    
    res.json({
      success: true,
      message: 'Cryptocurrency deleted successfully'
    });
  } catch (error) {
    console.error('Delete cryptocurrency error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting cryptocurrency',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  getAllCryptocurrencies,
  getCryptocurrencyById,
  getTopGainers,
  getTopLosers,
  getNewListings,
  addCryptocurrency,
  updateCryptocurrency,
  deleteCryptocurrency
};