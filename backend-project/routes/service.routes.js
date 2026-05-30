const express = require('express');
const Service = require('../models/Service');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes protected
router.use(protect);

// GET /api/services
router.get('/', async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    return res.status(200).json(services);
  } catch (error) {
    console.error('Get services error:', error);
    return res.status(500).json({ message: 'Server error fetching services' });
  }
});

// POST /api/services
router.post('/', async (req, res) => {
  try {
    const { ServiceCode, ServiceName, ServicePrice } = req.body;

    if (!ServiceCode || !ServiceName || ServicePrice === undefined) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existing = await Service.findOne({ ServiceCode });
    if (existing) {
      return res.status(409).json({ message: 'Service code already exists' });
    }

    const service = new Service({ ServiceCode, ServiceName, ServicePrice });
    await service.save();

    return res.status(201).json({ message: 'Service created successfully', service });
  } catch (error) {
    console.error('Create service error:', error);
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Service code already exists' });
    }
    return res.status(500).json({ message: 'Server error creating service' });
  }
});

module.exports = router;
