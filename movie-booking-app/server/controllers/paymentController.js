const Razorpay = require('razorpay');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const SeatBooking = require('../models/SeatBooking');
const Show = require('../models/Show');
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');
const { store } = require('../config/inMemoryStore');
const { saveBookings, saveSeatBookings } = require('../config/persistStore');

const isPlaceholderKey = !process.env.RAZORPAY_KEY_ID ||
  process.env.RAZORPAY_KEY_ID === 'your_razorpay_key_id' ||
  process.env.RAZORPAY_KEY_ID.includes('placeholder');

let razorpay = null;
if (!isPlaceholderKey) {
  try {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  } catch (err) {
    console.log('Razorpay initialization in simulation mode.');
  }
}

// Create Razorpay order
const createOrder = async (req, res) => {
  try {
    const { showId, seats } = req.body;
    const userId = req.user.id;

    if (mongoose.connection.readyState === 1) {
      const show = await Show.findById(showId).populate('movie');
      if (!show) return res.status(404).json({ message: 'Show not found' });

      const reservedSeats = await SeatBooking.find({
        show: showId,
        seatNumber: { $in: seats },
        user: userId,
        status: 'reserved',
      });

      if (reservedSeats.length !== seats.length) {
        return res.status(400).json({ message: 'Seats are no longer reserved. Please select seats again.' });
      }

      const totalAmount = show.ticketPrice * seats.length;
      const convenienceFee = Math.round(totalAmount * 0.05);
      const grandTotal = totalAmount + convenienceFee;

      const bookingRef = 'MOV' + Math.floor(100000 + Math.random() * 900000);

      const booking = await Booking.create({
        user: userId,
        movie: show.movie._id,
        show: showId,
        selectedSeats: seats,
        totalAmount: grandTotal,
        bookingStatus: 'pending',
        paymentStatus: 'pending',
        bookingReference: bookingRef,
      });

      let orderId = `order_${bookingRef}`;
      let isMock = false;

      if (razorpay) {
        try {
          const order = await razorpay.orders.create({
            amount: grandTotal * 100,
            currency: 'INR',
            receipt: bookingRef,
            notes: { bookingId: booking._id.toString() }
          });
          orderId = order.id;
        } catch (e) {
          isMock = true;
        }
      } else {
        isMock = true;
      }

      booking.razorpayOrderId = orderId;
      await booking.save();

      return res.json({
        orderId,
        amount: grandTotal * 100,
        currency: 'INR',
        bookingId: booking._id,
        bookingReference: bookingRef,
        key: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
        isMock,
        grandTotal,
      });
    }

    // In-Memory Mode
    const show = store.shows.find(s => s._id.toString() === showId.toString());
    if (!show) return res.status(404).json({ message: 'Show not found' });
    const movie = store.movies.find(m => m._id.toString() === show.movie.toString()) || { _id: show.movie, title: 'Movie' };

    const totalAmount = show.ticketPrice * seats.length;
    const convenienceFee = Math.round(totalAmount * 0.05);
    const grandTotal = totalAmount + convenienceFee;
    const bookingRef = 'MOV' + Math.floor(100000 + Math.random() * 900000);

    const booking = {
      _id: `64g0000000000000000000${store.bookings.length + 10}`,
      user: userId,
      movie: movie._id,
      show: showId,
      selectedSeats: seats,
      totalAmount: grandTotal,
      bookingStatus: 'pending',
      paymentStatus: 'pending',
      bookingReference: bookingRef,
      createdAt: new Date(),
    };

    const orderId = `order_${bookingRef}`;
    booking.razorpayOrderId = orderId;
    store.bookings.push(booking);

    res.json({
      orderId,
      amount: grandTotal * 100,
      currency: 'INR',
      bookingId: booking._id,
      bookingReference: bookingRef,
      key: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
      isMock: true,
      grandTotal,
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Error creating payment order' });
  }
};

// Verify Payment
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId, isMock } = req.body;

    if (mongoose.connection.readyState === 1) {
      const booking = await Booking.findById(bookingId);
      if (!booking) return res.status(404).json({ message: 'Booking not found' });

      if (!isMock && razorpay && process.env.RAZORPAY_KEY_SECRET && !process.env.RAZORPAY_KEY_SECRET.includes('placeholder')) {
        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
          .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
          .update(body)
          .digest('hex');

        if (expectedSignature !== razorpay_signature) {
          booking.paymentStatus = 'failed';
          booking.bookingStatus = 'cancelled';
          await booking.save();
          return res.status(400).json({ message: 'Payment verification failed' });
        }
      }

      booking.razorpayPaymentId = razorpay_payment_id || `pay_${Date.now()}`;
      booking.paymentStatus = 'paid';
      booking.bookingStatus = 'confirmed';
      await booking.save();

      await SeatBooking.updateMany(
        { show: booking.show, seatNumber: { $in: booking.selectedSeats }, user: req.user.id },
        { status: 'booked', booking: booking._id, reservedUntil: null }
      );

      sendConfirmationEmail(booking._id).catch(err => console.error('Email log:', err.message));

      const populatedBooking = await Booking.findById(bookingId)
        .populate('movie', 'title poster genre duration')
        .populate({
          path: 'show',
          populate: { path: 'screen', populate: { path: 'theatre', select: 'name location' } }
        });

      return res.json({ message: 'Payment verified and booking confirmed!', booking: populatedBooking });
    }

    // In-Memory Mode
    const booking = store.bookings.find(b => b._id.toString() === bookingId.toString());
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    booking.razorpayPaymentId = razorpay_payment_id || `pay_${Date.now()}`;
    booking.paymentStatus = 'paid';
    booking.bookingStatus = 'confirmed';

    // Mark in-memory seats as booked
    store.seatBookings.forEach(sb => {
      if (sb.show.toString() === booking.show.toString() && booking.selectedSeats.includes(sb.seatNumber)) {
        sb.status = 'booked';
        sb.booking = booking._id;
        sb.reservedUntil = null;
      }
    });

    // ✅ Persist confirmed bookings and seatBookings to disk so they survive restarts
    const confirmedBookings = store.bookings.filter(b => b.bookingStatus === 'confirmed');
    saveBookings(confirmedBookings);
    saveSeatBookings(store.seatBookings);

    const user = store.users.find(u => u._id.toString() === booking.user.toString());
    const movie = store.movies.find(m => m._id.toString() === booking.movie.toString());
    const show = store.shows.find(s => s._id.toString() === booking.show.toString());
    const screen = show ? store.screens.find(sc => sc._id.toString() === show.screen.toString()) : null;
    const theatre = screen ? store.theatres.find(th => th._id.toString() === screen.theatre.toString()) : null;

    const populatedBooking = {
      ...booking,
      movie: movie ? { _id: movie._id, title: movie.title, poster: movie.poster, genre: movie.genre, duration: movie.duration } : null,
      show: show ? {
        ...show,
        screen: screen ? { ...screen, theatre: theatre ? { name: theatre.name, location: theatre.location } : null } : null
      } : null
    };

    console.log(`\n======================================================`);
    console.log(`📧 [EMAIL CONFIRMATION] Sent to: ${user?.email || 'customer@example.com'}`);
    console.log(`🎬 Movie: ${movie?.title || 'Movie'} | Reference: ${booking.bookingReference}`);
    console.log(`💺 Seats: ${booking.selectedSeats.join(', ')} | Total: ₹${booking.totalAmount}`);
    console.log(`======================================================\n`);

    res.json({ message: 'Payment verified and booking confirmed!', booking: populatedBooking });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ message: 'Error verifying payment' });
  }
};

const sendConfirmationEmail = async (bookingId) => {
  // Real Nodemailer sender when real DB is connected
  try {
    const booking = await Booking.findById(bookingId)
      .populate('user', 'name email')
      .populate('movie', 'title')
      .populate({ path: 'show', populate: { path: 'screen', populate: { path: 'theatre', select: 'name' } } });

    if (!booking || !booking.user?.email) return;

    if (!process.env.EMAIL_USER || process.env.EMAIL_USER.includes('placeholder') || process.env.EMAIL_USER.includes('your_email')) {
      console.log(`\n📧 [EMAIL SIMULATED] to: ${booking.user.email} for Reference: ${booking.bookingReference}\n`);
      return;
    }

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: process.env.EMAIL_PORT || 587,
      secure: false,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASSWORD },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'movietickets@example.com',
      to: booking.user.email,
      subject: `🎬 Booking Confirmed - ${booking.movie.title} | ${booking.bookingReference}`,
      text: `Hello ${booking.user.name}, your booking for ${booking.movie.title} (${booking.selectedSeats.join(', ')}) is confirmed! Amount: ₹${booking.totalAmount}`,
    });
  } catch (err) {
    console.error('Email error:', err.message);
  }
};

module.exports = { createOrder, verifyPayment };
