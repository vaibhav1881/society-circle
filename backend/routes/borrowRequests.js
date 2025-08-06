const express = require('express');
const router = express.Router();
const { auth } = require('../middlewares/auth');
const {
  getBorrowRequests,
  getBorrowRequest,
  approveRequest,
  rejectRequest,
  markPickup,
  markReturn,
  cancelRequest,
  rateTransaction
} = require('../controllers/borrowController');

// All routes are protected
router.use(auth);

// Get user's borrow requests
router.get('/', getBorrowRequests);

// Get single borrow request
router.get('/:id', getBorrowRequest);

// Approve borrow request
router.put('/:id/approve', approveRequest);

// Reject borrow request
router.put('/:id/reject', rejectRequest);

// Mark item as picked up
router.put('/:id/pickup', markPickup);

// Mark item as returned
router.put('/:id/return', markReturn);

// Cancel borrow request
router.put('/:id/cancel', cancelRequest);

// Rate a borrow transaction
router.post('/:id/rate', rateTransaction);

module.exports = router; 