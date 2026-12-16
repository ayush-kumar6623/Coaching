const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    parentMobile: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    channel: {
      type: String,
      enum: ['WhatsApp', 'SMS'],
      default: 'WhatsApp'
    },
    status: {
      type: String,
      enum: ['Sent', 'Failed', 'Test Mode'],
      default: 'Test Mode'
    },
    token: {
      type: String,
      required: true
    },
    date: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Notification', notificationSchema);
