const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  PlateNumber: {
    type: String,
    unique: true,
    required: [true, 'Plate number is required'],
    trim: true,
    uppercase: true,
  },
  Type: {
    type: String,
    required: [true, 'Car type is required'],
    trim: true,
  },
  Model: {
    type: String,
    required: [true, 'Car model is required'],
    trim: true,
  },
  ManufacturingYear: {
    type: Number,
    required: [true, 'Manufacturing year is required'],
    min: [1900, 'Year must be 1900 or later'],
    max: [new Date().getFullYear() + 1, 'Year cannot be in the future'],
  },
  DriverPhone: {
    type: String,
    required: [true, 'Driver phone is required'],
    trim: true,
  },
  MechanicName: {
    type: String,
    required: [true, 'Mechanic name is required'],
    trim: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Car', carSchema);
