import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-card border-b border-gray-800 py-4 px-8 sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-primary flex items-center gap-2">
          <span>🎬</span>
          MovieTickets
        </Link>
        <div className="flex gap-6 items-center font-medium">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          <Link to="/movies" className="hover:text-primary transition-colors">Movies</Link>
          
          {user ? (
            <>
              <Link to="/my-bookings" className="hover:text-primary transition-colors">My Bookings</Link>
              <div className="relative group">
                <button className="flex items-center gap-2 text-white bg-[#20202a] px-4 py-2 rounded-full border border-gray-700">
                  <span className="w-6 h-6 bg-primary rounded-full flex justify-center items-center text-xs">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  {user.name}
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-card border border-gray-700 rounded-lg shadow-lg hidden group-hover:block overflow-hidden">
                  {user.role === 'admin' && (
                    <Link to="/admin" className="block px-4 py-3 hover:bg-[#20202a] transition-colors">Admin Dashboard</Link>
                  )}
                  <button onClick={handleLogout} className="block w-full text-left px-4 py-3 hover:bg-[#20202a] transition-colors text-red-500">
                    Logout
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex gap-4">
              <Link to="/login" className="px-5 py-2 rounded-lg hover:bg-[#20202a] transition-colors border border-transparent">Login</Link>
              <Link to="/signup" className="px-5 py-2 rounded-lg bg-primary hover:bg-red-700 transition-colors">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
