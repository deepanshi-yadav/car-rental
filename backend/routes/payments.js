
const express = require('express');
const router = express.Router();
const paymentsController = require('../controllers/paymentsController');
const { verifyToken } = require('../middleware/auth');

router.post('/create-order', verifyToken, paymentsController.createOrder);

router.post('/verify', verifyToken, paymentsController.verifyPayment);

module.exports = router;
