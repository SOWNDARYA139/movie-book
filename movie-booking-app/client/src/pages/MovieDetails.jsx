import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import TrailerModal from '../components/TrailerModal';
import { API_BASE_URL } from '../config/api';

const FALLBACK_POSTER = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=600';
const FALLBACK_BANNER = 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=1920';

const MovieDetails = () => {
  const { movieId } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [theatreShows, setTheatreShows] = useState([]);
  const [showsLoading, setShowsLoading] = useState(false);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);

  // Generate next 5 dates
  const generateDates = () => {
    const dates = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (let i = 0; i < 5; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      dates.push({
        label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : `${dayNames[d.getDay()]}, ${d.getDate()} ${monthNames[d.getMonth()]}`,
        value: d.toISOString().split('T')[0],
      });
    }
    return dates;
  };

  const dates = generateDates();
  const [selectedDate, setSelectedDate] = useState(dates[0].value);

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/api/movies/${movieId}`);
        setMovie(data);
      } catch (err) {
        setError('Failed to fetch movie details.');
      }
      setLoading(false);
    };
    fetchMovie();
  }, [movieId]);

  useEffect(() => {
    const fetchShows = async () => {
      setShowsLoading(true);
      try {
        const { data } = await axios.get(`${API_BASE_URL}/api/shows/movie/${movieId}?date=${selectedDate}`);
        setTheatreShows(data);
      } catch (err) {
        setTheatreShows([]);
      }
      setShowsLoading(false);
    };
    if (movieId) fetchShows();
  }, [movieId, selectedDate]);

  if (loading) return <div className="flex justify-center my-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div></div>;
  if (error || !movie) return <div className="text-center mt-10 text-xl text-red-500">{error || 'Movie not found'}</div>;

  return (
    <div>
      {/* Trailer Modal */}
      <TrailerModal 
        isOpen={isTrailerOpen}
        onClose={() => setIsTrailerOpen(false)}
        trailerUrl={movie.trailerUrl || 'https://www.youtube.com/embed/YoHD9XEInc0'}
        movieTitle={movie.title}
      />

      {/* Movie Header */}
      <div className="relative rounded-3xl overflow-hidden mb-10 border border-gray-800 shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/30 z-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent z-10" />
        <img 
          src={movie.banner || movie.poster || FALLBACK_BANNER} 
          alt={movie.title} 
          className="absolute inset-0 w-full h-full object-cover opacity-35" 
          onError={(e) => { e.target.src = FALLBACK_BANNER; }}
        />
        
        <div className="relative p-6 md:p-10 z-20 flex flex-col md:flex-row gap-8 items-start md:items-end w-full">
          <div className="relative group">
            <img 
              src={movie.poster} 
              alt={movie.title} 
              className="w-44 md:w-56 rounded-2xl shadow-2xl border-2 border-gray-700/80 object-cover aspect-[2/3]" 
              onError={(e) => { 
                e.target.onerror = null;
                e.target.src = FALLBACK_POSTER; 
              }}
            />
            <button 
              onClick={() => setIsTrailerOpen(true)}
              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center gap-2 text-white font-bold text-sm cursor-pointer"
            >
              <span className="bg-primary p-3 rounded-full shadow-lg">▶</span>
            </button>
          </div>

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="bg-primary/90 text-white text-xs font-bold px-3 py-1 rounded-full uppercase">
                {movie.status === 'upcoming' ? 'Coming Soon' : 'Now In Cinemas'}
              </span>
              {movie.rating > 0 && (
                <span className="bg-black/60 backdrop-blur-md text-yellow-400 text-xs font-bold px-3 py-1 rounded-full border border-yellow-500/30 flex items-center gap-1">
                  ⭐ {movie.rating}/10
                </span>
              )}
            </div>

            <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-3 tracking-tight">{movie.title}</h1>
            
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-300 mb-4">
              <span className="bg-gray-800 px-2.5 py-0.5 rounded text-xs text-gray-300 font-medium">{movie.duration} mins</span>
              <span>•</span>
              <span className="text-gray-300">{movie.genre?.join(', ')}</span>
              <span>•</span>
              <span className="text-gray-300">{movie.language?.join(', ')}</span>
            </div>

            {movie.cast && movie.cast.length > 0 && (
              <p className="text-gray-400 text-sm mb-1.5"><span className="text-gray-500 font-medium">Cast:</span> {movie.cast.join(', ')}</p>
            )}
            {movie.director && (
              <p className="text-gray-400 text-sm mb-4"><span className="text-gray-500 font-medium">Director:</span> {movie.director}</p>
            )}
            <p className="text-gray-300 max-w-3xl text-sm md:text-base leading-relaxed mb-6">{movie.description}</p>

            <button 
              onClick={() => setIsTrailerOpen(true)}
              className="bg-[#1e1e28] hover:bg-[#282836] text-white font-semibold py-2.5 px-6 rounded-xl border border-gray-700 transition-all flex items-center gap-2 text-sm shadow-md cursor-pointer"
            >
              <span className="text-primary font-bold">▶</span>
              <span>Watch Official Trailer</span>
            </button>
          </div>
        </div>
      </div>

      {movie.status === 'upcoming' ? (
        <div className="bg-card border border-yellow-600/30 rounded-2xl p-10 text-center max-w-2xl mx-auto shadow-xl">
          <p className="text-3xl mb-2">🗓️</p>
          <p className="text-yellow-400 text-xl font-bold mb-2">Coming Soon to Cinemas</p>
          <p className="text-gray-400 text-sm leading-relaxed">
            Advance ticket bookings will open soon! Expected release date:{' '}
            <span className="text-white font-medium">
              {new Date(movie.releaseDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </p>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold mb-6 border-l-4 border-primary pl-3">Select Date & Showtimes</h2>
          
          {/* Date Selector */}
          <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
            {dates.map(date => (
              <button
                key={date.value}
                onClick={() => setSelectedDate(date.value)}
                className={`px-6 py-3 rounded-xl whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  selectedDate === date.value 
                  ? 'bg-primary text-white font-bold shadow-lg shadow-primary/30' 
                  : 'bg-card text-secondary hover:bg-gray-800 border border-gray-800'
                }`}
              >
                {date.label}
              </button>
            ))}
          </div>

          {/* Theatre & Show List */}
          {showsLoading ? (
            <div className="flex justify-center my-10">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : theatreShows.length === 0 ? (
            <div className="bg-card rounded-2xl p-10 text-center border border-gray-800">
              <p className="text-secondary text-base">No shows scheduled for this selected date.</p>
            </div>
          ) : (
            <div className="bg-card rounded-2xl border border-gray-800 divide-y divide-gray-800/80 shadow-xl overflow-hidden">
              {theatreShows.map((item, idx) => (
                <div key={idx} className="flex flex-col md:flex-row items-start md:items-center p-6 gap-6">
                  <div className="w-full md:w-1/3">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <span>📍</span> {item.theatre.name}
                    </h3>
                    <p className="text-secondary text-xs mt-1">{item.theatre.location}</p>
                  </div>
                  <div className="w-full md:w-2/3 flex flex-wrap gap-3">
                    {item.shows.map(show => (
                      <Link
                        key={show._id}
                        to={`/shows/${show._id}/seats`}
                        className="group px-5 py-3 border border-emerald-500/40 bg-emerald-500/5 hover:bg-emerald-500/20 text-emerald-400 rounded-xl transition-all duration-200 text-sm font-medium hover:border-emerald-500 shadow-sm"
                      >
                        <div className="font-bold text-base text-white group-hover:text-emerald-300">{show.startTime}</div>
                        <div className="text-[11px] text-gray-400 mt-0.5">{show.screen.name} • <span className="text-emerald-400 font-semibold">₹{show.ticketPrice}</span></div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MovieDetails;
