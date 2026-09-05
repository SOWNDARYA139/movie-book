import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { API_BASE_URL } from '../config/api';

const BookingSummary = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [showMockModal, setShowMockModal] = useState(false);
  const [pendingOrderData, setPendingOrderData] = useState(null);

  const summaryData = location.state;

  if (!summaryData) {
    return (
      <div className="text-center mt-20">
        <p className="text-xl text-secondary mb-4">No booking data found.</p>
        <Link to="/" className="text-primary hover:underline">Go back to Home</Link>
      </div>
    );
  }

  const { reservedSeats, ticketPrice, totalAmount, convenienceFee, grandTotal, showId, movie, show, screen, theatre } = summaryData;

  const handlePayment = async () => {
    setProcessing(true);
    setError('');
    try {
      // 1. Create Razorpay order
      const { data: orderData } = await axios.post(
        `${API_BASE_URL}/api/payments/create-order`,
        { showId, seats: reservedSeats },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );

      setPendingOrderData(orderData);

      // If Razorpay keys are placeholder/mock, use smooth mock checkout modal
      if (orderData.isMock || !window.Razorpay || orderData.key.includes('placeholder')) {
        setShowMockModal(true);
        setProcessing(false);
        return;
      }

      // 2. Real Razorpay Checkout
      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'MovieTickets',
        description: `${movie.title} - ${reservedSeats.join(', ')}`,
        order_id: orderData.orderId,
        handler: async function (response) {
          try {
            const { data: verifyData } = await axios.post(
              `${API_BASE_URL}/api/payments/verify`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingId: orderData.bookingId,
              },
              { headers: { Authorization: `Bearer ${user.token}` } }
            );
            navigate('/booking/success', { state: { booking: verifyData.booking } });
          } catch (err) {
            setError('Payment verification failed. Please contact support.');
            setProcessing(false);
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.phone || '9999999999',
        },
        theme: { color: '#E50914' },
        modal: {
          ondismiss: function () {
            setProcessing(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function () {
        setError('Payment was cancelled or failed.');
        setProcessing(false);
      });
      razorpay.open();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initiate payment.');
      setProcessing(false);
    }
  };

  const handleConfirmMockPayment = async (simulateSuccess = true) => {
    setProcessing(true);
    setShowMockModal(false);
    try {
      if (!simulateSuccess) {
        setError('Payment was cancelled.');
        setProcessing(false);
        return;
      }

      const { data: verifyData } = await axios.post(
        `${API_BASE_URL}/api/payments/verify`,
        {
          razorpay_order_id: pendingOrderData.orderId,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
          razorpay_signature: 'mock_signature',
          bookingId: pendingOrderData.bookingId,
          isMock: true,
        },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );

      navigate('/booking/success', { state: { booking: verifyData.booking } });
    } catch (err) {
      setError(err.response?.data?.message || 'Payment verification failed.');
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-center border-b border-gray-800 pb-4">Booking Summary</h1>

      <div className="bg-[#181820] rounded-2xl border border-gray-800 overflow-hidden shadow-xl">
        {/* Movie Info */}
        <div className="flex items-center gap-4 p-6 border-b border-gray-800">
          <img
            src={movie.poster || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=600'}
            alt={movie.title}
            className="w-20 h-28 rounded-lg object-cover shadow-md bg-gray-900"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=600';
            }}
          />
          <div>
            <h2 className="text-xl font-bold">{movie.title}</h2>
            <p className="text-gray-400 text-sm mt-1">{theatre.name} • {screen.name}</p>
            <p className="text-gray-400 text-sm">
              {new Date(show.showDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            <p className="text-white font-medium mt-1">🕐 {show.startTime} - {show.endTime}</p>
          </div>
        </div>

        {/* Seats */}
        <div className="p-6 border-b border-gray-800">
          <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-3">Selected Seats</p>
          <div className="flex flex-wrap gap-2">
            {reservedSeats.map(seat => (
              <span key={seat} className="bg-primary/20 text-primary border border-primary/30 px-3.5 py-1 rounded-lg text-sm font-bold">
                {seat}
              </span>
            ))}
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="p-6 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Ticket Price (₹{ticketPrice} × {reservedSeats.length})</span>
            <span className="text-white font-medium">₹{totalAmount}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Convenience Fee (5%)</span>
            <span className="text-white font-medium">₹{convenienceFee}</span>
          </div>
          <div className="border-t border-gray-800 pt-3 flex justify-between text-lg font-bold">
            <span className="text-white">Total Amount</span>
            <span className="text-green-400">₹{grandTotal}</span>
          </div>
        </div>
      </div>

      {error && <div className="bg-red-900/40 border border-red-500 text-red-200 p-3.5 rounded-xl mt-4 text-center text-sm">{error}</div>}

      <button
        onClick={handlePayment}
        disabled={processing}
        className="w-full mt-6 bg-primary hover:bg-red-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-primary/25 text-lg disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {processing ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            Processing Payment...
          </>
        ) : (
          `Proceed to Pay ₹${grandTotal}`
        )}
      </button>

      <p className="text-center text-xs text-gray-500 mt-4">
        🔒 Integrated with Razorpay Gateway & Instant Email Confirmation
      </p>

      {/* Mock Payment Modal for Seamless Testing */}
      {showMockModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#181820] border border-gray-700 rounded-2xl max-w-md w-full p-6 text-center shadow-2xl">
            <div className="w-14 h-14 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
              💳
            </div>
            <h3 className="text-xl font-bold mb-2">Razorpay Gateway Test Mode</h3>
            <p className="text-gray-400 text-sm mb-6">
              You are running with test environment settings. Simulating payment of <span className="text-green-400 font-bold">₹{grandTotal}</span> for seats {reservedSeats.join(', ')}.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => handleConfirmMockPayment(false)}
                className="flex-1 py-3 bg-[#20202a] hover:bg-gray-800 text-gray-300 font-medium rounded-xl text-sm transition-colors border border-gray-700"
              >
                Simulate Fail
              </button>
              <button
                onClick={() => handleConfirmMockPayment(true)}
                className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl text-sm transition-colors shadow-lg shadow-green-600/30"
              >
                Simulate Success ✓
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingSummary;
