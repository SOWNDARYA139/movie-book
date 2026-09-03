const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcrypt');

// Load env from root
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const Movie = require('../models/Movie');
const Theatre = require('../models/Theatre');
const Screen = require('../models/Screen');
const Show = require('../models/Show');
const User = require('../models/User');
const SeatBooking = require('../models/SeatBooking');
const Booking = require('../models/Booking');

const movies = [
  {
    title: 'Inception',
    description: 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project and his team to disaster.',
    poster: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    banner: 'https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
    genre: ['Action', 'Sci-Fi', 'Thriller'],
    language: ['English', 'Hindi'],
    duration: 148,
    releaseDate: new Date('2026-08-20'),
    rating: 8.8,
    cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page', 'Tom Hardy'],
    director: 'Christopher Nolan',
    status: 'now_showing'
  },
  {
    title: 'Interstellar',
    description: 'When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot is tasked with piloting a spacecraft along with a team of researchers to find a new planet for humans.',
    poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    banner: 'https://image.tmdb.org/t/p/original/xJHokMbljvjADYdit5fK1DVfjko.jpg',
    genre: ['Adventure', 'Drama', 'Sci-Fi'],
    language: ['English'],
    duration: 169,
    releaseDate: new Date('2026-08-15'),
    rating: 8.7,
    cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
    director: 'Christopher Nolan',
    status: 'now_showing'
  },
  {
    title: 'The Dark Knight',
    description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911BTUgMe1nNaAI.jpg',
    banner: 'https://image.tmdb.org/t/p/original/nMKdUUepR0i5zn0y1T4CsSB5ez.jpg',
    genre: ['Action', 'Crime', 'Drama'],
    language: ['English', 'Hindi'],
    duration: 152,
    releaseDate: new Date('2026-08-25'),
    rating: 9.0,
    cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart', 'Gary Oldman'],
    director: 'Christopher Nolan',
    status: 'now_showing'
  },
  {
    title: 'Oppenheimer',
    description: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.',
    poster: 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    banner: 'https://image.tmdb.org/t/p/original/nb3xI8XI3w4pMVZ38VijbsyBqP4.jpg',
    genre: ['Biography', 'Drama', 'History'],
    language: ['English'],
    duration: 180,
    releaseDate: new Date('2026-08-28'),
    rating: 8.5,
    cast: ['Cillian Murphy', 'Emily Blunt', 'Robert Downey Jr.', 'Matt Damon'],
    director: 'Christopher Nolan',
    status: 'now_showing'
  },
  {
    title: 'Dune: Part Three',
    description: 'The epic conclusion to the saga of Paul Atreides as he unites with the Fremen to take on the forces threatening to destroy his people.',
    poster: 'https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg',
    banner: 'https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg',
    genre: ['Action', 'Adventure', 'Sci-Fi'],
    language: ['English', 'Hindi'],
    duration: 166,
    releaseDate: new Date('2026-10-15'),
    rating: 0,
    cast: ['Timothée Chalamet', 'Zendaya', 'Florence Pugh'],
    director: 'Denis Villeneuve',
    status: 'upcoming'
  },
  {
    title: 'Avatar 4',
    description: 'The next chapter in the Avatar saga continues the story of the Sully family and the world of Pandora.',
    poster: 'https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg',
    banner: 'https://image.tmdb.org/t/p/original/ovM06PdF3M8wvKb06i4sjW3xoww.jpg',
    genre: ['Action', 'Adventure', 'Fantasy'],
    language: ['English', 'Hindi', 'Tamil', 'Telugu'],
    duration: 190,
    releaseDate: new Date('2026-12-20'),
    rating: 0,
    cast: ['Sam Worthington', 'Zoe Saldana', 'Sigourney Weaver'],
    director: 'James Cameron',
    status: 'upcoming'
  }
];

