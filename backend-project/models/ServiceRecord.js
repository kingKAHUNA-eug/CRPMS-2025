const mongoose = require('mongoose');

const serviceRecordSchema = new mongoose.Schema({
  RecordNumber: {
    type: String,
    unique: true,
    required: [true, 'Record number is required'],
    trim: true,
  },
  ServiceDate: {
    type: Date,
    required: [true, 'Service date is required'],
  },
  Car: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: [true, 'Car reference is required'],
  },
  Service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: [true, 'Service reference is required'],
  },
}, { timestamps: true });

module.exports = mongoose.model('ServiceRecord', serviceRecordSchema);
