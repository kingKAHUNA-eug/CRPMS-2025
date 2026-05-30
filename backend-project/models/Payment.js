const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  PaymentNumber: {
    type: String,
    unique: true,
    required: [true, 'Payment number is required'],
    trim: true,
  },
  AmountPaid: {
    type: Number,
    required: [true, 'Amount paid is required'],
    min: [0, 'Amount cannot be negative'],
  },
  PaymentDate: {
    type: Date,
    required: [true, 'Payment date is required'],
  },
  ServiceRecord: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ServiceRecord',
    required: [true, 'Service record reference is required'],
  },
  ReceivedBy: {
    type: String,
    required: [true, 'Received by is required'],
    trim: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