const seed = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/movie-booking';
    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB connected for seeding');

    // Clear all existing data
    await Movie.deleteMany({});
    await Theatre.deleteMany({});
    await Screen.deleteMany({});
    await Show.deleteMany({});
    await SeatBooking.deleteMany({});
    await Booking.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // 1. Seed Movies
    const createdMovies = await Movie.insertMany(movies);
    console.log(`🎬 Seeded ${createdMovies.length} movies`);

    // 2. Seed Theatres
    const theatre1 = await Theatre.create({ name: 'PVR Cinemas', location: 'City Center Mall, Downtown' });
    const theatre2 = await Theatre.create({ name: 'INOX Multiplex', location: 'Phoenix Galleria, Main Street' });
    console.log('🏛️  Seeded 2 theatres');

    // 3. Seed Screens
    const screen1 = await Screen.create({ theatre: theatre1._id, name: 'Screen 1', totalSeats: 48, seatLayout: { rows: 6, cols: 8 } });
    const screen2 = await Screen.create({ theatre: theatre1._id, name: 'Screen 2', totalSeats: 40, seatLayout: { rows: 5, cols: 8 } });
    const screen3 = await Screen.create({ theatre: theatre2._id, name: 'Audi 1', totalSeats: 48, seatLayout: { rows: 6, cols: 8 } });
    const screen4 = await Screen.create({ theatre: theatre2._id, name: 'Audi 2', totalSeats: 56, seatLayout: { rows: 7, cols: 8 } });

    // Link screens to theatres
    theatre1.screens = [screen1._id, screen2._id];
    await theatre1.save();
    theatre2.screens = [screen3._id, screen4._id];
    await theatre2.save();
    console.log('🖥️  Seeded 4 screens');

    // 4. Seed Shows — generate shows for the next 5 days for "now_showing" movies
    const nowShowingMovies = createdMovies.filter(m => m.status === 'now_showing');
    const showTimings = [
      { start: '10:00 AM', end: '12:30 PM' },
      { start: '01:30 PM', end: '04:00 PM' },
      { start: '04:30 PM', end: '07:00 PM' },
      { start: '07:30 PM', end: '10:00 PM' },
    ];
    const prices = [150, 200, 250, 300];
    const screens = [screen1, screen2, screen3, screen4];
    let showCount = 0;

    for (let dayOffset = 0; dayOffset < 5; dayOffset++) {
      const showDate = new Date();
      showDate.setDate(showDate.getDate() + dayOffset);
      showDate.setHours(0, 0, 0, 0);

      for (let mi = 0; mi < nowShowingMovies.length; mi++) {
        const movie = nowShowingMovies[mi];
        // Each movie gets shows on 1-2 screens per day
        const movieScreens = [screens[mi % screens.length]];
        if (mi < 2) movieScreens.push(screens[(mi + 2) % screens.length]);

        for (const screen of movieScreens) {
          // 2-3 showtimes per screen
          const timingsForScreen = showTimings.slice(0, mi < 2 ? 3 : 2);
          for (let ti = 0; ti < timingsForScreen.length; ti++) {
            const timing = timingsForScreen[ti];
            await Show.create({
              movie: movie._id,
              screen: screen._id,
              showDate,
              startTime: timing.start,
              endTime: timing.end,
              ticketPrice: prices[ti % prices.length],
            });
            showCount++;
          }
        }
      }
    }
    console.log(`🎥 Seeded ${showCount} shows across 5 days`);

    // 5. Create demo users
    const existingAdmin = await User.findOne({ email: 'admin@movietickets.com' });
    if (!existingAdmin) {
      await User.create({ name: 'Admin User', email: 'admin@movietickets.com', password: 'admin123', phone: '9999999999', role: 'admin' });
    }
    const existingUser = await User.findOne({ email: 'user@test.com' });
    if (!existingUser) {
      await User.create({ name: 'Test User', email: 'user@test.com', password: 'test1234', phone: '8888888888', role: 'user' });
    }
    console.log('👤 Seeded demo users (admin@movietickets.com / admin123, user@test.com / test1234)');

    console.log('\n🎉 Database seeding complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seed();
