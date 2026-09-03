import { useLocation, Link } from 'react-router-dom';

const BookingSuccess = () => {
  const location = useLocation();
  const booking = location.state?.booking;

  if (!booking) {
    return (
      <div className="text-center mt-20">
        <p className="text-xl text-secondary mb-4">No booking information found.</p>
        <Link to="/" className="text-primary hover:underline">Go back to Home</Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto text-center">
      {/* Success Animation */}
      <div className="mb-8">
        <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
          <span className="text-5xl">✓</span>
        </div>
        <h1 className="text-3xl font-bold text-green-400">Booking Confirmed!</h1>
        <p className="text-secondary mt-2">Your ticket has been booked successfully.</p>
      </div>

      {/* Ticket Card */}
      <div className="bg-card rounded-2xl border border-gray-800 overflow-hidden shadow-2xl">
        {/* Top */}
        <div className="bg-gradient-to-r from-primary to-red-700 p-6">
          <h2 className="text-2xl font-bold">{booking.movie?.title}</h2>
          <p className="text-white/70 text-sm mt-1">{booking.show?.screen?.theatre?.name}</p>
        </div>

        {/* Details */}
        <div className="p-6 space-y-4 text-left">
          <div className="flex justify-between">
            <div>
              <p className="text-secondary text-xs uppercase">Booking ID</p>
              <p className="font-bold text-primary">{booking.bookingReference}</p>
            </div>
            <div className="text-right">
              <p className="text-secondary text-xs uppercase">Status</p>
              <p className="font-bold text-green-400 uppercase">{booking.bookingStatus}</p>
            </div>
          </div>

          <div className="border-t border-gray-800 border-dashed pt-4 grid grid-cols-2 gap-4">
            <div>
              <p className="text-secondary text-xs uppercase">Date</p>
              <p className="font-medium">
                {booking.show?.showDate && new Date(booking.show.showDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
            <div>
              <p className="text-secondary text-xs uppercase">Time</p>
              <p className="font-medium">{booking.show?.startTime}</p>
            </div>
            <div>
              <p className="text-secondary text-xs uppercase">Screen</p>
              <p className="font-medium">{booking.show?.screen?.name}</p>
            </div>
            <div>
              <p className="text-secondary text-xs uppercase">Seats</p>
              <p className="font-bold text-primary">{booking.selectedSeats?.join(', ')}</p>
            </div>
          </div>

          <div className="border-t border-gray-800 border-dashed pt-4 flex justify-between items-center">
            <span className="text-secondary">Total Paid</span>
            <span className="text-2xl font-bold text-green-400">₹{booking.totalAmount}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 mt-8">
        <Link to="/my-bookings" className="flex-1 bg-card border border-gray-700 text-white py-3 rounded-xl font-medium hover:bg-gray-800 transition-colors">
          View My Bookings
        </Link>
        <Link to="/" className="flex-1 bg-primary hover:bg-red-700 text-white py-3 rounded-xl font-medium transition-colors">
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default BookingSuccess;
