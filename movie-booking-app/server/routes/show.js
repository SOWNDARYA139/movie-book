const express = require('express');
const router = express.Router();
const { getShowsForMovie, getSeatsForShow, getAllShows, createShow, getAllTheatres } = require('../controllers/showController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/movie/:movieId', getShowsForMovie);
router.get('/:showId/seats', getSeatsForShow);
router.get('/all', protect, admin, getAllShows);
router.get('/theatres/all', protect, admin, getAllTheatres);
router.post('/', protect, admin, createShow);

module.exports = router;
