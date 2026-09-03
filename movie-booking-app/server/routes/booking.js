const express = require('express');
const router = express.Router();
const { reserveSeats, getMyBookings, getBookingById, getAllBookingsAdmin } = require('../controllers/bookingController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/reserve', protect, reserveSeats);
router.get('/my-bookings', protect, getMyBookings);
router.get('/admin/all', protect, admin, getAllBookingsAdmin);
router.get('/:id', protect, getBookingById);

module.exports = router;
