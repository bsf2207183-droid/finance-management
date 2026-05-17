const express = require('express');
const {
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount,
  getUserStats
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const {
  validateProfileUpdate,
  validatePasswordChange
} = require('../middleware/validation');

const router = express.Router();

// All routes are protected
router.use(protect);

router.route('/profile')
  .get(getProfile)
  .put(validateProfileUpdate, updateProfile);

router.put('/password', validatePasswordChange, changePassword);
router.delete('/account', deleteAccount);
router.get('/stats', getUserStats);

module.exports = router;