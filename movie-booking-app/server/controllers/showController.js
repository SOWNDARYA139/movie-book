const Show = require('../models/Show');
const Screen = require('../models/Screen');
const Theatre = require('../models/Theatre');
const SeatBooking = require('../models/SeatBooking');
const mongoose = require('mongoose');
const { store } = require('../config/inMemoryStore');

// Get shows for a movie grouped by theatre
const getShowsForMovie = async (req, res) => {
  try {
    const { movieId } = req.params;
    const { date } = req.query;

    if (mongoose.connection.readyState === 1) {
      let dateFilter = {};
      if (date) {
        const start = new Date(date);
        start.setHours(0, 0, 0, 0);
        const end = new Date(date);
        end.setHours(23, 59, 59, 999);
        dateFilter = { showDate: { $gte: start, $lte: end } };
      }

      const shows = await Show.find({ movie: movieId, ...dateFilter })
        .populate({ path: 'screen', populate: { path: 'theatre' } })
        .sort({ startTime: 1 });

      const theatreMap = {};
      shows.forEach(show => {
        if (!show.screen || !show.screen.theatre) return;
        const theatre = show.screen.theatre;
        const theatreId = theatre._id.toString();
        if (!theatreMap[theatreId]) {
          theatreMap[theatreId] = {
            theatre: { _id: theatre._id, name: theatre.name, location: theatre.location },
            shows: []
          };
        }
        theatreMap[theatreId].shows.push({
          _id: show._id,
          screen: { _id: show.screen._id, name: show.screen.name },
          startTime: show.startTime,
          endTime: show.endTime,
          ticketPrice: show.ticketPrice,
          showDate: show.showDate,
        });
      });
      return res.json(Object.values(theatreMap));
    }

    // In-Memory Mode
    const reqDateStr = date ? new Date(date).toISOString().split('T')[0] : null;

    const matchingShows = store.shows.filter(s => {
      const matchMovie = s.movie.toString() === movieId.toString();
      if (!matchMovie) return false;
      if (!reqDateStr) return true;
      const showDateStr = new Date(s.showDate).toISOString().split('T')[0];
      return showDateStr === reqDateStr;
    });

    const theatreMap = {};
    matchingShows.forEach(s => {
      const screen = store.screens.find(sc => sc._id.toString() === s.screen.toString());
      if (!screen) return;
      const theatre = store.theatres.find(th => th._id.toString() === screen.theatre.toString());
      if (!theatre) return;

      const theatreId = theatre._id.toString();
      if (!theatreMap[theatreId]) {
        theatreMap[theatreId] = {
          theatre: { _id: theatre._id, name: theatre.name, location: theatre.location },
          shows: []
        };
      }
      theatreMap[theatreId].shows.push({
        _id: s._id,
        screen: { _id: screen._id, name: screen.name },
        startTime: s.startTime,
        endTime: s.endTime,
        ticketPrice: s.ticketPrice,
        showDate: s.showDate,
      });
    });

    res.json(Object.values(theatreMap));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching shows' });
  }
};

