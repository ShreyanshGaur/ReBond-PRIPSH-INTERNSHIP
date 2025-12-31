import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, AlertCircle } from 'lucide-react';
import axios from '../api/axios'; // Import our new helper

const Register = () => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { username, email, password } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Send data to Backend
      const res = await axios.post('/auth/register', {
        username,
        email,
        password
      });

      // 2. Success! Backend returns a token.
      // We save it temporarily to sessionStorage so they are "logged in" for the profile step
      sessionStorage.setItem('userToken', res.data.token);

      // 3. Move to Profile Creation
      navigate('/create-profile');

    } catch (err) {
      // Handle Errors (like "User already exists")
      setError(err.response?.data?.msg || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full">
      {/* Left Side (Visuals) */}
      <div className="hidden lg:flex w-1/2 bg-indigo-900 justify-center items-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 to-gray-900 opacity-90"></div>
        <div className="relative z-10 text-center px-10">
          <Users size={64} className="mx-auto text-indigo-400 mb-6" />
          <h1 className="text-5xl font-bold text-white mb-4">Join the Club</h1>
          <p className="text-indigo-200 text-xl">
            Connect with readers who share your passion. Start your journey today.
          </p>
        </div>
      </div>

      {/* Right Side (Form) */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center bg-gray-950 p-10">
        <div className="w-full max-w-md">
          <h2 className="text-3xl font-bold text-white mb-2">Create an Account</h2>
          <p className="text-gray-400 mb-8">Let's get you set up</p>

          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded-lg mb-4 flex items-center gap-2">
              <AlertCircle size={18} /> {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Full Name</label>
              <input 
                type="text" 
                name="username" 
                value={username} 
                onChange={handleChange}
                className="w-full bg-gray-900 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-indigo-500 transition-colors" 
                placeholder="John Doe" 
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Email</label>
              <input 
                type="email" 
                name="email" 
                value={email} 
                onChange={handleChange}
                className="w-full bg-gray-900 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-indigo-500 transition-colors" 
                placeholder="you@example.com" 
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Password</label>
              <input 
                type="password" 
                name="password" 
                value={password} 
                onChange={handleChange}
                className="w-full bg-gray-900 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-indigo-500 transition-colors" 
                placeholder="••••••••" 
                required
                minLength="6"
              />
            </div>
            
            <button 
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Continue'}
            </button>
          </form>

          <p className="mt-6 text-center text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;