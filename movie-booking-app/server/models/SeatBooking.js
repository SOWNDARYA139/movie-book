const mongoose = require('mongoose');

const seatBookingSchema = new mongoose.Schema({
  show: { type: mongoose.Schema.Types.ObjectId, ref: 'Show', required: true },
  seatNumber: { type: String, required: true },
  status: { type: String, enum: ['available', 'reserved', 'booked'], default: 'available' },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' }, // If booked or reserved
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reservedUntil: { type: Date } // Expiration for temporary reservations
}, { timestamps: true });

// Ensure a seat is unique per show
seatBookingSchema.index({ show: 1, seatNumber: 1 }, { unique: true });

module.exports = mongoose.model('SeatBooking', seatBookingSchema);
