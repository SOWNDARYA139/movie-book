import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import TrailerModal from '../components/TrailerModal';
import { API_BASE_URL } from '../config/api';

const FALLBACK_POSTER = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=600';
const FALLBACK_BANNER = 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=1920';

// Streaming platform logos / labels
const STREAMING_PLATFORMS = [
  { name: 'JioCinema', color: '#0A66C2', bg: '#0a1628', logo: '🎬', desc: 'Stream HD Movies & Series' },
  { name: 'Disney+ Hotstar', color: '#1CE783', bg: '#0a1a2a', logo: '⭐', desc: 'Premium OTT Content' },
  { name: 'Netflix', color: '#E50914', bg: '#1a0a0a', logo: '▶', desc: 'Movies, Series & Originals' },
  { name: 'Amazon Prime', color: '#00A8E1', bg: '#0a1520', logo: '📦', desc: 'Prime Video Library' },
  { name: 'Sony LIV', color: '#FF6B35', bg: '#1a1208', logo: '📺', desc: 'Sports & Entertainment' },
  { name: 'ZEE5', color: '#764AF1', bg: '#120a1a', logo: '🌟', desc: 'Regional & Bollywood' },
];

// Genre tags for filter
const GENRE_TAGS = ['All', 'Action', 'Drama', 'Sci-Fi', 'Horror', 'Romance', 'Comedy', 'Thriller', 'Animation', 'Crime'];

