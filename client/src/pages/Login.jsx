import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, AlertCircle } from 'lucide-react';
import axios from '../api/axios'; // Import API helper

const Login = () => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { email, password } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Send Login Request
      const res = await axios.post('/auth/login', {
        email,
        password
      });

      // 2. Get Token from response
      const token = res.data.token;

      // 3. Save Token based on "Remember Me"
      if (rememberMe) {
        localStorage.setItem('userToken', token);
      } else {
        sessionStorage.setItem('userToken', token);
      }
      
      // 4. Redirect to Dashboard
      navigate('/'); 

    } catch (err) {
      setError(err.response?.data?.msg || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full">
      {/* Left Side (Visuals) */}
      <div className="hidden lg:flex w-1/2 bg-emerald-900 justify-center items-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900 to-gray-900 opacity-90"></div>
        <div className="relative z-10 text-center px-10">
          <BookOpen size={64} className="mx-auto text-emerald-400 mb-6" />
          <h1 className="text-5xl font-bold text-white mb-4">Welcome Back</h1>
          <p className="text-emerald-200 text-xl">
            Jump back into your discussions and see what your club is reading next.
          </p>
        </div>
      </div>

      {/* Right Side (Form) */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center bg-gray-950 p-10">
        <div className="w-full max-w-md">
          <h2 className="text-3xl font-bold text-white mb-2">Login to ReBond</h2>
          <p className="text-gray-400 mb-8">Enter your details below</p>

          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded-lg mb-4 flex items-center gap-2">
              <AlertCircle size={18} /> {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Email</label>
              <input 
                type="email" 
                name="email" 
                value={email}
                onChange={handleChange}
                className="w-full bg-gray-900 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-emerald-500 transition-colors" 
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
                className="w-full bg-gray-900 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-emerald-500 transition-colors" 
                placeholder="••••••••" 
                required
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-700 bg-gray-900 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-sm text-gray-400 select-none">Remember me</span>
              </label>
              <a href="#" className="text-sm text-emerald-400 hover:text-emerald-300">Forgot password?</a>
            </div>
            
            <button 
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50"
            >
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          <p className="mt-6 text-center text-gray-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-emerald-400 hover:text-emerald-300 font-medium">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;