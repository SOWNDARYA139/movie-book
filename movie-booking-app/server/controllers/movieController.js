const Movie = require('../models/Movie');
const mongoose = require('mongoose');
const { store } = require('../config/inMemoryStore');

const getMovies = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const movies = await Movie.find({}).sort({ createdAt: -1 });
      return res.json(movies);
    }
    res.json(store.movies);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching movies' });
  }
};

const getMovieById = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const movie = await Movie.findById(req.params.id);
      if (movie) return res.json(movie);
      return res.status(404).json({ message: 'Movie not found' });
    }

    const movie = store.movies.find(m => m._id.toString() === req.params.id.toString());
    if (movie) return res.json(movie);
    res.status(404).json({ message: 'Movie not found' });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching movie details' });
  }
};

const createMovie = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const movie = await Movie.create(req.body);
      return res.status(201).json(movie);
    }

    const movie = {
      _id: `64a0000000000000000000${store.movies.length + 10}`,
      ...req.body,
      createdAt: new Date()
    };
    store.movies.unshift(movie);
    res.status(201).json(movie);
  } catch (error) {
    res.status(400).json({ message: 'Error creating movie', error: error.message });
  }
};

const updateMovie = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!movie) return res.status(404).json({ message: 'Movie not found' });
      return res.json(movie);
    }

    const idx = store.movies.findIndex(m => m._id.toString() === req.params.id.toString());
    if (idx === -1) return res.status(404).json({ message: 'Movie not found' });
    store.movies[idx] = { ...store.movies[idx], ...req.body };
    res.json(store.movies[idx]);
  } catch (error) {
    res.status(400).json({ message: 'Error updating movie', error: error.message });
  }
};

const deleteMovie = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const movie = await Movie.findByIdAndDelete(req.params.id);
      if (!movie) return res.status(404).json({ message: 'Movie not found' });
      return res.json({ message: 'Movie deleted successfully' });
    }

    const initialLen = store.movies.length;
    store.movies = store.movies.filter(m => m._id.toString() !== req.params.id.toString());
    if (store.movies.length === initialLen) return res.status(404).json({ message: 'Movie not found' });
    res.json({ message: 'Movie deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting movie' });
  }
};

module.exports = { getMovies, getMovieById, createMovie, updateMovie, deleteMovie };