// Get seats for a specific show
const getSeatsForShow = async (req, res) => {
  try {
    const { showId } = req.params;

    if (mongoose.connection.readyState === 1) {
      const show = await Show.findById(showId)
        .populate({ path: 'screen', populate: { path: 'theatre' } })
        .populate('movie');

      if (!show) return res.status(404).json({ message: 'Show not found' });

      const screen = show.screen;
      const { rows, cols } = screen.seatLayout || { rows: 6, cols: 8 };

      const bookedSeats = await SeatBooking.find({
        show: showId,
        status: { $in: ['booked', 'reserved'] }
      });

      const now = new Date();
      for (const seat of bookedSeats) {
        if (seat.status === 'reserved' && seat.reservedUntil && seat.reservedUntil < now) {
          seat.status = 'available';
          seat.user = null;
          seat.booking = null;
          seat.reservedUntil = null;
          await seat.save();
        }
      }

      const currentBookedSeats = await SeatBooking.find({
        show: showId,
        status: { $in: ['booked', 'reserved'] }
      });
      const bookedSeatNumbers = currentBookedSeats.map(s => s.seatNumber);

      const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const seatLayout = [];
      for (let r = 0; r < rows; r++) {
        const row = [];
        for (let c = 1; c <= cols; c++) {
          const seatNumber = `${rowLabels[r]}${c}`;
          row.push({
            seatNumber,
            status: bookedSeatNumbers.includes(seatNumber) ? 'booked' : 'available'
          });
        }
        seatLayout.push({ rowLabel: rowLabels[r], seats: row });
      }

      return res.json({
        show: { _id: show._id, startTime: show.startTime, endTime: show.endTime, showDate: show.showDate, ticketPrice: show.ticketPrice },
        movie: { _id: show.movie._id, title: show.movie.title, poster: show.movie.poster, genre: show.movie.genre, duration: show.movie.duration },
        screen: { _id: screen._id, name: screen.name },
        theatre: { _id: screen.theatre._id, name: screen.theatre.name, location: screen.theatre.location },
        seatLayout,
        ticketPrice: show.ticketPrice,
      });
    }

    // In-Memory Mode
    const show = store.shows.find(s => s._id.toString() === showId.toString());
    if (!show) return res.status(404).json({ message: 'Show not found' });

    const movie = store.movies.find(m => m._id.toString() === show.movie.toString()) || { title: 'Movie', poster: '', genre: [], duration: 120 };
    const screen = store.screens.find(sc => sc._id.toString() === show.screen.toString()) || { name: 'Screen 1', seatLayout: { rows: 6, cols: 8 } };
    const theatre = store.theatres.find(th => th._id.toString() === screen.theatre.toString()) || { name: 'Cinema Hall', location: 'City' };

    const { rows, cols } = screen.seatLayout || { rows: 6, cols: 8 };

    // Clean expired reservations in memory
    const now = new Date();
    store.seatBookings = store.seatBookings.filter(b => {
      if (b.show.toString() === showId.toString() && b.status === 'reserved' && b.reservedUntil < now) {
        return false;
      }
      return true;
    });

    const bookedSeatNumbers = store.seatBookings
      .filter(b => b.show.toString() === showId.toString() && ['booked', 'reserved'].includes(b.status))
      .map(b => b.seatNumber);

    const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const seatLayout = [];
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 1; c <= cols; c++) {
        const seatNumber = `${rowLabels[r]}${c}`;
        row.push({
          seatNumber,
          status: bookedSeatNumbers.includes(seatNumber) ? 'booked' : 'available'
        });
      }
      seatLayout.push({ rowLabel: rowLabels[r], seats: row });
    }

    res.json({
      show: { _id: show._id, startTime: show.startTime, endTime: show.endTime, showDate: show.showDate, ticketPrice: show.ticketPrice },
      movie: { _id: movie._id, title: movie.title, poster: movie.poster, genre: movie.genre, duration: movie.duration },
      screen: { _id: screen._id, name: screen.name },
      theatre: { _id: theatre._id, name: theatre.name, location: theatre.location },
      seatLayout,
      ticketPrice: show.ticketPrice,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching seat layout' });
  }
};

// Admin: Get all shows
const getAllShows = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const shows = await Show.find({})
        .populate('movie', 'title poster')
        .populate({ path: 'screen', populate: { path: 'theatre', select: 'name' } })
        .sort({ showDate: -1, startTime: 1 });
      return res.json(shows);
    }

    const populatedShows = store.shows.map(s => {
      const movie = store.movies.find(m => m._id.toString() === s.movie.toString());
      const screen = store.screens.find(sc => sc._id.toString() === s.screen.toString());
      const theatre = screen ? store.theatres.find(th => th._id.toString() === screen.theatre.toString()) : null;
      return {
        ...s,
        movie: movie ? { title: movie.title, poster: movie.poster } : null,
        screen: screen ? { ...screen, theatre: theatre ? { name: theatre.name } : null } : null,
      };
    });
    res.json(populatedShows);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching shows' });
  }
};

// Admin: Create show
const createShow = async (req, res) => {
  try {
    const { movieId, screenId, showDate, startTime, endTime, ticketPrice } = req.body;

    if (mongoose.connection.readyState === 1) {
      const show = await Show.create({
        movie: movieId,
        screen: screenId,
        showDate: new Date(showDate),
        startTime,
        endTime,
        ticketPrice: Number(ticketPrice),
      });
      return res.status(201).json(show);
    }

    const show = {
      _id: `64d0000000000000000000${store.shows.length + 10}`,
      movie: movieId,
      screen: screenId,
      showDate: new Date(showDate),
      startTime,
      endTime,
      ticketPrice: Number(ticketPrice),
    };
    store.shows.push(show);
    res.status(201).json(show);
  } catch (error) {
    res.status(400).json({ message: 'Error creating show', error: error.message });
  }
};

// Get all theatres
const getAllTheatres = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const theatres = await Theatre.find({}).populate('screens');
      return res.json(theatres);
    }
    res.json(store.theatres);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching theatres' });
  }
};

module.exports = { getShowsForMovie, getSeatsForShow, getAllShows, createShow, getAllTheatres };
