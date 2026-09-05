import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { API_BASE_URL } from '../config/api';

const SeatSelection = () => {
  const { showId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [reserving, setReserving] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    const fetchSeats = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/api/shows/${showId}/seats`);
        setData(data);
      } catch (err) {
        setError('Failed to load seat layout.');
      }
      setLoading(false);
    };
    fetchSeats();
  }, [showId, user, navigate]);

  const toggleSeat = (seatNumber, status) => {
    if (status === 'booked') return;
    setSelectedSeats(prev =>
      prev.includes(seatNumber)
        ? prev.filter(s => s !== seatNumber)
        : [...prev, seatNumber]
    );
  };

  const handleProceed = async () => {
    if (selectedSeats.length === 0) return;
    setReserving(true);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/bookings/reserve`,
        { showId, seats: selectedSeats },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      // Navigate to booking summary with data
      navigate('/booking/summary', {
        state: {
          ...response.data,
          showId,
          movie: data.movie,
          show: data.show,
          screen: data.screen,
          theatre: data.theatre,
        }
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reserve seats.');
      setReserving(false);
    }
  };

  if (loading) return <div className="flex justify-center my-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div></div>;
  if (error) return <div className="text-center mt-10 text-red-500 text-xl">{error}</div>;
  if (!data) return null;

  const { movie, show, screen, theatre, seatLayout, ticketPrice } = data;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-card rounded-xl p-6 mb-6 border border-gray-800">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold">{movie.title}</h1>
            <p className="text-secondary text-sm mt-1">
              {theatre.name} • {screen.name} • {new Date(show.showDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} • {show.startTime}
            </p>
          </div>
          <div className="text-right">
            <p className="text-secondary text-sm">Ticket Price</p>
            <p className="text-xl font-bold text-green-400">₹{ticketPrice}</p>
          </div>
        </div>
      </div>

      {/* Screen Indicator */}
      <div className="text-center mb-8">
        <div className="w-3/4 mx-auto h-2 bg-gradient-to-r from-transparent via-primary to-transparent rounded-full mb-2 opacity-70"></div>
        <p className="text-secondary text-xs uppercase tracking-widest">Screen This Way</p>
      </div>

      {/* Seat Grid */}
      <div className="flex flex-col items-center gap-2 mb-8 overflow-x-auto">
        {seatLayout.map((row) => (
          <div key={row.rowLabel} className="flex items-center gap-1.5">
            <span className="w-6 text-xs text-secondary font-bold text-right mr-2">{row.rowLabel}</span>
            {row.seats.map((seat) => {
              const isSelected = selectedSeats.includes(seat.seatNumber);
              const isBooked = seat.status === 'booked';
              let btnClass = 'w-9 h-9 rounded-md text-[10px] font-bold transition-all duration-150 ';
              if (isBooked) {
                btnClass += 'bg-gray-700 text-gray-500 cursor-not-allowed';
              } else if (isSelected) {
                btnClass += 'bg-primary text-white shadow-lg shadow-primary/40 scale-105';
              } else {
                btnClass += 'bg-[#2a2a3a] text-gray-300 hover:bg-green-600 hover:text-white cursor-pointer';
              }
              return (
                <button
                  key={seat.seatNumber}
                  className={btnClass}
                  onClick={() => toggleSeat(seat.seatNumber, seat.status)}
                  disabled={isBooked}
                  title={isBooked ? 'Already Booked' : seat.seatNumber}
                >
                  {seat.seatNumber.slice(1)}
                </button>
              );
            })}
            <span className="w-6 text-xs text-secondary font-bold ml-2">{row.rowLabel}</span>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-8 mb-8 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-[#2a2a3a]"></div>
          <span className="text-secondary">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-primary"></div>
          <span className="text-secondary">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-gray-700"></div>
          <span className="text-secondary">Booked</span>
        </div>
      </div>

      {/* Summary Bar */}
      {selectedSeats.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-gray-700 p-4 z-50 shadow-2xl">
          <div className="max-w-4xl mx-auto flex justify-between items-center">
            <div>
              <p className="text-sm text-secondary">
                {selectedSeats.length} Seat{selectedSeats.length > 1 ? 's' : ''} Selected: <span className="text-white font-bold">{selectedSeats.join(', ')}</span>
              </p>
              <p className="text-xl font-bold text-green-400 mt-1">
                ₹{ticketPrice} × {selectedSeats.length} = ₹{ticketPrice * selectedSeats.length}
              </p>
            </div>
            <button
              onClick={handleProceed}
              disabled={reserving}
              className="bg-primary hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg transition-colors disabled:opacity-50"
            >
              {reserving ? 'Reserving...' : 'Proceed to Pay'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeatSelection;
