import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Users, ArrowRight, Search, Filter } from 'lucide-react';
import axios from '../api/axios';

const Discover = () => {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Fiction', 'Non-Fiction', 'Sci-Fi', 'Mystery', 'Self-Growth', 'Fantasy'];

  // Fetch Clubs
  useEffect(() => {
    const fetchClubs = async () => {
      try {
        const res = await axios.get('/clubs');
        setClubs(res.data);
      } catch (err) {
        console.error("Error fetching clubs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchClubs();
  }, []);

  const handleJoin = async (id) => {
    try {
      await axios.post(`/clubs/${id}/join`);
      alert("Joined successfully!");
      window.location.reload(); 
    } catch (err) {
      alert(err.response?.data?.msg || "Failed to join");
    }
  };

  // Filter Logic
  const filteredClubs = clubs.filter((club) => {
    const matchesSearch = club.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || club.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen">
      
      {/* 1. Header Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Discover Communities
        </h1>
        <p className="text-gray-400">Find a tribe that shares your reading passion.</p>
      </div>

      {/* 2. Unified Action Block (Search + Filter + Create) */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-10 shadow-lg flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Search Bar */}
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-4 top-3.5 text-gray-500" size={20} />
          <input 
            type="text" 
            placeholder="Search clubs..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-950 border border-gray-800 text-white pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:border-emerald-500 transition-all placeholder-gray-600"
          />
        </div>

        {/* Filter Dropdown */}
        <div className="relative w-full md:w-1/4">
          <Filter className="absolute left-4 top-3.5 text-gray-500" size={20} />
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-gray-950 border border-gray-800 text-white pl-12 pr-10 py-3 rounded-xl focus:outline-none focus:border-emerald-500 appearance-none cursor-pointer"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* The Single "Create Club" Button */}
        <Link 
          to="/create-club" 
          className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <Plus size={20} /> Create New Club
        </Link>
      </div>

      {/* 3. Results Grid */}
      {loading ? (
        <div className="text-white text-center py-20 animate-pulse">Loading amazing communities...</div>
      ) : filteredClubs.length === 0 ? (
        // Empty State
        <div className="text-center py-20 bg-gray-900/50 rounded-2xl border border-gray-800 border-dashed">
          <h3 className="text-xl font-bold text-white mb-2">No clubs found</h3>
          <p className="text-gray-400 mb-6">We couldn't find any clubs matching "{searchQuery}"</p>
          <button 
            onClick={() => {setSearchQuery(''); setSelectedCategory('All');}}
            className="text-emerald-400 hover:text-emerald-300 font-medium underline"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        // Club Cards
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClubs.map((club) => (
            <div key={club._id} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-all group flex flex-col h-full">
              
              <div className="flex justify-between items-start mb-4">
                <span className="bg-emerald-900/20 text-emerald-400 text-xs font-bold px-3 py-1 rounded-full border border-emerald-900/30">
                  {club.category}
                </span>
                <span className="text-xs text-gray-500 flex items-center gap-1 bg-gray-800 px-2 py-1 rounded-lg">
                  <Users size={12} /> {club.members.length}
                </span>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors line-clamp-1">{club.name}</h3>
              <p className="text-sm text-gray-400 mb-6 line-clamp-2 flex-grow">
                {club.description}
              </p>

              <div className="flex gap-3 mt-auto">
                <Link to={`/club/${club._id}`} className="flex-1 py-3 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 font-bold transition-all text-sm flex items-center justify-center">
                   View
                </Link>
                <button 
                  onClick={() => handleJoin(club._id)}
                  className="flex-1 py-3 rounded-xl bg-emerald-600/10 border border-emerald-600/50 text-emerald-400 hover:bg-emerald-600 hover:text-white font-bold transition-all text-sm flex items-center justify-center gap-2"
                >
                  Join <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Discover;