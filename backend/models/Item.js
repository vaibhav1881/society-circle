const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: [
      'tools', 'electronics', 'books', 'sports', 'kitchen', 
      'furniture', 'clothing', 'toys', 'garden', 'other'
    ]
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
  images: [{
    url: String,
    caption: String
  }],
  condition: {
    type: String,
    enum: ['new', 'like-new', 'good', 'fair', 'poor'],
    default: 'good'
  },
  availability: {
    type: String,
    enum: ['available', 'borrowed', 'unavailable'],
    default: 'available'
  },
  pickupInstructions: {
    type: String,
    trim: true
  },
  returnInstructions: {
    type: String,
    trim: true
  },
  maxBorrowDays: {
    type: Number,
    default: 7,
    min: 1,
    max: 30
  },
  requiresDeposit: {
    type: Boolean,
    default: false
  },
  depositAmount: {
    type: Number,
    default: 0
  },
  tags: [{
    type: String,
    trim: true
  }],
  location: {
    apartment: String,
    floor: String,
    specificLocation: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  totalBorrows: {
    type: Number,
    default: 0
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalRatings: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes
itemSchema.index({ buildingId: 1, category: 1 });
itemSchema.index({ buildingId: 1, availability: 1 });
itemSchema.index({ owner: 1 });
itemSchema.index({ title: 'text', description: 'text', tags: 'text' });

// Method to update rating
itemSchema.methods.updateRating = function(newRating) {
  this.totalRatings += 1;
  this.averageRating = ((this.averageRating * (this.totalRatings - 1)) + newRating) / this.totalRatings;
  return this.save();
};

// Method to increment borrow count
itemSchema.methods.incrementBorrows = function() {
  this.totalBorrows += 1;
  return this.save();
};

// Virtual for full location
itemSchema.virtual('fullLocation').get(function() {
  const parts = [];
  if (this.location.apartment) parts.push(`Apt ${this.location.apartment}`);
  if (this.location.floor) parts.push(`Floor ${this.location.floor}`);
  if (this.location.specificLocation) parts.push(this.location.specificLocation);
  return parts.join(', ') || 'Contact owner for pickup details';
});

// Ensure virtuals are serialized
itemSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Item', itemSchema); 