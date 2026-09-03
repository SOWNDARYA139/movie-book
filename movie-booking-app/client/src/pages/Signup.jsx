import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Signup = () => {
  const { signup } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }
    
    setLoading(true);
    setError('');
    
    const result = await signup(formData.name, formData.email, formData.password, formData.phone);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  return (
    <div className="flex justify-center items-center py-10">
      <div className="bg-card p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-800">
        <h2 className="text-3xl font-bold text-center mb-6 text-white">Create Account</h2>
        {error && <div className="bg-primary/20 text-primary p-3 rounded mb-4 text-center">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-secondary mb-2">Full Name</label>
            <input type="text" name="name" onChange={handleChange} required
              className="w-full bg-[#20202a] text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="mb-4">
            <label className="block text-secondary mb-2">Email Address</label>
            <input type="email" name="email" onChange={handleChange} required
              className="w-full bg-[#20202a] text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="mb-4">
            <label className="block text-secondary mb-2">Phone (Optional)</label>
            <input type="tel" name="phone" onChange={handleChange}
              className="w-full bg-[#20202a] text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="mb-4">
            <label className="block text-secondary mb-2">Password</label>
            <input type="password" name="password" onChange={handleChange} required minLength="6"
              className="w-full bg-[#20202a] text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="mb-6">
            <label className="block text-secondary mb-2">Confirm Password</label>
            <input type="password" name="confirmPassword" onChange={handleChange} required minLength="6"
              className="w-full bg-[#20202a] text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-primary hover:bg-red-700 text-white font-bold py-3 px-4 rounded transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
        <p className="text-center text-secondary mt-6">
          Already have an account? <Link to="/login" className="text-white hover:text-primary transition-colors">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
