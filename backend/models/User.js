const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ['admin', 'teacher', 'student'],
      default: 'teacher'
    },
    phone: {
      type: String,
      default: ''
    },
    isLoggedIn: {
      type: Boolean,
      default: false
    },
    studentRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('User', userSchema);
