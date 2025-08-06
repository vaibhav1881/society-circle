const BorrowRequest = require('../models/BorrowRequest');
const Item = require('../models/Item');
const User = require('../models/User');

// @desc    Get user's borrow requests (as borrower or owner)
// @route   GET /api/borrow-requests
// @access  Private
const getBorrowRequests = async (req, res) => {
  try {
    const { status, role, page = 1, limit = 20 } = req.query;

    let query = {};

    // Filter by role (borrower or owner)
    if (role === 'borrower') {
      query.borrower = req.user._id;
    } else if (role === 'owner') {
      query.owner = req.user._id;
    } else {
      // Get both borrower and owner requests
      query.$or = [
        { borrower: req.user._id },
        { owner: req.user._id }
      ];
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    const borrowRequests = await BorrowRequest.find(query)
      .populate('item', 'title description category images condition')
      .populate('borrower', 'firstName lastName apartmentNumber profilePicture')
      .populate('owner', 'firstName lastName apartmentNumber profilePicture')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await BorrowRequest.countDocuments(query);

    res.json({
      borrowRequests,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get borrow requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single borrow request
// @route   GET /api/borrow-requests/:id
// @access  Private
const getBorrowRequest = async (req, res) => {
  try {
    const borrowRequest = await BorrowRequest.findById(req.params.id)
      .populate('item', 'title description category images condition pickupInstructions returnInstructions')
      .populate('borrower', 'firstName lastName apartmentNumber profilePicture phone')
      .populate('owner', 'firstName lastName apartmentNumber profilePicture phone')
      .populate('buildingId', 'name address');

    if (!borrowRequest) {
      return res.status(404).json({ message: 'Borrow request not found' });
    }

    // Check if user is involved in this request
    if (borrowRequest.borrower._id.toString() !== req.user._id.toString() &&
        borrowRequest.owner._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this request' });
    }

    res.json({ borrowRequest });

  } catch (error) {
    console.error('Get borrow request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Approve borrow request
// @route   PUT /api/borrow-requests/:id/approve
// @access  Private
const approveRequest = async (req, res) => {
  try {
    const { ownerResponse } = req.body;

    const borrowRequest = await BorrowRequest.findById(req.params.id);
    if (!borrowRequest) {
      return res.status(404).json({ message: 'Borrow request not found' });
    }

    // Check if user is the owner
    if (borrowRequest.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to approve this request' });
    }

    // Check if request is pending
    if (borrowRequest.status !== 'pending') {
      return res.status(400).json({ message: 'Request is not pending' });
    }

    // Update request
    borrowRequest.status = 'approved';
    borrowRequest.approvedDate = new Date();
    borrowRequest.ownerResponse = ownerResponse || '';

    // Calculate expected return date
    const expectedReturnDate = new Date();
    expectedReturnDate.setDate(expectedReturnDate.getDate() + borrowRequest.borrowDuration);
    borrowRequest.expectedReturnDate = expectedReturnDate;

    await borrowRequest.save();

    // Update item availability
    const item = await Item.findById(borrowRequest.item);
    if (item) {
      item.availability = 'borrowed';
      await item.save();
    }

    res.json({
      message: 'Borrow request approved successfully',
      borrowRequest
    });

  } catch (error) {
    console.error('Approve request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Reject borrow request
// @route   PUT /api/borrow-requests/:id/reject
// @access  Private
const rejectRequest = async (req, res) => {
  try {
    const { ownerResponse } = req.body;

    const borrowRequest = await BorrowRequest.findById(req.params.id);
    if (!borrowRequest) {
      return res.status(404).json({ message: 'Borrow request not found' });
    }

    // Check if user is the owner
    if (borrowRequest.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to reject this request' });
    }

    // Check if request is pending
    if (borrowRequest.status !== 'pending') {
      return res.status(400).json({ message: 'Request is not pending' });
    }

    // Update request
    borrowRequest.status = 'rejected';
    borrowRequest.ownerResponse = ownerResponse || '';

    await borrowRequest.save();

    res.json({
      message: 'Borrow request rejected successfully',
      borrowRequest
    });

  } catch (error) {
    console.error('Reject request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Mark item as picked up
// @route   PUT /api/borrow-requests/:id/pickup
// @access  Private
const markPickup = async (req, res) => {
  try {
    const borrowRequest = await BorrowRequest.findById(req.params.id);
    if (!borrowRequest) {
      return res.status(404).json({ message: 'Borrow request not found' });
    }

    // Check if user is the borrower
    if (borrowRequest.borrower.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to mark pickup' });
    }

    // Check if request is approved
    if (borrowRequest.status !== 'approved') {
      return res.status(400).json({ message: 'Request is not approved' });
    }

    // Update request
    borrowRequest.status = 'active';
    borrowRequest.pickupDate = new Date();

    await borrowRequest.save();

    res.json({
      message: 'Item pickup marked successfully',
      borrowRequest
    });

  } catch (error) {
    console.error('Mark pickup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Mark item as returned
// @route   PUT /api/borrow-requests/:id/return
// @access  Private
const markReturn = async (req, res) => {
  try {
    const borrowRequest = await BorrowRequest.findById(req.params.id);
    if (!borrowRequest) {
      return res.status(404).json({ message: 'Borrow request not found' });
    }

    // Check if user is the borrower
    if (borrowRequest.borrower.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to mark return' });
    }

    // Check if request is active
    if (borrowRequest.status !== 'active') {
      return res.status(400).json({ message: 'Request is not active' });
    }

    // Update request
    borrowRequest.status = 'returned';
    borrowRequest.actualReturnDate = new Date();

    await borrowRequest.save();

    // Update item availability
    const item = await Item.findById(borrowRequest.item);
    if (item) {
      item.availability = 'available';
      item.incrementBorrows();
    }

    res.json({
      message: 'Item return marked successfully',
      borrowRequest
    });

  } catch (error) {
    console.error('Mark return error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Cancel borrow request
// @route   PUT /api/borrow-requests/:id/cancel
// @access  Private
const cancelRequest = async (req, res) => {
  try {
    const borrowRequest = await BorrowRequest.findById(req.params.id);
    if (!borrowRequest) {
      return res.status(404).json({ message: 'Borrow request not found' });
    }

    // Check if user is the borrower
    if (borrowRequest.borrower.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this request' });
    }

    // Check if request can be cancelled
    if (!['pending', 'approved'].includes(borrowRequest.status)) {
      return res.status(400).json({ message: 'Request cannot be cancelled' });
    }

    // Update request
    borrowRequest.status = 'cancelled';

    await borrowRequest.save();

    // If request was approved, make item available again
    if (borrowRequest.status === 'approved') {
      const item = await Item.findById(borrowRequest.item);
      if (item) {
        item.availability = 'available';
        await item.save();
      }
    }

    res.json({
      message: 'Borrow request cancelled successfully',
      borrowRequest
    });

  } catch (error) {
    console.error('Cancel request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Rate a borrow transaction
// @route   POST /api/borrow-requests/:id/rate
// @access  Private
const rateTransaction = async (req, res) => {
  try {
    const { rating, comment, rateType } = req.body; // rateType: 'borrower' or 'owner'

    if (!rating || !rateType) {
      return res.status(400).json({ message: 'Rating and rate type are required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const borrowRequest = await BorrowRequest.findById(req.params.id);
    if (!borrowRequest) {
      return res.status(404).json({ message: 'Borrow request not found' });
    }

    // Check if user is involved in this request
    if (borrowRequest.borrower.toString() !== req.user._id.toString() &&
        borrowRequest.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to rate this transaction' });
    }

    // Check if request is completed
    if (borrowRequest.status !== 'returned') {
      return res.status(400).json({ message: 'Can only rate completed transactions' });
    }

    // Update rating based on rate type
    if (rateType === 'borrower' && borrowRequest.borrower.toString() === req.user._id.toString()) {
      borrowRequest.rating.borrowerRating = {
        rating,
        comment: comment || '',
        ratedAt: new Date()
      };
    } else if (rateType === 'owner' && borrowRequest.owner.toString() === req.user._id.toString()) {
      borrowRequest.rating.ownerRating = {
        rating,
        comment: comment || '',
        ratedAt: new Date()
      };
    } else {
      return res.status(400).json({ message: 'Invalid rate type or unauthorized' });
    }

    await borrowRequest.save();

    // Update item rating if owner is rating the borrower
    if (rateType === 'owner') {
      const item = await Item.findById(borrowRequest.item);
      if (item) {
        await item.updateRating(rating);
      }
    }

    res.json({
      message: 'Rating submitted successfully',
      borrowRequest
    });

  } catch (error) {
    console.error('Rate transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getBorrowRequests,
  getBorrowRequest,
  approveRequest,
  rejectRequest,
  markPickup,
  markReturn,
  cancelRequest,
  rateTransaction
}; 