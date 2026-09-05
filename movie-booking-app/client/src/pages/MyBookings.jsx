import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { API_BASE_URL } from '../config/api';

const FALLBACK_POSTER = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=600';

const MyBookings = () => {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/api/bookings/my-bookings`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setBookings(data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    if (user) fetchBookings();
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center my-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 border-l-4 border-primary pl-4">My Bookings</h1>

      {bookings.length === 0 ? (
        <div className="bg-card rounded-xl p-12 text-center border border-gray-800">
          <p className="text-4xl mb-4">🎬</p>
          <p className="text-xl text-secondary mb-4">No bookings yet!</p>
          <Link to="/" className="text-primary hover:underline font-medium">Browse Movies</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(booking => (
            <div key={booking._id} className="bg-card rounded-xl border border-gray-800 overflow-hidden hover:border-gray-700 transition-colors">
              <div className="flex flex-col sm:flex-row">
                {/* Poster */}
                <div className="sm:w-32 h-36 sm:h-auto flex-shrink-0 bg-gray-900">
                  <img
                    src={booking.movie?.poster || FALLBACK_POSTER}
                    alt={booking.movie?.title || 'Movie'}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = FALLBACK_POSTER;
                    }}
                  />
                </div>
                
                {/* Info */}
                <div className="flex-1 p-5">
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div>
                      <h3 className="text-lg font-bold">{booking.movie?.title || 'Movie'}</h3>
                      <p className="text-secondary text-sm mt-1">
                        {booking.show?.screen?.theatre?.name || 'Cinema'} • {booking.show?.screen?.name || 'Screen'}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      booking.bookingStatus === 'confirmed' ? 'bg-green-500/20 text-green-400' :
                      booking.bookingStatus === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {booking.bookingStatus}
                    </span>
                  </div>
                  
                  <div className="flex flex-wrap gap-x-6 gap-y-1 mt-3 text-sm">
                    <span className="text-secondary">
                      📅 {booking.show?.showDate && new Date(booking.show.showDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <span className="text-secondary">🕐 {booking.show?.startTime}</span>
                    <span className="text-secondary">💺 {booking.selectedSeats?.join(', ')}</span>
                  </div>

                  <div className="flex justify-between items-center mt-4 pt-2 border-t border-gray-800">
                    <span className="text-green-400 font-bold text-base">₹{booking.totalAmount}</span>
                    <span className="text-xs text-gray-500">ID: {booking.bookingReference}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
