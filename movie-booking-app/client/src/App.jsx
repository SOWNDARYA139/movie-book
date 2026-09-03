import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Movies from './pages/Movies';
import MovieDetails from './pages/MovieDetails';
import SeatSelection from './pages/SeatSelection';
import BookingSummary from './pages/BookingSummary';
import BookingSuccess from './pages/BookingSuccess';
import MyBookings from './pages/MyBookings';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-background text-white font-sans flex flex-col justify-between">
          <div>
            <Navbar />
            <main className="container mx-auto px-4 py-8">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/movies" element={<Movies />} />
                <Route path="/movies/:movieId" element={<MovieDetails />} />
                <Route path="/shows/:showId/seats" element={<SeatSelection />} />
                <Route path="/booking/summary" element={<BookingSummary />} />
                <Route path="/booking/success" element={<BookingSuccess />} />
                <Route path="/my-bookings" element={<MyBookings />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
              </Routes>
            </main>
          </div>

          <footer className="border-t border-gray-800/80 bg-[#121218] py-8 mt-16 text-center text-xs text-gray-500">
            <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <span>🎬</span> MovieTickets
              </div>
              <p>© 2026 MovieTickets App. Modern MERN Movie Booking Platform.</p>
              <div className="flex gap-4">
                <span className="text-green-400 font-semibold">● Razorpay Enabled</span>
                <span className="text-blue-400 font-semibold">● Nodemailer Enabled</span>
              </div>
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
