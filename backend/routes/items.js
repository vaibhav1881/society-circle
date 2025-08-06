const express = require('express');
const router = express.Router();
const { auth } = require('../middlewares/auth');
const { validateItemCreation, validateBorrowRequest } = require('../middlewares/validation');
const {
  createItem,
  getItems,
  getItem,
  updateItem,
  deleteItem,
  requestBorrow,
  getMyItems,
  getCategories
} = require('../controllers/itemController');

// All routes are protected
router.use(auth);

// Get categories
router.get('/categories', getCategories);

// Get user's items
router.get('/my-items', getMyItems);

// Get all items in building
router.get('/', getItems);

// Create new item
router.post('/', validateItemCreation, createItem);

// Get single item
router.get('/:id', getItem);

// Update item
router.put('/:id', validateItemCreation, updateItem);

// Delete item
router.delete('/:id', deleteItem);

// Request to borrow item
router.post('/:id/request', validateBorrowRequest, requestBorrow);

module.exports = router; 