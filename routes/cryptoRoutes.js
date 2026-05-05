const express = require('express');
const router = express.Router();
const {
  getAllCryptocurrencies,
  getCryptocurrencyById,
  getTopGainers,
  getTopLosers,
  getNewListings,
  addCryptocurrency,
  updateCryptocurrency,
  deleteCryptocurrency
} = require('../controllers/cryptoController');
const { authMiddleware } = require('../middleware/auth');
const {
  validateCryptocurrency,
  handleValidationErrors
} = require('../utils/validators');

// Public routes
router.get('/crypto', getAllCryptocurrencies);
router.get('/crypto/gainers', getTopGainers);
router.get('/crypto/losers', getTopLosers);
router.get('/crypto/new', getNewListings);
router.get('/crypto/:id', getCryptocurrencyById);

// Protected routes (authenticated users only)
router.post('/crypto', authMiddleware, validateCryptocurrency, handleValidationErrors, addCryptocurrency);
router.put('/crypto/:id', authMiddleware, updateCryptocurrency);
router.delete('/crypto/:id', authMiddleware, deleteCryptocurrency);

module.exports = router;