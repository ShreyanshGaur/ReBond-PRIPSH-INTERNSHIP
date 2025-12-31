import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, AlertCircle } from 'lucide-react';
import axios from '../api/axios';

const CreateClub = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(''); // Store the specific error message
  const [formData, setFormData] = useState({
    name: '',
    category: 'Fiction',
    privacy: 'public',
    description: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(''); // Clear error when user types
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        name: formData.name,
        category: formData.category,
        description: formData.description,
        isPrivate: formData.privacy === 'private'
      };

      await axios.post('/clubs', payload);
      
      // Success
      navigate('/'); 
    } catch (err) {
      console.error(err);
      // Show the specific message from backend if available, otherwise generic
      const errorMessage = err.response?.data?.msg || "Server Error: Could not create club.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
        <Users className="text-emerald-500" /> Create Your Community
      </h1>

      {/* Error Message Display */}
      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-500 p-4 rounded-xl mb-6 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <AlertCircle size={20} />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-xl space-y-8">
        
        {/* Club Name */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">Club Name</label>
          <input 
            type="text" 
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="w-full bg-gray-950 border border-gray-800 rounded-xl p-4 text-white focus:outline-none focus:border-emerald-500" 
            placeholder="e.g. The Sunday Readers" 
          />
        </div>

        {/* Category & Privacy */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Category</label>
            <select 
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full bg-gray-950 border border-gray-800 rounded-xl p-4 text-white focus:outline-none focus:border-emerald-500"
            >
              <option>Fiction</option>
              <option>Non-Fiction</option>
              <option>Sci-Fi</option>
              <option>Mystery</option>
              <option>Self-Growth</option>
              <option>Fantasy</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Privacy</label>
            <select 
              name="privacy"
              value={formData.privacy}
              onChange={handleChange}
              className="w-full bg-gray-950 border border-gray-800 rounded-xl p-4 text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="public">Public (Anyone can join)</option>
              <option value="private">Private (Invite only)</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
          <textarea 
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            className="w-full bg-gray-950 border border-gray-800 rounded-xl p-4 text-white h-32 resize-none focus:outline-none focus:border-emerald-500" 
            placeholder="What is this club about?"
          ></textarea>
        </div>

        <button 
          disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-emerald-900/20 disabled:opacity-50"
        >
          {loading ? 'Creating Club...' : 'Launch Club'}
        </button>
      </form>
    </div>
  );
};

export default CreateClub;