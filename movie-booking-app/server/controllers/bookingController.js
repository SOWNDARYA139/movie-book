const Booking = require('../models/Booking');
const SeatBooking = require('../models/SeatBooking');
const Show = require('../models/Show');
const mongoose = require('mongoose');
const { store } = require('../config/inMemoryStore');
const { saveBookings, saveSeatBookings } = require('../config/persistStore');

// Reserve seats temporarily
const reserveSeats = async (req, res) => {
  try {
    const { showId, seats } = req.body;
    const userId = req.user.id;

    if (mongoose.connection.readyState === 1) {
      const show = await Show.findById(showId);
      if (!show) return res.status(404).json({ message: 'Show not found' });

      const existingBookings = await SeatBooking.find({
        show: showId,
        seatNumber: { $in: seats },
        status: { $in: ['booked', 'reserved'] },
      });

      const now = new Date();
      const activeBookings = existingBookings.filter(
        b => b.status === 'booked' || (b.status === 'reserved' && b.reservedUntil > now && b.user?.toString() !== userId)
      );

      if (activeBookings.length > 0) {
        const unavailable = activeBookings.map(b => b.seatNumber);
        return res.status(409).json({
          message: 'Some seats are no longer available',
          unavailableSeats: unavailable,
        });
      }

      const reservedUntil = new Date(Date.now() + 10 * 60 * 1000);
      for (const seatNumber of seats) {
        await SeatBooking.findOneAndUpdate(
          { show: showId, seatNumber },
          { show: showId, seatNumber, status: 'reserved', user: userId, reservedUntil },
          { upsert: true, new: true }
        );
      }

      const totalAmount = show.ticketPrice * seats.length;
      const convenienceFee = Math.round(totalAmount * 0.05);

      return res.json({
        message: 'Seats reserved successfully',
        reservedSeats: seats,
        ticketPrice: show.ticketPrice,
        totalAmount,
        convenienceFee,
        grandTotal: totalAmount + convenienceFee,
        reservedUntil,
      });
    }

    // In-Memory Mode
    const show = store.shows.find(s => s._id.toString() === showId.toString());
    if (!show) return res.status(404).json({ message: 'Show not found' });

    const now = new Date();
    const activeConflicts = store.seatBookings.filter(b =>
      b.show.toString() === showId.toString() &&
      seats.includes(b.seatNumber) &&
      (b.status === 'booked' || (b.status === 'reserved' && b.reservedUntil > now && b.user?.toString() !== userId))
    );

    if (activeConflicts.length > 0) {
      return res.status(409).json({
        message: 'Some seats are no longer available',
        unavailableSeats: activeConflicts.map(b => b.seatNumber)
      });
    }

    const reservedUntil = new Date(Date.now() + 10 * 60 * 1000);

    seats.forEach(seatNumber => {
      const idx = store.seatBookings.findIndex(b => b.show.toString() === showId.toString() && b.seatNumber === seatNumber);
      const record = {
        _id: `64f0000000000000000000${store.seatBookings.length + 10}`,
        show: showId,
        seatNumber,
        status: 'reserved',
        user: userId,
        reservedUntil
      };
      if (idx >= 0) store.seatBookings[idx] = record;
      else store.seatBookings.push(record);
    });

    const totalAmount = show.ticketPrice * seats.length;
    const convenienceFee = Math.round(totalAmount * 0.05);

    res.json({
      message: 'Seats reserved successfully',
      reservedSeats: seats,
      ticketPrice: show.ticketPrice,
      totalAmount,
      convenienceFee,
      grandTotal: totalAmount + convenienceFee,
      reservedUntil,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error reserving seats' });
  }
};

// Get user bookings
const getMyBookings = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const bookings = await Booking.find({ user: req.user.id })
        .populate('movie', 'title poster genre duration')
        .populate({ path: 'show', populate: { path: 'screen', populate: { path: 'theatre', select: 'name location' } } })
        .sort({ createdAt: -1 });
      return res.json(bookings);
    }

    // In-Memory Mode
    const userBookings = store.bookings
      .filter(b => b.user.toString() === req.user.id.toString())
      .map(b => {
        const movie = store.movies.find(m => m._id.toString() === b.movie.toString());
        const show = store.shows.find(s => s._id.toString() === b.show.toString());
        const screen = show ? store.screens.find(sc => sc._id.toString() === show.screen.toString()) : null;
        const theatre = screen ? store.theatres.find(th => th._id.toString() === screen.theatre.toString()) : null;

        return {
          ...b,
          movie: movie ? { _id: movie._id, title: movie.title, poster: movie.poster, genre: movie.genre, duration: movie.duration } : null,
          show: show ? {
            ...show,
            screen: screen ? { ...screen, theatre: theatre ? { name: theatre.name, location: theatre.location } : null } : null
          } : null
        };
      });

    res.json(userBookings.reverse());
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching bookings' });
  }
};

// Get booking by ID
const getBookingById = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const booking = await Booking.findById(req.params.id)
        .populate('movie', 'title poster genre duration')
        .populate({ path: 'show', populate: { path: 'screen', populate: { path: 'theatre', select: 'name location' } } });
      if (!booking) return res.status(404).json({ message: 'Booking not found' });
      return res.json(booking);
    }

    const b = store.bookings.find(item => item._id.toString() === req.params.id.toString());
    if (!b) return res.status(404).json({ message: 'Booking not found' });

    const movie = store.movies.find(m => m._id.toString() === b.movie.toString());
    const show = store.shows.find(s => s._id.toString() === b.show.toString());
    const screen = show ? store.screens.find(sc => sc._id.toString() === show.screen.toString()) : null;
    const theatre = screen ? store.theatres.find(th => th._id.toString() === screen.theatre.toString()) : null;

    res.json({
      ...b,
      movie: movie ? { _id: movie._id, title: movie.title, poster: movie.poster, genre: movie.genre, duration: movie.duration } : null,
      show: show ? {
        ...show,
        screen: screen ? { ...screen, theatre: theatre ? { name: theatre.name, location: theatre.location } : null } : null
      } : null
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching booking' });
  }
};

// Admin: Get all platform bookings
const getAllBookingsAdmin = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const bookings = await Booking.find({})
        .populate('user', 'name email phone')
        .populate('movie', 'title poster')
        .populate({ path: 'show', populate: { path: 'screen', populate: { path: 'theatre', select: 'name' } } })
        .sort({ createdAt: -1 });
      return res.json(bookings);
    }

    const all = store.bookings.map(b => {
      const user = store.users.find(u => u._id.toString() === b.user.toString());
      const movie = store.movies.find(m => m._id.toString() === b.movie.toString());
      const show = store.shows.find(s => s._id.toString() === b.show.toString());
      const screen = show ? store.screens.find(sc => sc._id.toString() === show.screen.toString()) : null;
      const theatre = screen ? store.theatres.find(th => th._id.toString() === screen.theatre.toString()) : null;

      return {
        ...b,
        user: user ? { name: user.name, email: user.email, phone: user.phone } : null,
        movie: movie ? { title: movie.title, poster: movie.poster } : null,
        show: show ? {
          ...show,
          screen: screen ? { ...screen, theatre: theatre ? { name: theatre.name } : null } : null
        } : null
      };
    });

    res.json(all.reverse());
  } catch (error) {
    res.status(500).json({ message: 'Error fetching admin bookings' });
  }
};

module.exports = { reserveSeats, getMyBookings, getBookingById, getAllBookingsAdmin };
