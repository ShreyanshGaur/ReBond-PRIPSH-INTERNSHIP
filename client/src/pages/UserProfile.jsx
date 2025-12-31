import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from '../api/axios';
import { User, BookOpen, Clock, Heart } from 'lucide-react';

const UserProfile = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`/users/${id}`);
        setProfile(res.data);
      } catch (err) {
        console.error("Failed to load profile", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  if (loading) return <div className="p-8 text-white">Loading Profile...</div>;
  if (!profile) return <div className="p-8 text-white">User not found.</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto min-h-screen text-gray-100">
      
      {/* Header Card */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 mb-8 flex flex-col md:flex-row items-center gap-8 shadow-xl">
        {/* Avatar */}
        <div className="w-32 h-32 bg-gradient-to-br from-emerald-500 to-cyan-600 rounded-full flex items-center justify-center text-5xl font-bold text-white shadow-lg">
          {profile.username[0].toUpperCase()}
        </div>
        
        {/* Info */}
        <div className="text-center md:text-left flex-1">
          <h1 className="text-4xl font-bold text-white mb-2">{profile.username}</h1>
          <div className="flex flex-wrap justify-center md:justify-start gap-3 mb-4">
             {profile.genres?.map(genre => (
               <span key={genre} className="bg-emerald-900/30 text-emerald-400 text-xs px-3 py-1 rounded-full border border-emerald-900/50">
                 {genre}
               </span>
             ))}
          </div>
          <p className="text-gray-400 text-lg leading-relaxed max-w-2xl">
            {profile.bio || "This user hasn't written a bio yet."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left Col: Details */}
        <div className="space-y-6">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <BookOpen className="text-purple-500" /> Favorite Books
            </h3>
            <p className="text-gray-300 whitespace-pre-line">
              {profile.favBooks || "No favorites listed."}
            </p>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
             <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Clock className="text-blue-500" /> Reading Pace
            </h3>
            <p className="text-gray-300">
              {profile.readingPace || "Not specified"}
            </p>
          </div>
        </div>

        {/* Right Col: Clubs */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <User className="text-emerald-500" /> Clubs Joined
          </h3>
          
          {profile.clubsJoined?.length === 0 ? (
            <p className="text-gray-500">No clubs joined yet.</p>
          ) : (
            <div className="space-y-4">
              {profile.clubsJoined.map(club => (
                <div key={club._id} className="flex items-center justify-between bg-gray-950 p-4 rounded-xl border border-gray-800">
                  <div>
                    <h4 className="font-bold text-white">{club.name}</h4>
                    <span className="text-xs text-gray-500">{club.category}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default UserProfile;