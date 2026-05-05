const jwt = require('jsonwebtoken');

const generateToken = (userId, email, role = 'user') => {
  return jwt.sign(
    { 
      userId, 
      email,
      role 
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '7d'
    }
  );
};

const setTokenCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/'
  });
};

const clearTokenCookie = (res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/'
  });
};

module.exports = {
  generateToken,
  setTokenCookie,
  clearTokenCookie
};