// MovieCard component
const MovieCard = ({ movie, onTrailer }) => (
  <div className="group flex-shrink-0 w-[160px] sm:w-[180px] bg-[#181820] rounded-xl overflow-hidden border border-gray-800/80 hover:border-primary/60 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 cursor-pointer">
    <div className="relative aspect-[2/3] overflow-hidden bg-gray-900">
      <img
        src={movie.poster}
        alt={movie.title}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_POSTER; }}
      />
      <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded-md text-xs font-bold flex items-center gap-0.5 text-yellow-400 border border-white/10">
        ⭐ {movie.rating > 0 ? movie.rating : 'New'}
      </div>
      {/* Hover Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-3 gap-2">
        <button
          onClick={(e) => { e.preventDefault(); onTrailer(movie); }}
          className="w-full py-1.5 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-bold rounded-lg border border-white/30 transition-colors flex items-center justify-center gap-1 cursor-pointer"
        >
          ▶ Trailer
        </button>
        <Link
          to={`/movies/${movie._id}`}
          className="w-full py-1.5 bg-primary hover:bg-red-700 text-white text-center font-bold text-xs rounded-lg uppercase tracking-wide block transition-colors"
        >
          Book Now
        </Link>
      </div>
    </div>
    <div className="p-3">
      <Link to={`/movies/${movie._id}`}>
        <h3 className="font-bold text-sm text-white truncate hover:text-primary transition-colors">{movie.title}</h3>
      </Link>
      <p className="text-gray-400 text-xs mt-0.5 truncate">{movie.genre?.slice(0, 2).join(' · ')}</p>
      <div className="flex justify-between items-center text-xs text-gray-500 mt-2 pt-2 border-t border-gray-800">
        <span>{movie.duration} min</span>
        <span className="text-gray-400">{movie.language?.[0]}</span>
      </div>
    </div>
  </div>
);

// Horizontal scroll section
const ScrollSection = ({ title, subtitle, icon, movies, onTrailer, viewAllLink }) => {
  const scrollRef = useRef(null);
  const scroll = (dir) => {
    if (scrollRef.current) scrollRef.current.scrollBy({ left: dir * 300, behavior: 'smooth' });
  };
  return (
    <section className="mb-14">
      <div className="flex justify-between items-end mb-5">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="w-1 h-7 bg-primary rounded-full inline-block mr-1" />
            {icon} {title}
          </h2>
          {subtitle && <p className="text-gray-400 text-sm mt-1 pl-4">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => scroll(-1)} className="w-8 h-8 rounded-full bg-gray-800 hover:bg-primary text-white text-sm flex items-center justify-center transition-colors cursor-pointer">‹</button>
          <button onClick={() => scroll(1)} className="w-8 h-8 rounded-full bg-gray-800 hover:bg-primary text-white text-sm flex items-center justify-center transition-colors cursor-pointer">›</button>
          {viewAllLink && (
            <Link to={viewAllLink} className="text-primary hover:text-red-400 font-semibold text-sm flex items-center gap-1 transition-colors ml-2">
              See All →
            </Link>
          )}
        </div>
      </div>
      <div ref={scrollRef} className="flex gap-4 overflow-x-auto pb-3 scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
        {movies.map(movie => (
          <MovieCard key={movie._id} movie={movie} onTrailer={onTrailer} />
        ))}
      </div>
    </section>
  );
};

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trailerModal, setTrailerModal] = useState({ isOpen: false, url: '', title: '' });
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroTransition, setHeroTransition] = useState(true);
  const [activeGenre, setActiveGenre] = useState('All');
  const heroTimer = useRef(null);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/api/movies`);
        setMovies(data);
      } catch (err) {
        setError('Failed to fetch movies. Ensure the backend is running.');
      }
      setLoading(false);
    };
    fetchMovies();
  }, []);

  const nowShowing = movies.filter(m => m.status === 'now_showing');
  const upcoming = movies.filter(m => m.status === 'upcoming');

  // Hero carousel movies: top 5 now-showing
  const heroMovies = nowShowing.slice(0, 5);

  const goToHero = useCallback((idx) => {
    setHeroTransition(false);
    setTimeout(() => {
      setHeroIdx(idx);
      setHeroTransition(true);
    }, 50);
  }, []);

  const nextHero = useCallback(() => {
    if (heroMovies.length === 0) return;
    goToHero((heroIdx + 1) % heroMovies.length);
  }, [heroIdx, heroMovies.length, goToHero]);

  const prevHero = useCallback(() => {
    if (heroMovies.length === 0) return;
    goToHero((heroIdx - 1 + heroMovies.length) % heroMovies.length);
  }, [heroIdx, heroMovies.length, goToHero]);

  // Auto-rotate hero every 5s
  useEffect(() => {
    if (heroMovies.length > 1) {
      heroTimer.current = setInterval(nextHero, 5000);
    }
    return () => clearInterval(heroTimer.current);
  }, [heroMovies.length, nextHero]);

  const pauseAuto = () => clearInterval(heroTimer.current);
  const resumeAuto = () => {
    clearInterval(heroTimer.current);
    if (heroMovies.length > 1) heroTimer.current = setInterval(nextHero, 5000);
  };

  const featuredMovie = heroMovies[heroIdx] || movies[0];

  const handleOpenTrailer = (movie) => {
    if (movie) {
      setTrailerModal({ isOpen: true, url: movie.trailerUrl || 'https://www.youtube.com/embed/YoHD9XEInc0', title: movie.title });
    }
  };

  // Genre filtered movies
  const filteredByGenre = activeGenre === 'All'
    ? nowShowing
    : nowShowing.filter(m => m.genre?.includes(activeGenre));

  // Curated sections
  const topRated = [...nowShowing].sort((a, b) => b.rating - a.rating).slice(0, 8);
  const actionMovies = nowShowing.filter(m => m.genre?.includes('Action'));
  const dramaMovies = nowShowing.filter(m => m.genre?.includes('Drama'));
  const scifiMovies = nowShowing.filter(m => m.genre?.some(g => ['Sci-Fi', 'Sci-fi'].includes(g)));

  return (
    <div className="pb-12">
      <TrailerModal
        isOpen={trailerModal.isOpen}
        onClose={() => setTrailerModal({ isOpen: false, url: '', title: '' })}
        trailerUrl={trailerModal.url}
        movieTitle={trailerModal.title}
      />

      {/* ══════════ HERO CAROUSEL ══════════ */}
      <div
        className="relative h-[70vh] min-h-[480px] rounded-3xl overflow-hidden mb-14 shadow-2xl border border-gray-800"
        onMouseEnter={pauseAuto}
        onMouseLeave={resumeAuto}
      >
        {/* Background Image */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${heroTransition ? 'opacity-100' : 'opacity-0'}`}
          style={{ willChange: 'opacity' }}
        >
          <img
            src={featuredMovie?.banner || featuredMovie?.poster || FALLBACK_BANNER}
            className="absolute inset-0 w-full h-full object-cover"
            alt={featuredMovie?.title}
            onError={(e) => { e.target.src = FALLBACK_BANNER; }}
          />
        </div>
        {/* Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F14] via-[#0F0F14]/55 to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F0F14] via-[#0F0F14]/20 to-transparent z-10" />

        {/* Content */}
        <div className={`absolute bottom-0 left-0 p-8 md:p-14 z-20 w-full md:max-w-2xl lg:max-w-3xl transition-all duration-700 ${heroTransition ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          {/* Tags */}
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="bg-primary text-white text-xs font-extrabold px-3.5 py-1 rounded-full uppercase tracking-wider shadow-lg">
              🎬 Now Showing
            </span>
            {featuredMovie?.rating > 0 && (
              <span className="bg-black/60 backdrop-blur-md text-yellow-400 text-xs font-bold px-3 py-1 rounded-full border border-yellow-500/30">
                ⭐ {featuredMovie.rating}/10
              </span>
            )}
            {featuredMovie?.genre?.slice(0, 2).map(g => (
              <span key={g} className="bg-white/10 backdrop-blur-md text-gray-200 text-xs px-3 py-1 rounded-full border border-white/10">
                {g}
              </span>
            ))}
            <span className="bg-white/10 backdrop-blur-md text-gray-300 text-xs px-3 py-1 rounded-full border border-white/10">
              {featuredMovie?.duration} min
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-3 tracking-tight drop-shadow-md">
            {featuredMovie?.title || 'Welcome to MovieTickets'}
          </h1>

          <p className="text-base md:text-lg text-gray-300 mb-8 line-clamp-2 max-w-2xl leading-relaxed">
            {featuredMovie?.description || 'Book your favorite movies instantly with real-time seat reservation.'}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {featuredMovie && (
              <Link
                to={`/movies/${featuredMovie._id}`}
                className="bg-primary hover:bg-red-700 text-white font-bold py-3.5 px-8 rounded-xl transition-all duration-300 shadow-lg shadow-primary/30 flex items-center gap-2 hover:scale-105 cursor-pointer"
              >
                <span>🎟️</span><span>Book Tickets</span>
              </Link>
            )}
            <button
              onClick={() => handleOpenTrailer(featuredMovie)}
              className="bg-white/10 backdrop-blur-md hover:bg-white/20 text-white font-bold py-3.5 px-8 rounded-xl border border-white/20 transition-all duration-300 flex items-center gap-2 group cursor-pointer hover:scale-105"
            >
              <span className="text-primary group-hover:scale-125 transition-transform">▶</span>
              <span>Watch Trailer</span>
            </button>
          </div>
        </div>

        {/* Navigation Arrows */}
        {heroMovies.length > 1 && (
          <>
            <button
              onClick={prevHero}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-black/50 hover:bg-primary backdrop-blur-md text-white text-xl flex items-center justify-center transition-all duration-300 border border-white/10 cursor-pointer hover:scale-110"
              title="Previous"
            >
              ‹
            </button>
            <button
              onClick={nextHero}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-black/50 hover:bg-primary backdrop-blur-md text-white text-xl flex items-center justify-center transition-all duration-300 border border-white/10 cursor-pointer hover:scale-110"
              title="Next"
            >
              ›
            </button>
          </>
        )}

        {/* Desktop: Hotstar / BookMyShow Style Thumbnail Strip on Bottom-Right */}
        {heroMovies.length > 1 && (
          <div className="hidden lg:flex absolute bottom-8 right-10 z-30 flex-col items-end gap-3">
            <div className="flex items-center gap-2.5 bg-black/60 backdrop-blur-md p-2 rounded-2xl border border-white/10 shadow-2xl">
              {heroMovies.map((m, i) => (
                <button
                  key={m._id}
                  onClick={() => goToHero(i)}
                  className={`relative group w-14 h-20 rounded-xl overflow-hidden border-2 transition-all duration-300 cursor-pointer ${
                    i === heroIdx
                      ? 'border-primary scale-105 shadow-lg shadow-primary/50 ring-2 ring-primary/40'
                      : 'border-transparent opacity-60 hover:opacity-100 hover:scale-100'
                  }`}
                  title={m.title}
                >
                  <img
                    src={m.poster}
                    alt={m.title}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = FALLBACK_POSTER; }}
                  />
                  {i === heroIdx && (
                    <div className="absolute inset-0 bg-primary/10 border border-primary rounded-xl" />
                  )}
                </button>
              ))}
            </div>
            {/* Dot indicators below thumbnails */}
            <div className="flex gap-2 pr-2">
              {heroMovies.map((m, i) => (
                <button
                  key={m._id}
                  onClick={() => goToHero(i)}
                  className={`transition-all duration-300 rounded-full cursor-pointer ${
                    i === heroIdx ? 'w-6 h-2 bg-primary' : 'w-2 h-2 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Mobile / Tablet: Floating compact indicators at bottom-right */}
        {heroMovies.length > 1 && (
          <div className="flex lg:hidden absolute bottom-4 right-6 z-30 gap-1.5 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
            {heroMovies.map((m, i) => (
              <button
                key={m._id}
                onClick={() => goToHero(i)}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  i === heroIdx ? 'w-5 h-2 bg-primary' : 'w-2 h-2 bg-white/40'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center my-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
        </div>
      ) : error ? (
        <div className="bg-red-900/50 border border-red-500 text-white p-4 rounded-lg my-8">{error}</div>
      ) : (
        <>
          {/* ══════════ STREAMING PLATFORMS BANNER ══════════ */}
          <section className="mb-14">
            <div className="flex justify-between items-end mb-5">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span className="w-1 h-7 bg-primary rounded-full inline-block mr-1" />
                📡 Stream Online
              </h2>
              <p className="text-gray-400 text-sm">Available on your favourite platforms</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {STREAMING_PLATFORMS.map(p => (
                <div
                  key={p.name}
                  className="group relative rounded-2xl p-4 border border-gray-800 hover:border-opacity-80 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl overflow-hidden"
                  style={{ background: p.bg, borderColor: p.color + '30' }}
                >
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity" style={{ background: p.color }} />
                  <div className="text-3xl mb-2">{p.logo}</div>
                  <div className="font-bold text-white text-sm mb-1" style={{ color: p.color }}>{p.name}</div>
                  <div className="text-gray-400 text-xs leading-snug">{p.desc}</div>
                  <div
                    className="absolute bottom-0 left-0 right-0 h-0.5 opacity-50"
                    style={{ background: p.color }}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* ══════════ NOW SHOWING — Horizontal Scroll ══════════ */}
          <ScrollSection
            title="Now Showing"
            subtitle="Catch today's biggest blockbusters in cinemas"
            icon="🎬"
            movies={nowShowing}
            onTrailer={handleOpenTrailer}
            viewAllLink="/movies"
          />

          {/* ══════════ TOP RATED ══════════ */}
          {topRated.length > 0 && (
            <ScrollSection
              title="Top Rated"
              subtitle="Critics' picks and audience favourites"
              icon="🏆"
              movies={topRated}
              onTrailer={handleOpenTrailer}
              viewAllLink="/movies"
            />
          )}

          {/* ══════════ GENRE FILTER + GRID ══════════ */}
          <section className="mb-14">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span className="w-1 h-7 bg-primary rounded-full inline-block mr-1" />
                🎭 Browse by Genre
              </h2>
            </div>
            {/* Genre Pills */}
            <div className="flex gap-2 mb-6 flex-wrap">
              {GENRE_TAGS.map(g => (
                <button
                  key={g}
                  onClick={() => setActiveGenre(g)}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer border ${
                    activeGenre === g
                      ? 'bg-primary text-white border-primary shadow-lg shadow-primary/30'
                      : 'bg-gray-800/80 text-gray-300 border-gray-700 hover:border-primary/60 hover:text-white'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            {filteredByGenre.length === 0 ? (
              <div className="text-gray-400 p-8 text-center bg-[#181820] rounded-xl">No movies found in this category.</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {filteredByGenre.map(movie => (
                  <div key={movie._id} className="group bg-[#181820] rounded-xl overflow-hidden border border-gray-800/80 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10">
                    <div className="relative aspect-[2/3] overflow-hidden bg-gray-900">
                      <img
                        src={movie.poster}
                        alt={movie.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_POSTER; }}
                      />
                      <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded-md text-xs font-bold text-yellow-400 border border-white/10">
                        ⭐ {movie.rating > 0 ? movie.rating : 'New'}
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-3 gap-2">
                        <button onClick={() => handleOpenTrailer(movie)} className="w-full py-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-bold rounded-lg border border-white/30 transition-colors cursor-pointer">
                          ▶ Trailer
                        </button>
                        <Link to={`/movies/${movie._id}`} className="w-full py-1.5 bg-primary hover:bg-red-700 text-white text-center font-bold text-xs rounded-lg uppercase block transition-colors">
                          Book Now
                        </Link>
                      </div>
                    </div>
                    <div className="p-3">
                      <Link to={`/movies/${movie._id}`}>
                        <h3 className="font-bold text-sm text-white truncate hover:text-primary transition-colors">{movie.title}</h3>
                      </Link>
                      <p className="text-gray-400 text-xs mt-0.5 truncate">{movie.genre?.slice(0, 2).join(' · ')}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* ══════════ ACTION BLOCKBUSTERS ══════════ */}
          {actionMovies.length > 0 && (
            <ScrollSection
              title="Action Blockbusters"
              subtitle="High-octane thrills on the big screen"
              icon="💥"
              movies={actionMovies}
              onTrailer={handleOpenTrailer}
              viewAllLink="/movies"
            />
          )}

          {/* ══════════ DRAMA & AWARD WINNERS ══════════ */}
          {dramaMovies.length > 0 && (
            <ScrollSection
              title="Drama & Award Winners"
              subtitle="Powerful stories that stay with you"
              icon="🏅"
              movies={dramaMovies}
              onTrailer={handleOpenTrailer}
              viewAllLink="/movies"
            />
          )}

          {/* ══════════ SCI-FI UNIVERSE ══════════ */}
          {scifiMovies.length > 0 && (
            <ScrollSection
              title="Sci-Fi Universe"
              subtitle="Beyond the limits of imagination"
              icon="🚀"
              movies={scifiMovies}
              onTrailer={handleOpenTrailer}
              viewAllLink="/movies"
            />
          )}

          {/* ══════════ COMING SOON ══════════ */}
          {upcoming.length > 0 && (
            <section className="mb-14">
              <div className="flex justify-between items-end mb-5">
                <div>
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <span className="w-1 h-7 bg-yellow-500 rounded-full inline-block mr-1" />
                    🗓️ Coming Soon
                  </h2>
                  <p className="text-gray-400 text-sm mt-1 pl-4">Mark your calendars for these upcoming releases</p>
                </div>
                <Link to="/movies" className="text-primary hover:text-red-400 font-semibold text-sm flex items-center gap-1 transition-colors">
                  See All →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {upcoming.map(movie => (
                  <div key={movie._id} className="group relative bg-[#181820] rounded-2xl overflow-hidden border border-gray-800/80 hover:border-yellow-500/40 transition-all duration-300 hover:shadow-xl hover:shadow-yellow-500/10">
                    <div className="relative h-40 overflow-hidden">
                      <img
                        src={movie.banner || movie.poster}
                        alt={movie.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => { e.target.src = FALLBACK_BANNER; }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#181820] to-transparent" />
                      <span className="absolute top-3 left-3 bg-yellow-500 text-black text-xs font-extrabold px-2.5 py-1 rounded-full uppercase">
                        Coming Soon
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-base text-white mb-1 group-hover:text-yellow-400 transition-colors">{movie.title}</h3>
                      <p className="text-gray-400 text-xs mb-2">{movie.genre?.slice(0, 2).join(' · ')}</p>
                      <div className="flex justify-between items-center text-xs text-gray-500 mb-3">
                        <span>🗓️ {new Date(movie.releaseDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        <span>{movie.duration} min</span>
                      </div>
                      <p className="text-gray-400 text-xs line-clamp-2 mb-4 leading-relaxed">{movie.description}</p>
                      <button
                        onClick={() => handleOpenTrailer(movie)}
                        className="w-full py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-lg border border-white/20 transition-colors cursor-pointer flex items-center justify-center gap-1"
                      >
                        ▶ Watch Trailer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ══════════ SPECIAL OFFERS BANNER ══════════ */}
          <section className="mb-14">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* BookMyShow style offer */}
              <div className="relative rounded-2xl overflow-hidden border border-gray-800 p-6 flex items-center gap-5 group cursor-pointer hover:border-primary/40 transition-all duration-300"
                style={{ background: 'linear-gradient(135deg, #1a0a0a 0%, #2d1010 100%)' }}>
                <div className="text-5xl">🎟️</div>
                <div>
                  <div className="text-primary font-extrabold text-xl mb-1">Book 2, Get 1 Free</div>
                  <div className="text-gray-300 text-sm">Use code <span className="bg-primary/20 text-primary font-bold px-2 py-0.5 rounded">TRIO</span> at checkout</div>
                  <div className="text-gray-500 text-xs mt-1">Valid on weekday bookings · T&C apply</div>
                </div>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-primary/20 text-8xl font-black select-none">%</div>
              </div>
              {/* Weekend special */}
              <div className="relative rounded-2xl overflow-hidden border border-gray-800 p-6 flex items-center gap-5 group cursor-pointer hover:border-blue-500/40 transition-all duration-300"
                style={{ background: 'linear-gradient(135deg, #0a0a1a 0%, #101030 100%)' }}>
                <div className="text-5xl">🌟</div>
                <div>
                  <div className="text-blue-400 font-extrabold text-xl mb-1">Weekend Premium Pass</div>
                  <div className="text-gray-300 text-sm">Get 20% off on premium seats + free popcorn</div>
                  <div className="text-gray-500 text-xs mt-1">Valid Sat & Sun · Limited seats</div>
                </div>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-500/10 text-8xl font-black select-none">★</div>
              </div>
            </div>
          </section>

          {/* ══════════ BOTTOM CTA ══════════ */}
          <section className="relative rounded-3xl overflow-hidden border border-gray-800 p-8 md:p-12 text-center"
            style={{ background: 'linear-gradient(135deg, #0F0F14 0%, #1a0a0a 50%, #0F0F14 100%)' }}>
            <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #E50914, transparent 70%)' }} />
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-3 relative">
              Your Cinema, Your Choice 🎬
            </h2>
            <p className="text-gray-400 text-lg mb-8 relative max-w-xl mx-auto">
              Book tickets, reserve the best seats and enjoy the ultimate movie experience
            </p>
            <div className="flex flex-wrap justify-center gap-4 relative">
              <Link to="/movies" className="bg-primary hover:bg-red-700 text-white font-bold py-3.5 px-10 rounded-xl transition-all duration-300 shadow-lg shadow-primary/30 hover:scale-105">
                Browse All Movies
              </Link>
              <Link to="/my-bookings" className="bg-white/10 hover:bg-white/20 text-white font-bold py-3.5 px-10 rounded-xl border border-white/20 transition-all duration-300 hover:scale-105">
                My Bookings
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default Home;
