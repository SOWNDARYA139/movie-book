import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config/api';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [tab, setTab] = useState('overview'); // overview, movies, shows, bookings
  const [stats, setStats] = useState({ totalMovies: 0, totalBookings: 0, confirmedBookings: 0, totalRevenue: 0, totalUsers: 0 });
  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [shows, setShows] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showMovieModal, setShowMovieModal] = useState(false);
  const [showShowModal, setShowShowModal] = useState(false);
  const [newMovie, setNewMovie] = useState({
    title: '', description: '', poster: '', banner: '', genre: 'Action, Sci-Fi', language: 'English, Hindi',
    duration: 120, releaseDate: new Date().toISOString().split('T')[0], rating: 8.0, cast: 'Lead Actor', director: 'Director Name', status: 'now_showing'
  });
  const [newShow, setNewShow] = useState({
    movieId: '', theatreId: '', screenId: '', showDate: new Date().toISOString().split('T')[0], startTime: '06:00 PM', endTime: '08:30 PM', ticketPrice: 200
  });
  const [screensForSelectedTheatre, setScreensForSelectedTheatre] = useState([]);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchAdminData();
  }, [user]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const [moviesRes, showsRes, bookingsRes, theatresRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/movies`),
        axios.get(`${API_BASE_URL}/api/shows/all`, config).catch(() => ({ data: [] })),
        axios.get(`${API_BASE_URL}/api/bookings/admin/all`, config).catch(() => ({ data: [] })),
        axios.get(`${API_BASE_URL}/api/shows/theatres/all`, config).catch(() => ({ data: [] }))
      ]);

      setMovies(moviesRes.data);
      setShows(showsRes.data);
      setBookings(bookingsRes.data);
      setTheatres(theatresRes.data);

      const totalRevenue = bookingsRes.data
        .filter(b => b.paymentStatus === 'paid' || b.bookingStatus === 'confirmed')
        .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

      setStats({
        totalMovies: moviesRes.data.length,
        totalBookings: bookingsRes.data.length,
        confirmedBookings: bookingsRes.data.filter(b => b.bookingStatus === 'confirmed').length,
        totalRevenue,
        totalUsers: 12, // demo metric
      });
    } catch (err) {
      console.error('Error fetching admin data', err);
    }
    setLoading(false);
  };

  const handleAddMovie = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newMovie,
        genre: newMovie.genre.split(',').map(s => s.trim()),
        language: newMovie.language.split(',').map(s => s.trim()),
        cast: newMovie.cast.split(',').map(s => s.trim()),
        duration: Number(newMovie.duration),
        rating: Number(newMovie.rating),
      };
      await axios.post(`${API_BASE_URL}/api/movies`, payload, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setShowMovieModal(false);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding movie');
    }
  };

  const handleDeleteMovie = async (id) => {
    if (!window.confirm('Are you sure you want to delete this movie?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/movies/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchAdminData();
    } catch (err) {
      alert('Error deleting movie');
    }
  };

  const handleTheatreSelect = (theatreId) => {
    const th = theatres.find(t => t._id === theatreId);
    setNewShow({ ...newShow, theatreId, screenId: th?.screens?.[0]?._id || '' });
    setScreensForSelectedTheatre(th?.screens || []);
  };

  const handleAddShow = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/api/shows`, newShow, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setShowShowModal(false);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding show');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center my-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold border-l-4 border-primary pl-4">Admin Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Manage movies, theatre screens, shows, and view platform bookings</p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setShowMovieModal(true)}
            className="bg-primary hover:bg-red-700 text-white font-bold py-2.5 px-5 rounded-xl text-sm transition-colors flex items-center gap-2 shadow-lg shadow-primary/20"
          >
            <span>+</span> Add Movie
          </button>
          <button
            onClick={() => {
              if (theatres.length > 0) handleTheatreSelect(theatres[0]._id);
              if (movies.length > 0) setNewShow(s => ({ ...s, movieId: movies[0]._id }));
              setShowShowModal(true);
            }}
            className="bg-[#20202a] hover:bg-gray-700 text-white font-bold py-2.5 px-5 rounded-xl text-sm border border-gray-700 transition-colors flex items-center gap-2"
          >
            <span>+</span> Create Show
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800 mb-8 gap-6 text-sm font-medium">
        {[
          { id: 'overview', label: '📊 Overview' },
          { id: 'movies', label: `🎬 Movies (${movies.length})` },
          { id: 'shows', label: `🎥 Shows (${shows.length})` },
          { id: 'bookings', label: `🎟️ All Bookings (${bookings.length})` }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`pb-4 px-2 transition-colors relative ${tab === t.id ? 'text-primary font-bold' : 'text-gray-400 hover:text-white'}`}
          >
            {t.label}
            {tab === t.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <div className="bg-[#181820] p-6 rounded-2xl border border-gray-800">
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Total Revenue</p>
              <h2 className="text-3xl font-extrabold text-green-400 mt-2">₹{stats.totalRevenue.toLocaleString()}</h2>
              <p className="text-xs text-gray-500 mt-1">From confirmed payments</p>
            </div>
            <div className="bg-[#181820] p-6 rounded-2xl border border-gray-800">
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Total Bookings</p>
              <h2 className="text-3xl font-extrabold text-white mt-2">{stats.totalBookings}</h2>
              <p className="text-xs text-green-400 mt-1">✓ {stats.confirmedBookings} Confirmed</p>
            </div>
            <div className="bg-[#181820] p-6 rounded-2xl border border-gray-800">
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Live Movies</p>
              <h2 className="text-3xl font-extrabold text-primary mt-2">{stats.totalMovies}</h2>
              <p className="text-xs text-gray-500 mt-1">In database catalog</p>
            </div>
            <div className="bg-[#181820] p-6 rounded-2xl border border-gray-800">
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Registered Theatres</p>
              <h2 className="text-3xl font-extrabold text-blue-400 mt-2">{theatres.length || 2}</h2>
              <p className="text-xs text-gray-500 mt-1">Across multiple locations</p>
            </div>
          </div>

          {/* Recent Bookings in Overview */}
          <div className="bg-[#181820] rounded-2xl border border-gray-800 p-6">
            <h3 className="text-lg font-bold mb-4">Recent Ticket Bookings</h3>
            {bookings.length === 0 ? (
              <p className="text-gray-400 text-sm">No bookings recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-gray-500 border-b border-gray-800">
                      <th className="pb-3">Reference</th>
                      <th className="pb-3">Movie</th>
                      <th className="pb-3">User</th>
                      <th className="pb-3">Seats</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/60">
                    {bookings.slice(0, 5).map(b => (
                      <tr key={b._id} className="hover:bg-gray-800/30">
                        <td className="py-3 font-mono font-bold text-primary">{b.bookingReference}</td>
                        <td className="py-3 font-medium text-white">{b.movie?.title || 'Movie'}</td>
                        <td className="py-3 text-gray-400">{b.user?.name || 'Customer'}</td>
                        <td className="py-3 text-gray-300 font-semibold">{b.selectedSeats?.join(', ')}</td>
                        <td className="py-3 font-bold text-green-400">₹{b.totalAmount}</td>
                        <td className="py-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${b.bookingStatus === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                            {b.bookingStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MOVIES TAB */}
      {tab === 'movies' && (
        <div className="bg-[#181820] rounded-2xl border border-gray-800 p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold">Movies Catalog</h3>
            <button onClick={() => setShowMovieModal(true)} className="bg-primary px-4 py-2 rounded-lg text-xs font-bold text-white hover:bg-red-700">
              + Add Movie
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-gray-800">
                  <th className="pb-3">Poster</th>
                  <th className="pb-3">Title</th>
                  <th className="pb-3">Genre</th>
                  <th className="pb-3">Duration</th>
                  <th className="pb-3">Rating</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {movies.map(m => (
                  <tr key={m._id} className="hover:bg-gray-800/30">
                    <td className="py-3">
                      <img src={m.poster} alt={m.title} className="w-10 h-14 object-cover rounded" />
                    </td>
                    <td className="py-3 font-bold text-white">{m.title}</td>
                    <td className="py-3 text-gray-400">{m.genre?.join(', ')}</td>
                    <td className="py-3 text-gray-400">{m.duration} mins</td>
                    <td className="py-3 text-yellow-400 font-bold">⭐ {m.rating}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${m.status === 'now_showing' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button onClick={() => handleDeleteMovie(m._id)} className="text-red-400 hover:text-red-300 text-xs font-bold px-3 py-1.5 rounded bg-red-500/10 hover:bg-red-500/20">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SHOWS TAB */}
      {tab === 'shows' && (
        <div className="bg-[#181820] rounded-2xl border border-gray-800 p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold">Scheduled Shows</h3>
            <button onClick={() => setShowShowModal(true)} className="bg-primary px-4 py-2 rounded-lg text-xs font-bold text-white hover:bg-red-700">
              + Create Show
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-gray-800">
                  <th className="pb-3">Movie</th>
                  <th className="pb-3">Theatre & Screen</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Timing</th>
                  <th className="pb-3">Ticket Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {shows.map(s => (
                  <tr key={s._id} className="hover:bg-gray-800/30">
                    <td className="py-3 font-bold text-white">{s.movie?.title || 'Movie'}</td>
                    <td className="py-3 text-gray-400">{s.screen?.theatre?.name || 'Theatre'} • {s.screen?.name || 'Screen'}</td>
                    <td className="py-3 text-gray-300">{new Date(s.showDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                    <td className="py-3 text-white font-medium">{s.startTime} - {s.endTime}</td>
                    <td className="py-3 font-bold text-green-400">₹{s.ticketPrice}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BOOKINGS TAB */}
      {tab === 'bookings' && (
        <div className="bg-[#181820] rounded-2xl border border-gray-800 p-6">
          <h3 className="text-lg font-bold mb-6">All Customer Bookings</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-gray-800">
                  <th className="pb-3">Reference ID</th>
                  <th className="pb-3">Movie</th>
                  <th className="pb-3">Show Details</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Seats</th>
                  <th className="pb-3">Total Paid</th>
                  <th className="pb-3">Booking Status</th>
                  <th className="pb-3">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {bookings.map(b => (
                  <tr key={b._id} className="hover:bg-gray-800/30">
                    <td className="py-3 font-mono font-bold text-primary">{b.bookingReference}</td>
                    <td className="py-3 font-bold text-white">{b.movie?.title || 'Movie'}</td>
                    <td className="py-3 text-gray-400 text-xs">
                      {b.show?.screen?.theatre?.name} • {b.show?.startTime}
                    </td>
                    <td className="py-3 text-gray-300">{b.user?.name || b.user?.email || 'Customer'}</td>
                    <td className="py-3 font-semibold text-white">{b.selectedSeats?.join(', ')}</td>
                    <td className="py-3 font-bold text-green-400">₹{b.totalAmount}</td>
                    <td className="py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${b.bookingStatus === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                        {b.bookingStatus}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${b.paymentStatus === 'paid' ? 'text-green-400' : 'text-yellow-400'}`}>
                        {b.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD MOVIE MODAL */}
      {showMovieModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#181820] border border-gray-700 rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Add New Movie</h2>
              <button onClick={() => setShowMovieModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddMovie} className="space-y-4 text-sm">
              <div>
                <label className="block text-gray-400 mb-1">Movie Title</label>
                <input
                  type="text"
                  required
                  value={newMovie.title}
                  onChange={e => setNewMovie({ ...newMovie, title: e.target.value })}
                  className="w-full bg-[#20202a] border border-gray-700 p-2.5 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Description</label>
                <textarea
                  required
                  rows="3"
                  value={newMovie.description}
                  onChange={e => setNewMovie({ ...newMovie, description: e.target.value })}
                  className="w-full bg-[#20202a] border border-gray-700 p-2.5 rounded-lg text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 mb-1">Poster URL</label>
                  <input
                    type="url"
                    required
                    value={newMovie.poster}
                    onChange={e => setNewMovie({ ...newMovie, poster: e.target.value })}
                    className="w-full bg-[#20202a] border border-gray-700 p-2.5 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Banner URL</label>
                  <input
                    type="url"
                    value={newMovie.banner}
                    onChange={e => setNewMovie({ ...newMovie, banner: e.target.value })}
                    className="w-full bg-[#20202a] border border-gray-700 p-2.5 rounded-lg text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-gray-400 mb-1">Genre (comma separated)</label>
                  <input
                    type="text"
                    value={newMovie.genre}
                    onChange={e => setNewMovie({ ...newMovie, genre: e.target.value })}
                    className="w-full bg-[#20202a] border border-gray-700 p-2.5 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Language</label>
                  <input
                    type="text"
                    value={newMovie.language}
                    onChange={e => setNewMovie({ ...newMovie, language: e.target.value })}
                    className="w-full bg-[#20202a] border border-gray-700 p-2.5 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Duration (mins)</label>
                  <input
                    type="number"
                    value={newMovie.duration}
                    onChange={e => setNewMovie({ ...newMovie, duration: e.target.value })}
                    className="w-full bg-[#20202a] border border-gray-700 p-2.5 rounded-lg text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-gray-400 mb-1">Rating (0-10)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newMovie.rating}
                    onChange={e => setNewMovie({ ...newMovie, rating: e.target.value })}
                    className="w-full bg-[#20202a] border border-gray-700 p-2.5 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Status</label>
                  <select
                    value={newMovie.status}
                    onChange={e => setNewMovie({ ...newMovie, status: e.target.value })}
                    className="w-full bg-[#20202a] border border-gray-700 p-2.5 rounded-lg text-white"
                  >
                    <option value="now_showing">Now Showing</option>
                    <option value="upcoming">Upcoming</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Release Date</label>
                  <input
                    type="date"
                    value={newMovie.releaseDate}
                    onChange={e => setNewMovie({ ...newMovie, releaseDate: e.target.value })}
                    className="w-full bg-[#20202a] border border-gray-700 p-2.5 rounded-lg text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-800">
                <button type="button" onClick={() => setShowMovieModal(false)} className="px-4 py-2 rounded-lg text-gray-400 hover:text-white">
                  Cancel
                </button>
                <button type="submit" className="bg-primary hover:bg-red-700 text-white font-bold px-6 py-2 rounded-lg">
                  Save Movie
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE SHOW MODAL */}
      {showShowModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#181820] border border-gray-700 rounded-2xl max-w-lg w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Schedule New Show</h2>
              <button onClick={() => setShowShowModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddShow} className="space-y-4 text-sm">
              <div>
                <label className="block text-gray-400 mb-1">Select Movie</label>
                <select
                  value={newShow.movieId}
                  onChange={e => setNewShow({ ...newShow, movieId: e.target.value })}
                  required
                  className="w-full bg-[#20202a] border border-gray-700 p-2.5 rounded-lg text-white"
                >
                  <option value="">-- Choose Movie --</option>
                  {movies.map(m => (
                    <option key={m._id} value={m._id}>{m.title}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 mb-1">Select Theatre</label>
                  <select
                    value={newShow.theatreId}
                    onChange={e => handleTheatreSelect(e.target.value)}
                    required
                    className="w-full bg-[#20202a] border border-gray-700 p-2.5 rounded-lg text-white"
                  >
                    <option value="">-- Choose Theatre --</option>
                    {theatres.map(t => (
                      <option key={t._id} value={t._id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Select Screen</label>
                  <select
                    value={newShow.screenId}
                    onChange={e => setNewShow({ ...newShow, screenId: e.target.value })}
                    required
                    className="w-full bg-[#20202a] border border-gray-700 p-2.5 rounded-lg text-white"
                  >
                    <option value="">-- Choose Screen --</option>
                    {screensForSelectedTheatre.map(sc => (
                      <option key={sc._id} value={sc._id}>{sc.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Show Date</label>
                  <input
                    type="date"
                    required
                    value={newShow.showDate}
                    onChange={e => setNewShow({ ...newShow, showDate: e.target.value })}
                    className="w-full bg-[#20202a] border border-gray-700 p-2 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Start Time</label>
                  <input
                    type="text"
                    required
                    placeholder="07:30 PM"
                    value={newShow.startTime}
                    onChange={e => setNewShow({ ...newShow, startTime: e.target.value })}
                    className="w-full bg-[#20202a] border border-gray-700 p-2 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">End Time</label>
                  <input
                    type="text"
                    required
                    placeholder="10:00 PM"
                    value={newShow.endTime}
                    onChange={e => setNewShow({ ...newShow, endTime: e.target.value })}
                    className="w-full bg-[#20202a] border border-gray-700 p-2 rounded-lg text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Ticket Price (₹)</label>
                <input
                  type="number"
                  required
                  value={newShow.ticketPrice}
                  onChange={e => setNewShow({ ...newShow, ticketPrice: e.target.value })}
                  className="w-full bg-[#20202a] border border-gray-700 p-2.5 rounded-lg text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-800">
                <button type="button" onClick={() => setShowShowModal(false)} className="px-4 py-2 rounded-lg text-gray-400 hover:text-white">
                  Cancel
                </button>
                <button type="submit" className="bg-primary hover:bg-red-700 text-white font-bold px-6 py-2 rounded-lg">
                  Schedule Show
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
