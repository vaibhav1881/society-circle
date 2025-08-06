const mongoose = require('mongoose');

const borrowRequestSchema = new mongoose.Schema({
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    required: true
  },
  borrower: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  buildingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Building',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'active', 'returned', 'overdue', 'cancelled'],
    default: 'pending'
  },
  requestDate: {
    type: Date,
    default: Date.now
  },
  approvedDate: Date,
  pickupDate: Date,
  expectedReturnDate: Date,
  actualReturnDate: Date,
  borrowDuration: {
    type: Number,
    required: true,
    min: 1,
    max: 30
  },
  message: {
    type: String,
    trim: true,
    maxlength: 500
  },
  ownerResponse: {
    type: String,
    trim: true,
    maxlength: 500
  },
  depositPaid: {
    type: Boolean,
    default: false
  },
  depositAmount: {
    type: Number,
    default: 0
  },
  depositReturned: {
    type: Boolean,
    default: false
  },
  itemCondition: {
    before: {
      type: String,
      enum: ['new', 'like-new', 'good', 'fair', 'poor'],
      default: 'good'
    },
    after: {
      type: String,
      enum: ['new', 'like-new', 'good', 'fair', 'poor']
    }
  },
  rating: {
    borrowerRating: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      comment: {
        type: String,
        trim: true,
        maxlength: 500
      },
      ratedAt: Date
    },
    ownerRating: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      comment: {
        type: String,
        trim: true,
        maxlength: 500
      },
      ratedAt: Date
    }
  },
  reminders: [{
    type: {
      type: String,
      enum: ['pickup', 'return', 'overdue']
    },
    sentAt: {
      type: Date,
      default: Date.now
    },
    sentTo: {
      type: String,
      enum: ['borrower', 'owner', 'both']
    }
  }]
}, {
  timestamps: true
});

// Indexes
borrowRequestSchema.index({ item: 1, status: 1 });
borrowRequestSchema.index({ borrower: 1, status: 1 });
borrowRequestSchema.index({ owner: 1, status: 1 });
borrowRequestSchema.index({ buildingId: 1, status: 1 });
borrowRequestSchema.index({ expectedReturnDate: 1, status: 1 });

// Method to check if request is overdue
borrowRequestSchema.methods.isOverdue = function() {
  if (this.status === 'active' && this.expectedReturnDate) {
    return new Date() > this.expectedReturnDate;
  }
  return false;
};

// Method to calculate overdue days
borrowRequestSchema.methods.getOverdueDays = function() {
  if (this.isOverdue()) {
    const now = new Date();
    const returnDate = new Date(this.expectedReturnDate);
    const diffTime = Math.abs(now - returnDate);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  return 0;
};

// Method to add reminder
borrowRequestSchema.methods.addReminder = function(type, sentTo) {
  this.reminders.push({
    type,
    sentTo,
    sentAt: new Date()
  });
  return this.save();
};

// Method to mark as overdue
borrowRequestSchema.methods.markAsOverdue = function() {
  if (this.status === 'active' && this.isOverdue()) {
    this.status = 'overdue';
    return this.save();
  }
  return Promise.resolve(this);
};

// Virtual for request duration
borrowRequestSchema.virtual('requestDuration').get(function() {
  if (this.approvedDate && this.requestDate) {
    const diffTime = Math.abs(this.approvedDate - this.requestDate);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  return null;
});

// Virtual for actual borrow duration
borrowRequestSchema.virtual('actualBorrowDuration').get(function() {
  if (this.pickupDate && this.actualReturnDate) {
    const diffTime = Math.abs(this.actualReturnDate - this.pickupDate);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  return null;
});

// Ensure virtuals are serialized
borrowRequestSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('BorrowRequest', borrowRequestSchema); 