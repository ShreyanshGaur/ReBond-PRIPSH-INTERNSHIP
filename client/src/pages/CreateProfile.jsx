import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Coffee, Check, PenTool } from 'lucide-react';
import axios from '../api/axios'; // Import API helper

const CreateProfile = () => {
  const navigate = useNavigate();
  
  // State for all form fields
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [formData, setFormData] = useState({
    bio: '',
    pace: '12 - 24 books',
    favBooks: '',
    favAuthors: '',
    clubVibe: 'Casual & Social'
  });
  const [loading, setLoading] = useState(false);

  // Data Lists
  const genres = [
    "Fiction", "Sci-Fi", "Mystery", "Romance", 
    "Non-Fiction", "Fantasy", "History", "Self-Help",
    "Thriller", "Classics", "Young Adult", "Horror"
  ];

  // Handlers
  const toggleSelection = (item) => {
    if (selectedGenres.includes(item)) {
      setSelectedGenres(selectedGenres.filter(i => i !== item));
    } else {
      setSelectedGenres([...selectedGenres, item]);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Send data to backend
      // Note: The token is automatically attached by our axios.js helper
      await axios.put('/auth/update-profile', {
        ...formData,
        genres: selectedGenres
      });
      
      // Success! Go to Dashboard
      navigate('/'); 
    } catch (err) {
      console.error("Profile Update Failed", err);
      alert("Something went wrong saving your profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center py-12 px-4">
      
      {/* Header Section */}
      <div className="text-center mb-10 max-w-2xl">
        <div className="bg-gray-900 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-900/20">
          <Coffee size={32} className="text-emerald-500" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-3">Complete Your Profile</h1>
        <p className="text-gray-400 text-lg">
          The more we know, the better your recommendations.
        </p>
      </div>

      {/* Main Form Card */}
      <form onSubmit={handleSubmit} className="w-full max-w-3xl bg-gray-900 border border-gray-800 rounded-2xl p-8 md:p-10 shadow-2xl space-y-10">
        
        {/* 1. Bio */}
        <div>
          <label className="block text-xl font-semibold text-white mb-4 flex items-center gap-3">
            <span className="bg-gray-800 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-emerald-500">1</span>
            Tell us a bit about yourself
          </label>
          <textarea 
            name="bio"
            value={formData.bio}
            onChange={handleInputChange}
            className="w-full bg-gray-950 border border-gray-800 rounded-xl p-4 text-white focus:outline-none focus:border-emerald-500 h-32 resize-none transition-all placeholder-gray-600"
            placeholder="I'm a sci-fi enthusiast who loves reading on rainy days..."
          ></textarea>
        </div>

        {/* 2. Genres */}
        <div>
          <label className="block text-xl font-semibold text-white mb-4 flex items-center gap-3">
            <span className="bg-gray-800 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-emerald-500">2</span>
            What do you usually read?
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {genres.map((genre) => (
              <button
                key={genre}
                type="button"
                onClick={() => toggleSelection(genre)}
                className={`py-3 px-4 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 border ${
                  selectedGenres.includes(genre)
                    ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-900/40'
                    : 'bg-gray-950 border-gray-800 text-gray-400 hover:bg-gray-800'
                }`}
              >
                {genre}
                {selectedGenres.includes(genre) && <Check size={14} />}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Favorites Section */}
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <label className="block text-lg font-medium text-white mb-3">Top 3 Favorite Books</label>
            <textarea 
              name="favBooks"
              onChange={handleInputChange}
              className="w-full bg-gray-950 border border-gray-800 rounded-xl p-4 text-white focus:outline-none focus:border-emerald-500 h-24 resize-none"
              placeholder="1. Dune&#10;2. 1984&#10;3. The Hobbit"
            ></textarea>
          </div>
          <div>
            <label className="block text-lg font-medium text-white mb-3">Favorite Authors</label>
            <textarea 
              name="favAuthors"
              onChange={handleInputChange}
              className="w-full bg-gray-950 border border-gray-800 rounded-xl p-4 text-white focus:outline-none focus:border-emerald-500 h-24 resize-none"
              placeholder="Stephen King, Agatha Christie..."
            ></textarea>
          </div>
        </div>

        {/* 4. Reading Pace */}
        <div>
           <label className="block text-lg font-medium text-white mb-3">Reading Pace</label>
           <select 
             name="pace"
             onChange={handleInputChange}
             className="w-full bg-gray-950 border border-gray-800 rounded-xl p-4 text-white focus:outline-none focus:border-emerald-500 cursor-pointer appearance-none"
           >
             <option>1 - 5 books (Casual)</option>
             <option>5 - 12 books (Monthly)</option>
             <option>12 - 24 books (Bi-weekly)</option>
             <option>25+ books (Power Reader)</option>
           </select>
         </div>

        {/* Submit Button */}
        <button 
          disabled={loading}
          className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-lg font-bold py-5 rounded-xl transition-all shadow-lg shadow-emerald-900/20 transform hover:-translate-y-1 disabled:opacity-50"
        >
          {loading ? 'Saving Profile...' : 'Complete Profile'}
        </button>
      </form>
    </div>
  );
};

export default CreateProfile;