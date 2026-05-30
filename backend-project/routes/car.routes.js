const express = require('express');
const Car = require('../models/Car');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes protected
router.use(protect);

// GET /api/cars
router.get('/', async (req, res) => {
  try {
    const cars = await Car.find().sort({ createdAt: -1 });
    return res.status(200).json(cars);
  } catch (error) {
    console.error('Get cars error:', error);
    return res.status(500).json({ message: 'Server error fetching cars' });
  }
});

// POST /api/cars
router.post('/', async (req, res) => {
  try {
    const { PlateNumber, Type, Model, ManufacturingYear, DriverPhone, MechanicName } = req.body;

    if (!PlateNumber || !Type || !Model || !ManufacturingYear || !DriverPhone || !MechanicName) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existing = await Car.findOne({ PlateNumber: PlateNumber.toUpperCase() });
    if (existing) {
      return res.status(409).json({ message: 'Plate number already registered' });
    }

    const car = new Car({ PlateNumber, Type, Model, ManufacturingYear, DriverPhone, MechanicName });
    await car.save();

    return res.status(201).json({ message: 'Car registered successfully', car });
  } catch (error) {
    console.error('Create car error:', error);
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Plate number already registered' });
    }
    return res.status(500).json({ message: 'Server error registering car' });
  }
});

module.exports = router;
