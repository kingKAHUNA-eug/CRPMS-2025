const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  ServiceCode: {
    type: String,
    unique: true,
    required: [true, 'Service code is required'],
    trim: true,
  },
  ServiceName: {
    type: String,
    required: [true, 'Service name is required'],
    trim: true,
  },
  ServicePrice: {
    type: Number,
    required: [true, 'Service price is required'],
    min: [0, 'Price cannot be negative'],
  },
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
