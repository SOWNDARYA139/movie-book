import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const result = await login(email, password);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  return (
    <div className="flex justify-center items-center h-[80vh]">
      <div className="bg-card p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-800">
        <h2 className="text-3xl font-bold text-center mb-6 text-white">Login</h2>
        {error && <div className="bg-primary/20 text-primary p-3 rounded mb-4 text-center">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-secondary mb-2">Email</label>
            <input 
              type="email" 
              className="w-full bg-[#20202a] text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-primary"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-secondary mb-2">Password</label>
            <input 
              type="password" 
              className="w-full bg-[#20202a] text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-primary"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary hover:bg-red-700 text-white font-bold py-3 px-4 rounded transition-colors disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="text-center text-secondary mt-6">
          Don't have an account? <Link to="/signup" className="text-white hover:text-primary transition-colors">Sign up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
