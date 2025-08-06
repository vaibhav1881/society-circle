const Item = require('../models/Item');
const BorrowRequest = require('../models/BorrowRequest');
const User = require('../models/User');

// @desc    Create new item listing
// @route   POST /api/items
// @access  Private
const createItem = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      condition,
      pickupInstructions,
      returnInstructions,
      maxBorrowDays,
      requiresDeposit,
      depositAmount,
      tags,
      location
    } = req.body;

    const item = new Item({
      title,
      description,
      category,
      condition: condition || 'good',
      owner: req.user._id,
      buildingId: req.user.buildingId,
      pickupInstructions,
      returnInstructions,
      maxBorrowDays: maxBorrowDays || 7,
      requiresDeposit: requiresDeposit || false,
      depositAmount: depositAmount || 0,
      tags: tags || [],
      location: location || {}
    });

    await item.save();

    res.status(201).json({
      message: 'Item created successfully',
      item
    });

  } catch (error) {
    console.error('Create item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all items in building
// @route   GET /api/items
// @access  Private
const getItems = async (req, res) => {
  try {
    const {
      category,
      availability,
      search,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {
      buildingId: req.user.buildingId,
      isActive: true
    };

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by availability
    if (availability) {
      query.availability = availability;
    }

    // Search functionality
    if (search) {
      query.$text = { $search: search };
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const items = await Item.find(query)
      .populate('owner', 'firstName lastName apartmentNumber profilePicture')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Item.countDocuments(query);

    res.json({
      items,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single item by ID
// @route   GET /api/items/:id
// @access  Private
const getItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate('owner', 'firstName lastName apartmentNumber profilePicture bio')
      .populate('buildingId', 'name address');

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Check if item belongs to same building
    if (item.buildingId._id.toString() !== req.user.buildingId.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ item });

  } catch (error) {
    console.error('Get item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update item
// @route   PUT /api/items/:id
// @access  Private
const updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Check if user owns the item
    if (item.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this item' });
    }

    const {
      title,
      description,
      category,
      condition,
      availability,
      pickupInstructions,
      returnInstructions,
      maxBorrowDays,
      requiresDeposit,
      depositAmount,
      tags,
      location
    } = req.body;

    // Update fields
    if (title) item.title = title;
    if (description) item.description = description;
    if (category) item.category = category;
    if (condition) item.condition = condition;
    if (availability) item.availability = availability;
    if (pickupInstructions !== undefined) item.pickupInstructions = pickupInstructions;
    if (returnInstructions !== undefined) item.returnInstructions = returnInstructions;
    if (maxBorrowDays) item.maxBorrowDays = maxBorrowDays;
    if (requiresDeposit !== undefined) item.requiresDeposit = requiresDeposit;
    if (depositAmount !== undefined) item.depositAmount = depositAmount;
    if (tags) item.tags = tags;
    if (location) item.location = location;

    await item.save();

    res.json({
      message: 'Item updated successfully',
      item
    });

  } catch (error) {
    console.error('Update item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete item
// @route   DELETE /api/items/:id
// @access  Private
const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Check if user owns the item
    if (item.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }

    // Check if item is currently borrowed
    const activeBorrow = await BorrowRequest.findOne({
      item: item._id,
      status: { $in: ['active', 'overdue'] }
    });

    if (activeBorrow) {
      return res.status(400).json({ message: 'Cannot delete item that is currently borrowed' });
    }

    // Soft delete
    item.isActive = false;
    await item.save();

    res.json({ message: 'Item deleted successfully' });

  } catch (error) {
    console.error('Delete item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Request to borrow item
// @route   POST /api/items/:id/request
// @access  Private
const requestBorrow = async (req, res) => {
  try {
    const { borrowDuration, message } = req.body;

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Check if item is available
    if (item.availability !== 'available') {
      return res.status(400).json({ message: 'Item is not available for borrowing' });
    }

    // Check if user is not the owner
    if (item.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot borrow your own item' });
    }

    // Check if user already has a pending request for this item
    const existingRequest = await BorrowRequest.findOne({
      item: item._id,
      borrower: req.user._id,
      status: { $in: ['pending', 'approved'] }
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'You already have a pending request for this item' });
    }

    // Create borrow request
    const borrowRequest = new BorrowRequest({
      item: item._id,
      borrower: req.user._id,
      owner: item.owner,
      buildingId: req.user.buildingId,
      borrowDuration,
      message
    });

    await borrowRequest.save();

    res.status(201).json({
      message: 'Borrow request sent successfully',
      borrowRequest
    });

  } catch (error) {
    console.error('Request borrow error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user's items
// @route   GET /api/items/my-items
// @access  Private
const getMyItems = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const items = await Item.find({
      owner: req.user._id,
      isActive: true
    })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Item.countDocuments({
      owner: req.user._id,
      isActive: true
    });

    res.json({
      items,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get my items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get item categories
// @route   GET /api/items/categories
// @access  Private
const getCategories = async (req, res) => {
  try {
    const categories = [
      'tools',
      'electronics',
      'books',
      'sports',
      'kitchen',
      'furniture',
      'clothing',
      'toys',
      'garden',
      'other'
    ];

    res.json({ categories });

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createItem,
  getItems,
  getItem,
  updateItem,
  deleteItem,
  requestBorrow,
  getMyItems,
  getCategories
}; 