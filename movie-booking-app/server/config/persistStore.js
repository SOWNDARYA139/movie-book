/**
 * persistStore.js
 * ---------------
 * Provides simple JSON-file persistence for the in-memory store.
 * Bookings and seatBookings are saved to data/bookings.json and
 * data/seatBookings.json so they survive server restarts.
 *
 * Only bookings and seatBookings are persisted; static seed data
 * (movies, theatres, screens, shows, users) is always re-generated
 * from inMemoryStore.js on startup.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const SEAT_BOOKINGS_FILE = path.join(DATA_DIR, 'seatBookings.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

/** Load bookings from disk (returns [] if file missing or corrupted) */
const loadBookings = () => {
  try {
    if (fs.existsSync(BOOKINGS_FILE)) {
      const raw = fs.readFileSync(BOOKINGS_FILE, 'utf-8');
      return JSON.parse(raw) || [];
    }
  } catch (e) {
    console.warn('⚠️  Could not load persisted bookings:', e.message);
  }
  return [];
};

/** Load seatBookings from disk */
const loadSeatBookings = () => {
  try {
    if (fs.existsSync(SEAT_BOOKINGS_FILE)) {
      const raw = fs.readFileSync(SEAT_BOOKINGS_FILE, 'utf-8');
      return JSON.parse(raw) || [];
    }
  } catch (e) {
    console.warn('⚠️  Could not load persisted seat bookings:', e.message);
  }
  return [];
};

/** Save bookings array to disk (non-blocking, fire-and-forget) */
const saveBookings = (bookings) => {
  try {
    fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), 'utf-8');
  } catch (e) {
    console.warn('⚠️  Could not save bookings to disk:', e.message);
  }
};

/** Save seatBookings array to disk */
const saveSeatBookings = (seatBookings) => {
  try {
    fs.writeFileSync(SEAT_BOOKINGS_FILE, JSON.stringify(seatBookings, null, 2), 'utf-8');
  } catch (e) {
    console.warn('⚠️  Could not save seat bookings to disk:', e.message);
  }
};

module.exports = { loadBookings, loadSeatBookings, saveBookings, saveSeatBookings };
