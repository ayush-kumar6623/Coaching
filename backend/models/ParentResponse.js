const mongoose = require('mongoose');

const parentResponseSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Batch',
      required: true
    },
    date: {
      type: String,
      required: true
    },
    responseType: {
      type: String,
      enum: ['will_come', 'will_be_late', 'will_not_come'],
      required: true
    },
    expectedArrivalTime: {
      type: String,
      default: ''
    },
    parentNote: {
      type: String,
      default: ''
    },
    token: {
      type: String,
      required: true,
      unique: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('ParentResponse', parentResponseSchema);
