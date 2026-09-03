const bcrypt = require('bcrypt');
const { loadBookings, loadSeatBookings } = require('./persistStore');

// In-Memory Data Collections
const store = {
  movies: [],
  theatres: [],
  screens: [],
  shows: [],
  bookings: [],      // persisted to data/bookings.json
  seatBookings: [],  // persisted to data/seatBookings.json
  users: []
};

const initStore = async () => {
  if (store.movies.length > 0) return;

  const movies = [
    // ─────────── NOW SHOWING ───────────
    {
      _id: '64a000000000000000000001',
      title: 'Inception',
      description: 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project.',
      poster: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
      banner: 'https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
      trailerUrl: 'https://www.youtube.com/embed/YoHD9XEInc0',
      genre: ['Action', 'Sci-Fi', 'Thriller'],
      language: ['English', 'Hindi'],
      duration: 148,
      releaseDate: new Date('2026-08-20'),
      rating: 8.8,
      cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page', 'Tom Hardy'],
      director: 'Christopher Nolan',
      status: 'now_showing',
      createdAt: new Date()
    },
    {
      _id: '64a000000000000000000002',
      title: 'Interstellar',
      description: 'When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot is tasked with piloting a spacecraft along with a team of researchers to find a new planet for humans.',
      poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
      banner: 'https://image.tmdb.org/t/p/original/pbrkL804c8yAv3zBZR4QPEafpAR.jpg',
      trailerUrl: 'https://www.youtube.com/embed/zSWdZVtXT7E',
      genre: ['Adventure', 'Drama', 'Sci-Fi'],
      language: ['English'],
      duration: 169,
      releaseDate: new Date('2026-08-15'),
      rating: 8.7,
      cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
      director: 'Christopher Nolan',
      status: 'now_showing',
      createdAt: new Date()
    },
    {
      _id: '64a000000000000000000003',
      title: 'The Dark Knight',
      description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
      poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
      banner: 'https://image.tmdb.org/t/p/original/dqK9Hag1054tghRQSqLSfrkvQnA.jpg',
      trailerUrl: 'https://www.youtube.com/embed/EXeTwQWrcwY',
      genre: ['Action', 'Crime', 'Drama'],
      language: ['English', 'Hindi'],
      duration: 152,
      releaseDate: new Date('2026-08-25'),
      rating: 9.0,
      cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart'],
      director: 'Christopher Nolan',
      status: 'now_showing',
      createdAt: new Date()
    },
    {
      _id: '64a000000000000000000004',
      title: 'Oppenheimer',
      description: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II.',
      poster: 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
      banner: 'https://image.tmdb.org/t/p/original/nb3xI8XI3w4pMVZ38VijbsyBqP4.jpg',
      trailerUrl: 'https://www.youtube.com/embed/uYPbbksJxIg',
      genre: ['Biography', 'Drama', 'History'],
      language: ['English'],
      duration: 180,
      releaseDate: new Date('2026-08-28'),
      rating: 8.5,
      cast: ['Cillian Murphy', 'Emily Blunt', 'Robert Downey Jr.'],
      director: 'Christopher Nolan',
      status: 'now_showing',
      createdAt: new Date()
    },
    {
      _id: '64a000000000000000000007',
      title: 'Top Gun: Maverick',
      description: 'After thirty years, Maverick is still pushing the envelope as a top naval aviator, but must confront ghosts of his past when he leads TOP GUN\'s elite graduates on a specialized mission.',
      poster: 'https://image.tmdb.org/t/p/w500/62HCnUTziyWcpDaBO2i1DX17ljH.jpg',
      banner: 'https://image.tmdb.org/t/p/original/odJ4hx6g6vBt4lBWKFD1tI8WS4x.jpg',
      trailerUrl: 'https://www.youtube.com/embed/giXBqWAf12s',
      genre: ['Action', 'Drama'],
      language: ['English', 'Hindi'],
      duration: 130,
      releaseDate: new Date('2026-08-10'),
      rating: 8.3,
      cast: ['Tom Cruise', 'Miles Teller', 'Jennifer Connelly'],
      director: 'Joseph Kosinski',
      status: 'now_showing',
      createdAt: new Date()
    },
    {
      _id: '64a000000000000000000008',
      title: 'John Wick: Chapter 4',
      description: 'John Wick uncovers a path to defeating the High Table. But before he can earn his freedom, Wick must face off against a new enemy with powerful alliances across the globe.',
      poster: 'https://image.tmdb.org/t/p/w500/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg',
      banner: 'https://image.tmdb.org/t/p/original/14QbnygCuTO0vl7CAFmPf1fgZfV.jpg',
      trailerUrl: 'https://www.youtube.com/embed/qEXv-rVWAu8',
      genre: ['Action', 'Thriller', 'Crime'],
      language: ['English', 'Hindi'],
      duration: 169,
      releaseDate: new Date('2026-08-18'),
      rating: 7.8,
      cast: ['Keanu Reeves', 'Donnie Yen', 'Bill Skarsgård'],
      director: 'Chad Stahelski',
      status: 'now_showing',
      createdAt: new Date()
    },
    {
      _id: '64a000000000000000000009',
      title: 'Spider-Man: No Way Home',
      description: 'With Spider-Man\'s identity now revealed, Peter asks Doctor Strange for help. When a spell goes wrong, dangerous foes from other worlds start to appear, forcing Peter to discover what it truly means to be Spider-Man.',
      poster: 'https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg',
      banner: 'https://image.tmdb.org/t/p/original/14QbnygCuTO0vl7CAFmPf1fgZfV.jpg',
      trailerUrl: 'https://www.youtube.com/embed/JfVOs4VSohu',
      genre: ['Action', 'Adventure', 'Sci-Fi'],
      language: ['English', 'Hindi', 'Tamil', 'Telugu'],
      duration: 148,
      releaseDate: new Date('2026-08-22'),
      rating: 8.4,
      cast: ['Tom Holland', 'Zendaya', 'Benedict Cumberbatch', 'Andrew Garfield'],
      director: 'Jon Watts',
      status: 'now_showing',
      createdAt: new Date()
    },
    {
      _id: '64a00000000000000000000a',
      title: 'La La Land',
      description: 'While navigating their careers in Los Angeles, a pianist and an actress fall in love while attempting to reconcile their aspirations for the future.',
      poster: 'https://m.media-amazon.com/images/M/MV5BMzUzNDM2NzM2MV5BMl5BanBnXkFtZTgwNTM3NTg4OTE@._V1_FMjpg_UX1000_.jpg',
      banner: 'https://image.tmdb.org/t/p/original/pbrkL804c8yAv3zBZR4QPEafpAR.jpg',
      trailerUrl: 'https://www.youtube.com/embed/0pdqf4P9MB8',
      genre: ['Romance', 'Musical', 'Drama'],
      language: ['English'],
      duration: 128,
      releaseDate: new Date('2026-08-12'),
      rating: 8.0,
      cast: ['Ryan Gosling', 'Emma Stone'],
      director: 'Damien Chazelle',
      status: 'now_showing',
      createdAt: new Date()
    },
    {
      _id: '64a00000000000000000000b',
      title: 'The Matrix',
      description: 'A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.',
      poster: 'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
      banner: 'https://image.tmdb.org/t/p/original/fNG7i7RqMErkcqhohV2a6cV1Ehy.jpg',
      trailerUrl: 'https://www.youtube.com/embed/vKQi3bBA1Uc',
      genre: ['Action', 'Sci-Fi'],
      language: ['English', 'Hindi'],
      duration: 136,
      releaseDate: new Date('2026-08-05'),
      rating: 8.7,
      cast: ['Keanu Reeves', 'Laurence Fishburne', 'Carrie-Anne Moss'],
      director: 'The Wachowskis',
      status: 'now_showing',
      createdAt: new Date()
    },
    {
      _id: '64a00000000000000000000c',
      title: 'A Quiet Place: Day One',
      description: 'A woman living in New York City discovers the terrifying day the earth-shattering events of A Quiet Place began — as alien creatures with an acute sense of hearing invade the planet.',
      poster: 'https://m.media-amazon.com/images/M/MV5BN2EyZjM3NzUtNWUzMi00MTgxLWI0NTctMzY4M2VlOTdjZWRiXkEyXkFqcGdeQXVyNDUzOTQ5MjY@._V1_.jpg',
      banner: 'https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
      trailerUrl: 'https://www.youtube.com/embed/rrBLn-Hh9bI',
      genre: ['Horror', 'Sci-Fi', 'Thriller'],
      language: ['English', 'Hindi'],
      duration: 99,
      releaseDate: new Date('2026-09-01'),
      rating: 7.2,
      cast: ['Lupita Nyong\'o', 'Joseph Quinn', 'Alex Wolff'],
      director: 'Michael Sarnoski',
      status: 'now_showing',
      createdAt: new Date()
    },
    {
      _id: '64a00000000000000000000d',
      title: 'Forrest Gump',
      description: 'The presidencies of Kennedy and Johnson, the Vietnam War, the Watergate scandal and other historical events unfold through the perspective of an Alabama man with an extraordinary life.',
      poster: 'https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg',
      banner: 'https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
      trailerUrl: 'https://www.youtube.com/embed/bLvqoHBptjg',
      genre: ['Drama', 'Romance'],
      language: ['English'],
      duration: 142,
      releaseDate: new Date('2026-08-08'),
      rating: 8.8,
      cast: ['Tom Hanks', 'Robin Wright', 'Gary Sinise'],
      director: 'Robert Zemeckis',
      status: 'now_showing',
      createdAt: new Date()
    },
    {
      _id: '64a00000000000000000000e',
      title: 'Pulp Fiction',
      description: 'The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.',
      poster: 'https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg',
      banner: 'https://image.tmdb.org/t/p/original/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg',
      trailerUrl: 'https://www.youtube.com/embed/s7EdQ4FqbhY',
      genre: ['Crime', 'Drama', 'Thriller'],
      language: ['English'],
      duration: 154,
      releaseDate: new Date('2026-08-30'),
      rating: 8.9,
      cast: ['John Travolta', 'Samuel L. Jackson', 'Uma Thurman'],
      director: 'Quentin Tarantino',
      status: 'now_showing',
      createdAt: new Date()
    },
    // ─────────── UPCOMING ───────────
    {
      _id: '64a000000000000000000005',
      title: 'Dune: Part Three',
      description: 'The epic conclusion to the saga of Paul Atreides as he unites with the Fremen to take on the forces threatening to destroy his people and reshape the galaxy.',
      poster: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
      banner: 'https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg',
      trailerUrl: 'https://www.youtube.com/embed/Way9Dexny3w',
      genre: ['Action', 'Adventure', 'Sci-Fi'],
      language: ['English', 'Hindi'],
      duration: 166,
      releaseDate: new Date('2026-10-15'),
      rating: 0,
      cast: ['Timothée Chalamet', 'Zendaya', 'Florence Pugh'],
      director: 'Denis Villeneuve',
      status: 'upcoming',
      createdAt: new Date()
    },
    {
      _id: '64a000000000000000000006',
      title: 'Avatar: Fire and Ash',
      description: 'The Sully family faces new dangers as they explore new tribes of Pandora in this epic continuation of James Cameron\'s record-breaking saga.',
      poster: 'https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg',
      banner: 'https://image.tmdb.org/t/p/original/ovM06PdF3M8wvKb06i4sjW3xoww.jpg',
      trailerUrl: 'https://www.youtube.com/embed/d9MyW72ELq0',
      genre: ['Action', 'Adventure', 'Fantasy'],
      language: ['English', 'Hindi', 'Tamil'],
      duration: 190,
      releaseDate: new Date('2026-12-20'),
      rating: 0,
      cast: ['Sam Worthington', 'Zoe Saldana'],
      director: 'James Cameron',
      status: 'upcoming',
      createdAt: new Date()
    },
    {
      _id: '64a00000000000000000000f',
      title: 'Gladiator II',
      description: 'Set years after the original, Gladiator II follows Lucius as he is forced into the Colosseum after his home is conquered by tyrannical emperors who now lead Rome with an iron fist.',
      poster: 'https://image.tmdb.org/t/p/w500/2cxhvwyEwRlysAmRH4iodkvo0z5.jpg',
      banner: 'https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
      trailerUrl: 'https://www.youtube.com/embed/Wv0nFMJT4Yg',
      genre: ['Action', 'Adventure', 'Drama'],
      language: ['English', 'Hindi'],
      duration: 148,
      releaseDate: new Date('2026-11-22'),
      rating: 0,
      cast: ['Paul Mescal', 'Denzel Washington', 'Pedro Pascal', 'Connie Nielsen'],
      director: 'Ridley Scott',
      status: 'upcoming',
      createdAt: new Date()
    },
    {
      _id: '64a000000000000000000010',
      title: 'Deadpool & Wolverine',
      description: 'Deadpool is recruited by the Time Variance Authority to help save the universe, but he must team up with a reluctant Wolverine to get the job done.',
      poster: 'https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg',
      banner: 'https://image.tmdb.org/t/p/original/yDHYTfA3R0jFYba16jBB1ef8oIt.jpg',
      trailerUrl: 'https://www.youtube.com/embed/73_1biulkYk',
      genre: ['Action', 'Comedy', 'Superhero'],
      language: ['English', 'Hindi'],
      duration: 128,
      releaseDate: new Date('2026-10-25'),
      rating: 0,
      cast: ['Ryan Reynolds', 'Hugh Jackman', 'Emma Corrin'],
      director: 'Shawn Levy',
      status: 'upcoming',
      createdAt: new Date()
    },
    {
      _id: '64a000000000000000000011',
      title: 'Mission: Impossible – The Final Reckoning',
      description: 'Ethan Hunt and the IMF team embark on their most dangerous mission yet — tracking down a terrifying new weapon that threatens all of humanity before it falls into the wrong hands.',
      poster: 'https://image.tmdb.org/t/p/w500/z53D72EAOxGRqdr7KXXWp9dJiDe.jpg',
      banner: 'https://image.tmdb.org/t/p/original/9l1eZiJHmhr5jIlthMdJN5WYoff.jpg',
      trailerUrl: 'https://www.youtube.com/embed/avz06PDqgOM',
      genre: ['Action', 'Adventure', 'Thriller'],
      language: ['English', 'Hindi'],
      duration: 170,
      releaseDate: new Date('2026-11-05'),
      rating: 0,
      cast: ['Tom Cruise', 'Hayley Atwell', 'Ving Rhames'],
      director: 'Christopher McQuarrie',
      status: 'upcoming',
      createdAt: new Date()
    },
    {
      _id: '64a000000000000000000012',
      title: 'Kraven the Hunter',
      description: 'Kraven Kravinoff is driven by a personal vendetta to become the greatest hunter in the world, setting him on a collision course with his own darker past.',
      poster: 'https://image.tmdb.org/t/p/w500/i47IUSsN126K11JUzqQIOi1Mg1M.jpg',
      banner: 'https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
      trailerUrl: 'https://www.youtube.com/embed/RKbNmiGXMLM',
      genre: ['Action', 'Adventure', 'Superhero'],
      language: ['English', 'Hindi'],
      duration: 127,
      releaseDate: new Date('2026-12-05'),
      rating: 0,
      cast: ['Aaron Taylor-Johnson', 'Ariana DeBose', 'Fred Hechinger'],
      director: 'J.C. Chandor',
      status: 'upcoming',
      createdAt: new Date()
    },
    {
      _id: '64a000000000000000000013',
      title: 'Wicked',
      description: 'The untold story of the witches of Oz: Elphaba, born with emerald-green skin who is smart, fiery and misunderstood, and Glinda, who is beautiful, ambitious and very popular.',
      poster: 'https://image.tmdb.org/t/p/w500/xDGbZ0JJ3mYaGKy4Nzd9Kph6M9L.jpg',
      banner: 'https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
      trailerUrl: 'https://www.youtube.com/embed/6COmYeLsz4c',
      genre: ['Musical', 'Fantasy', 'Drama'],
      language: ['English'],
      duration: 160,
      releaseDate: new Date('2026-11-27'),
      rating: 0,
      cast: ['Cynthia Erivo', 'Ariana Grande', 'Jonathan Bailey'],
      director: 'Jon M. Chu',
      status: 'upcoming',
      createdAt: new Date()
    },
    {
      _id: '64a000000000000000000014',
      title: 'Moana 2',
      description: 'Moana is called by her ancestors on an unexpected voyage across the seas of Oceania, far from the shores of Motunui, to the depths of a long-lost Polynesian kingdom.',
      poster: 'https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg',
      banner: 'https://image.tmdb.org/t/p/original/ovM06PdF3M8wvKb06i4sjW3xoww.jpg',
      trailerUrl: 'https://www.youtube.com/embed/8Y5JsldPl1w',
      genre: ['Animation', 'Adventure', 'Family'],
      language: ['English', 'Hindi', 'Tamil', 'Telugu'],
      duration: 100,
      releaseDate: new Date('2026-11-27'),
      rating: 0,
      cast: ['Auli\'i Cravalho', 'Dwayne Johnson'],
      director: 'Dana Ledoux Miller',
      status: 'upcoming',
      createdAt: new Date()
    },
  ];

  store.movies = movies;

  const theatre1 = { _id: '64b000000000000000000001', name: 'PVR Cinemas', location: 'City Center Mall, Downtown', screens: [] };
  const theatre2 = { _id: '64b000000000000000000002', name: 'INOX Multiplex', location: 'Phoenix Galleria, Main Street', screens: [] };

  const screen1 = { _id: '64c000000000000000000001', theatre: theatre1._id, name: 'Screen 1', totalSeats: 48, seatLayout: { rows: 6, cols: 8 } };
  const screen2 = { _id: '64c000000000000000000002', theatre: theatre1._id, name: 'Screen 2', totalSeats: 40, seatLayout: { rows: 5, cols: 8 } };
  const screen3 = { _id: '64c000000000000000000003', theatre: theatre2._id, name: 'Audi 1', totalSeats: 48, seatLayout: { rows: 6, cols: 8 } };
  const screen4 = { _id: '64c000000000000000000004', theatre: theatre2._id, name: 'Audi 2', totalSeats: 40, seatLayout: { rows: 5, cols: 8 } };

  theatre1.screens = [screen1, screen2];
  theatre2.screens = [screen3, screen4];

  store.theatres = [theatre1, theatre2];
  store.screens = [screen1, screen2, screen3, screen4];

  const nowShowing = movies.filter(m => m.status === 'now_showing');
  const showTimings = [
    { start: '10:00 AM', end: '12:30 PM' },
    { start: '01:30 PM', end: '04:00 PM' },
    { start: '04:30 PM', end: '07:00 PM' },
    { start: '07:30 PM', end: '10:00 PM' }
  ];
  const screens = [screen1, screen2, screen3, screen4];
  const prices = [180, 220, 250, 300];

  let showIdCounter = 1;
  for (let dayOffset = 0; dayOffset < 5; dayOffset++) {
    const showDate = new Date();
    showDate.setDate(showDate.getDate() + dayOffset);
    showDate.setHours(0, 0, 0, 0);

    for (let mi = 0; mi < nowShowing.length; mi++) {
      const movie = nowShowing[mi];
      const screen = screens[mi % screens.length];
      for (let ti = 0; ti < 3; ti++) {
        const timing = showTimings[ti];
        store.shows.push({
          _id: `64d00000000000000000${String(showIdCounter++).padStart(3, '0')}`,
          movie: movie._id,
          screen: screen._id,
          showDate,
          startTime: timing.start,
          endTime: timing.end,
          ticketPrice: prices[(mi + ti) % prices.length],
        });
      }
    }
  }

  const hashedPasswordAdmin = await bcrypt.hash('admin123', 10);
  const hashedPasswordUser = await bcrypt.hash('test1234', 10);

  store.users = [
    { _id: '64e000000000000000000001', name: 'Admin User', email: 'admin@movietickets.com', password: hashedPasswordAdmin, phone: '9999999999', role: 'admin' },
    { _id: '64e000000000000000000002', name: 'Test User', email: 'user@test.com', password: hashedPasswordUser, phone: '8888888888', role: 'user' },
  ];

  // Load any previously persisted bookings and seatBookings from disk
  const persistedBookings = loadBookings();
  const persistedSeatBookings = loadSeatBookings();

  if (persistedBookings.length > 0) {
    store.bookings = persistedBookings;
    console.log(`💾 Restored ${persistedBookings.length} booking(s) from disk.`);
  }
  if (persistedSeatBookings.length > 0) {
    store.seatBookings = persistedSeatBookings;
  }

  console.log(`\n🎉 In-Memory Database Initialized with ${store.movies.length} movies, ${store.shows.length} shows across 5 days!`);
};

module.exports = { store, initStore };
