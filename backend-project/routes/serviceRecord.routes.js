const express = require('express');
const ServiceRecord = require('../models/ServiceRecord');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes protected
router.use(protect);

// Auto-generate RecordNumber: REC-YYYYMMDD-XXXX
const generateRecordNumber = async () => {
  const today = new Date();
  const datePart = today.toISOString().slice(0, 10).replace(/-/g, '');
  const count = await ServiceRecord.countDocuments();
  const seq = String(count + 1).padStart(4, '0');
  return `REC-${datePart}-${seq}`;
};

// GET /api/servicerecords
router.get('/', async (req, res) => {
  try {
    const records = await ServiceRecord.find()
      .populate('Car', 'PlateNumber Type Model')
      .populate('Service', 'ServiceName ServicePrice')
      .sort({ createdAt: -1 });
    return res.status(200).json(records);
  } catch (error) {
    console.error('Get service records error:', error);
    return res.status(500).json({ message: 'Server error fetching service records' });
  }
});

// GET /api/servicerecords/:id
router.get('/:id', async (req, res) => {
  try {
    const record = await ServiceRecord.findById(req.params.id)
      .populate('Car', 'PlateNumber Type Model')
      .populate('Service', 'ServiceName ServicePrice');

    if (!record) {
      return res.status(404).json({ message: 'Service record not found' });
    }

    return res.status(200).json(record);
  } catch (error) {
    console.error('Get service record error:', error);
    return res.status(500).json({ message: 'Server error fetching service record' });
  }
});

// POST /api/servicerecords
router.post('/', async (req, res) => {
  try {
    const { ServiceDate, Car, Service } = req.body;

    if (!ServiceDate || !Car || !Service) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const RecordNumber = await generateRecordNumber();

    const record = new ServiceRecord({ RecordNumber, ServiceDate, Car, Service });
    await record.save();

    const populated = await ServiceRecord.findById(record._id)
      .populate('Car', 'PlateNumber Type Model')
      .populate('Service', 'ServiceName ServicePrice');

    return res.status(201).json({ message: 'Service record created successfully', record: populated });
  } catch (error) {
    console.error('Create service record error:', error);
    return res.status(500).json({ message: 'Server error creating service record' });
  }
});

// PUT /api/servicerecords/:id
router.put('/:id', async (req, res) => {
  try {
    const { ServiceDate, Car, Service } = req.body;

    if (!ServiceDate || !Car || !Service) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const record = await ServiceRecord.findByIdAndUpdate(
      req.params.id,
      { ServiceDate, Car, Service },
      { new: true, runValidators: true }
    )
      .populate('Car', 'PlateNumber Type Model')
      .populate('Service', 'ServiceName ServicePrice');

    if (!record) {
      return res.status(404).json({ message: 'Service record not found' });
    }

    return res.status(200).json({ message: 'Service record updated successfully', record });
  } catch (error) {
    console.error('Update service record error:', error);
    return res.status(500).json({ message: 'Server error updating service record' });
  }
});

// DELETE /api/servicerecords/:id
router.delete('/:id', async (req, res) => {
  try {
    const record = await ServiceRecord.findByIdAndDelete(req.params.id);

    if (!record) {
      return res.status(404).json({ message: 'Service record not found' });
    }

    return res.status(200).json({ message: 'Service record deleted successfully' });
  } catch (error) {
    console.error('Delete service record error:', error);
    return res.status(500).json({ message: 'Server error deleting service record' });
  }
});

module.exports = router;
