const express = require('express');
const Payment = require('../models/Payment');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes protected
router.use(protect);

// Auto-generate PaymentNumber: PAY-YYYYMMDD-XXXX
const generatePaymentNumber = async () => {
  const today = new Date();
  const datePart = today.toISOString().slice(0, 10).replace(/-/g, '');
  const count = await Payment.countDocuments();
  const seq = String(count + 1).padStart(4, '0');
  return `PAY-${datePart}-${seq}`;
};

// GET /api/payments
router.get('/', async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate({
        path: 'ServiceRecord',
        populate: [
          { path: 'Car', select: 'PlateNumber Type Model' },
          { path: 'Service', select: 'ServiceName ServicePrice' },
        ],
      })
      .sort({ createdAt: -1 });
    return res.status(200).json(payments);
  } catch (error) {
    console.error('Get payments error:', error);
    return res.status(500).json({ message: 'Server error fetching payments' });
  }
});

// GET /api/payments/daily-report?date=YYYY-MM-DD
router.get('/daily-report', async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: 'Date query parameter is required' });
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const payments = await Payment.find({
      PaymentDate: { $gte: startOfDay, $lte: endOfDay },
    })
      .populate({
        path: 'ServiceRecord',
        populate: [
          { path: 'Car', select: 'PlateNumber Type Model' },
          { path: 'Service', select: 'ServiceName ServicePrice' },
        ],
      })
      .sort({ PaymentDate: 1 });

    const total = payments.reduce((sum, p) => sum + p.AmountPaid, 0);

    return res.status(200).json({ payments, total, date });
  } catch (error) {
    console.error('Daily report error:', error);
    return res.status(500).json({ message: 'Server error generating daily report' });
  }
});

// GET /api/payments/bill/:id  — by PaymentNumber
router.get('/bill/:id', async (req, res) => {
  try {
    const payment = await Payment.findOne({ PaymentNumber: req.params.id })
      .populate({
        path: 'ServiceRecord',
        populate: [
          { path: 'Car', select: 'PlateNumber Type Model ManufacturingYear' },
          { path: 'Service', select: 'ServiceName ServicePrice' },
        ],
      });

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    return res.status(200).json(payment);
  } catch (error) {
    console.error('Get bill error:', error);
    return res.status(500).json({ message: 'Server error fetching bill' });
  }
});

// POST /api/payments
router.post('/', async (req, res) => {
  try {
    const { AmountPaid, PaymentDate, ServiceRecord } = req.body;

    if (!AmountPaid || !PaymentDate || !ServiceRecord) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const ReceivedBy = req.session.user.Username;
    const PaymentNumber = await generatePaymentNumber();

    const payment = new Payment({
      PaymentNumber,
      AmountPaid,
      PaymentDate,
      ServiceRecord,
      ReceivedBy,
    });

    await payment.save();

    const populated = await Payment.findById(payment._id).populate({
      path: 'ServiceRecord',
      populate: [
        { path: 'Car', select: 'PlateNumber Type Model' },
        { path: 'Service', select: 'ServiceName ServicePrice' },
      ],
    });

    return res.status(201).json({ message: 'Payment recorded successfully', payment: populated });
  } catch (error) {
    console.error('Create payment error:', error);
    return res.status(500).json({ message: 'Server error recording payment' });
  }
});

module.exports = router;
