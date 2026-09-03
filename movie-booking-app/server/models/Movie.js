const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  poster: { type: String },
  banner: { type: String },
  trailerUrl: { type: String },
  genre: [{ type: String }],
  language: [{ type: String }],
  duration: { type: Number, required: true }, // in minutes
  releaseDate: { type: Date, required: true },
  rating: { type: Number, default: 0 },
  cast: [{ type: String }],
  director: { type: String },
  status: { type: String, enum: ['now_showing', 'upcoming'], default: 'now_showing' },
}, { timestamps: true });

module.exports = mongoose.model('Movie', movieSchema);
