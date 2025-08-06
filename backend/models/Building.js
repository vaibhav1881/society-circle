const mongoose = require('mongoose');

const buildingSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    street: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    state: {
      type: String,
      required: true,
      trim: true
    },
    zipCode: {
      type: String,
      required: true,
      trim: true
    },
    country: {
      type: String,
      default: 'India',
      trim: true
    }
  },
  totalApartments: {
    type: Number,
    required: true,
    min: 1
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  invitationCodes: [{
    code: {
      type: String,
      required: true,
      unique: true
    },
    isUsed: {
      type: Boolean,
      default: false
    },
    usedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    usedAt: Date,
    expiresAt: {
      type: Date,
      default: function() {
        return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
      }
    }
  }],
  settings: {
    allowItemSharing: {
      type: Boolean,
      default: true
    },
    allowSkillExchange: {
      type: Boolean,
      default: true
    },
    allowEvents: {
      type: Boolean,
      default: true
    },
    allowAlerts: {
      type: Boolean,
      default: true
    },
    requireApproval: {
      type: Boolean,
      default: false
    }
  },
  amenities: [{
    name: String,
    description: String,
    isAvailable: {
      type: Boolean,
      default: true
    }
  }],
  documents: [{
    title: String,
    description: String,
    fileUrl: String,
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  maintenanceIssues: [{
    title: String,
    description: String,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    },
    status: {
      type: String,
      enum: ['open', 'in-progress', 'resolved', 'closed'],
      default: 'open'
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reportedAt: {
      type: Date,
      default: Date.now
    },
    resolvedAt: Date
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
buildingSchema.index({ 'address.city': 1, 'address.state': 1 });
buildingSchema.index({ adminId: 1 });
buildingSchema.index({ 'invitationCodes.code': 1 });

// Method to generate invitation code
buildingSchema.methods.generateInvitationCode = function() {
  const code = Math.random().toString(36).substring(2, 8).toUpperCase();
  this.invitationCodes.push({
    code,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
  });
  return code;
};

// Method to validate invitation code
buildingSchema.methods.validateInvitationCode = function(code) {
  const invitationCode = this.invitationCodes.find(
    ic => ic.code === code && !ic.isUsed && ic.expiresAt > new Date()
  );
  return invitationCode;
};

// Method to use invitation code
buildingSchema.methods.useInvitationCode = function(code, userId) {
  const invitationCode = this.invitationCodes.find(ic => ic.code === code);
  if (invitationCode && !invitationCode.isUsed) {
    invitationCode.isUsed = true;
    invitationCode.usedBy = userId;
    invitationCode.usedAt = new Date();
    return true;
  }
  return false;
};

// Virtual for full address
buildingSchema.virtual('fullAddress').get(function() {
  return `${this.address.street}, ${this.address.city}, ${this.address.state} ${this.address.zipCode}, ${this.address.country}`;
});

// Ensure virtuals are serialized
buildingSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Building', buildingSchema); 