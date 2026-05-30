const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  Username: {
    type: String,
    unique: true,
    required: [true, 'Username is required'],
    trim: true,
  },
  Password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
  },
  Role: {
    type: String,
    default: 'mechanic',
    enum: ['admin', 'mechanic'],
  },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
