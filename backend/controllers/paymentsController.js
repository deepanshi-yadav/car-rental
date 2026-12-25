
const Booking = require('../models/booking');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { sendNotification } = require('../utils/notifications');

const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay API keys are missing in backend .env');
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
};

// Create Razorpay Test Mode Order
exports.createOrder = async (req, res) => {
  try {
    const { bookingId } = req.body;

    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      userId: req.user.id
    });

    if (!booking || booking.status !== 'pending') {
      return res.status(400).json({ message: 'Invalid booking for payment' });
    }

    const amount = Math.round(Number(booking.totalPrice) * 100);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: 'Invalid payment amount' });
    }

    const razorpay = getRazorpay();

    const order = await razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt: booking._id.toString().slice(-40)
    });

    booking.razorpayOrderId = order.id;
    await booking.save();

    res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('Create Razorpay order error:', error);
    res.status(500).json({
      message: error.message || 'Unable to create payment order'
    });
  }
};

// Verify Razorpay Payment
exports.verifyPayment = async (req, res) => {
  try {
    const {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      userId: req.user.id
    });

    if (
      !booking ||
      booking.status !== 'pending' ||
      booking.razorpayOrderId !== razorpay_order_id
    ) {
      return res.status(400).json({ message: 'Invalid booking or payment order' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature);
    const receivedBuffer = Buffer.from(razorpay_signature || '');

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({ message: 'Payment verification failed' });
    }

    booking.status = 'paid';
    booking.paymentId = razorpay_payment_id;
    await booking.save();

    try {
      sendNotification(
        'payment',
        `Payment successful for booking ${bookingId}. Amount: ₹${booking.totalPrice}`,
        req.user.email || 'user@example.com'
      );
    } catch (notificationError) {
      console.error('Payment notification error:', notificationError);
    }

    res.status(200).json({
      message: 'Payment successful!',
      booking
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({ message: 'Payment verification failed' });
  }
};
