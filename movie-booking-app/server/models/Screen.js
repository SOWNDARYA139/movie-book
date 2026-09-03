const mongoose = require('mongoose');

const screenSchema = new mongoose.Schema({
  theatre: { type: mongoose.Schema.Types.ObjectId, ref: 'Theatre', required: true },
  name: { type: String, required: true }, // e.g., "Screen 1"
  totalSeats: { type: Number, required: true },
  seatLayout: {
    rows: { type: Number, required: true },
    cols: { type: Number, required: true },
    // E.g., for mapping A1, A2...
  }
}, { timestamps: true });

module.exports = mongoose.model('Screen', screenSchema);
