import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import TrailerModal from '../components/TrailerModal';
import { API_BASE_URL } from '../config/api';

const FALLBACK_POSTER = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=500';

const Movies = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [trailerModal, setTrailerModal] = useState({ isOpen: false, url: '', title: '' });

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/api/movies`);
        setMovies(data);
      } catch (err) {
        console.error('Failed to fetch movies', err);
      }
      setLoading(false);
    };
    fetchMovies();
  }, []);

  const genres = ['All', 'Action', 'Sci-Fi', 'Adventure', 'Drama', 'Thriller', 'Biography', 'Fantasy'];
  const languages = ['All', 'English', 'Hindi', 'Tamil', 'Telugu'];

  const filteredMovies = movies.filter(movie => {
    const matchesSearch = movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (movie.cast && movie.cast.some(c => c.toLowerCase().includes(searchQuery.toLowerCase())));
    const matchesGenre = selectedGenre === 'All' || (movie.genre && movie.genre.includes(selectedGenre));
    const matchesLanguage = selectedLanguage === 'All' || (movie.language && movie.language.includes(selectedLanguage));
    const matchesStatus = statusFilter === 'all' || movie.status === statusFilter;
    return matchesSearch && matchesGenre && matchesLanguage && matchesStatus;
  });

  const handleOpenTrailer = (movie, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (movie) {
      setTrailerModal({
        isOpen: true,
        url: movie.trailerUrl || 'https://www.youtube.com/embed/YoHD9XEInc0',
        title: movie.title,
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Trailer Modal */}
      <TrailerModal 
        isOpen={trailerModal.isOpen}
        onClose={() => setTrailerModal({ isOpen: false, url: '', title: '' })}
        trailerUrl={trailerModal.url}
        movieTitle={trailerModal.title}
      />

      {/* Header & Filter Controls */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold border-l-4 border-primary pl-4 mb-6">Explore Movies</h1>

        {/* Search Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Search movies by title, actor, or genre..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#181820] text-white px-5 py-3.5 rounded-xl border border-gray-800 focus:outline-none focus:border-primary transition-colors pl-12"
            />
            <span className="absolute left-4 top-3.5 text-gray-500 text-lg">🔍</span>
          </div>

          {/* Status Switcher */}
          <div className="flex bg-[#181820] p-1 rounded-xl border border-gray-800">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${statusFilter === 'all' ? 'bg-primary text-white' : 'text-gray-400 hover:text-white'}`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter('now_showing')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${statusFilter === 'now_showing' ? 'bg-primary text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Now Showing
            </button>
            <button
              onClick={() => setStatusFilter('upcoming')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${statusFilter === 'upcoming' ? 'bg-primary text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Upcoming
            </button>
          </div>
        </div>

        {/* Genre & Language Filter Chips */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-sm">
            <span className="text-gray-500 font-semibold uppercase text-xs mr-2">Genre:</span>
            {genres.map(g => (
              <button
                key={g}
                onClick={() => setSelectedGenre(g)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${selectedGenre === g ? 'bg-primary text-white' : 'bg-[#181820] text-gray-400 hover:bg-gray-800 border border-gray-800'}`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-sm">
            <span className="text-gray-500 font-semibold uppercase text-xs mr-2">Language:</span>
            {languages.map(l => (
              <button
                key={l}
                onClick={() => setSelectedLanguage(l)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${selectedLanguage === l ? 'bg-primary text-white' : 'bg-[#181820] text-gray-400 hover:bg-gray-800 border border-gray-800'}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Movies Grid */}
      {loading ? (
        <div className="flex justify-center my-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : filteredMovies.length === 0 ? (
        <div className="bg-[#181820] rounded-2xl p-12 text-center border border-gray-800">
          <p className="text-4xl mb-4">🎬</p>
          <h3 className="text-xl font-bold mb-2">No Movies Found</h3>
          <p className="text-gray-400 text-sm">Try adjusting your search query or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {filteredMovies.map(movie => (
            <div
              key={movie._id}
              className="group bg-[#181820] rounded-2xl overflow-hidden border border-gray-800/80 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 flex flex-col"
            >
              <div className="relative aspect-[2/3] overflow-hidden bg-gray-900">
                <img
                  src={movie.poster}
                  alt={movie.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => { 
                    e.target.onerror = null;
                    e.target.src = FALLBACK_POSTER; 
                  }}
                />
                <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-md px-2 py-1 rounded-md text-xs font-bold flex items-center gap-1 text-yellow-400 border border-white/10">
                  ⭐ {movie.rating > 0 ? movie.rating : 'N/A'}
                </div>
                {movie.status === 'upcoming' && (
                  <div className="absolute top-2 left-2 bg-yellow-500/90 text-black text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider shadow">
                    Upcoming
                  </div>
                )}
                
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-3 gap-2">
                  <button
                    onClick={(e) => handleOpenTrailer(movie, e)}
                    className="w-full py-1.5 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-[11px] font-bold rounded-lg border border-white/30 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>▶</span> Watch Trailer
                  </button>
                  <Link
                    to={`/movies/${movie._id}`}
                    className="w-full py-1.5 bg-primary hover:bg-red-700 text-white text-center font-bold text-[11px] rounded-lg uppercase tracking-wider shadow-lg transition-colors block"
                  >
                    {movie.status === 'upcoming' ? 'View Details' : 'Book Tickets'}
                  </Link>
                </div>
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <div>
                  <Link to={`/movies/${movie._id}`}>
                    <h3 className="font-bold text-sm text-white truncate hover:text-primary transition-colors" title={movie.title}>
                      {movie.title}
                    </h3>
                  </Link>
                  <p className="text-gray-400 text-xs mt-1 truncate">
                    {movie.genre?.join(', ')}
                  </p>
                </div>
                <div className="flex justify-between items-center text-[11px] text-gray-500 mt-3 pt-2 border-t border-gray-800">
                  <span>{movie.duration} mins</span>
                  <span className="text-gray-400 font-medium">{movie.language?.[0]}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Movies;
