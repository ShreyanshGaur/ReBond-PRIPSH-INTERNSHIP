import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from '../api/axios';
import { BookOpen, ArrowRight, MessageSquare } from 'lucide-react';

const MyClubs = () => {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyClubs = async () => {
      try {
        const res = await axios.get('/clubs/my-clubs');
        setClubs(res.data);
      } catch (err) {
        console.error("Error fetching my clubs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyClubs();
  }, []);

  if (loading) return <div className="p-8 text-white">Loading your clubs...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <BookOpen className="text-emerald-500" /> My Clubs
        </h1>
        <p className="text-gray-400">The communities you are part of.</p>
      </div>

      {clubs.length === 0 ? (
        <div className="text-center py-20 bg-gray-900 rounded-2xl border border-gray-800">
          <h3 className="text-xl font-bold text-white mb-2">You haven't joined any clubs yet.</h3>
          <p className="text-gray-400 mb-6">Go to the Discover page to find your tribe.</p>
          <Link to="/" className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-xl font-bold transition-all">
            Find Clubs
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clubs.map((club) => (
            <div key={club._id} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-emerald-500/30 transition-all flex flex-col h-full relative overflow-hidden group">
              
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <BookOpen size={80} />
              </div>

              <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <span className="bg-gray-800 text-xs font-bold text-gray-300 px-3 py-1 rounded-full border border-gray-700">
                    {club.category}
                  </span>
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-2">{club.name}</h3>
                <p className="text-sm text-gray-400 mb-6 line-clamp-2">
                  {club.description}
                </p>

                <Link 
                  to={`/club/${club._id}`} 
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20"
                >
                  <MessageSquare size={18} /> Open Discussion
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyClubs;