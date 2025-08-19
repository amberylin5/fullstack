// middleware/auth.js
const { Account } = require('../models'); // Import the Account model
module.exports = async (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  try {
    // Fetch user data from database using the session userId
    const user = await Account.findByPk(req.session.userId); // or however you query users
    
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    
    req.user = user; // Now req.user.email will be available
    next();
  } catch (error) {
    console.error('Error fetching user:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};