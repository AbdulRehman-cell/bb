const mongoose = require('mongoose');

const MatchSchema = new mongoose.Schema(
  {
    userA: {
      type: String,
      required: true,
      trim: true
    },
    userB: {
      type: String,
      required: true,
      trim: true
    },
    matchedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Match', MatchSchema);