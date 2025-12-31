import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from '../api/axios';
import { Users, Send, MessageSquare, Lock, Trash2, ShieldAlert, Heart, MessageCircle, LogOut, Share2, Check } from 'lucide-react';

const ClubDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [club, setClub] = useState(null);
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Feedback States
  const [copied, setCopied] = useState(false);

  // Reply States
  const [activeReplyId, setActiveReplyId] = useState(null);
  const [replyContent, setReplyContent] = useState('');

  // 1. Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await axios.get('/auth/user');
        setCurrentUser(userRes.data);

        const clubRes = await axios.get(`/clubs/${id}`);
        setClub(clubRes.data);

        const postsRes = await axios.get(`/posts/${id}`);
        setPosts(postsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // --- ACTIONS ---

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
  };

  const handleLeaveClub = async () => {
    if (window.confirm("Are you sure you want to leave this club?")) {
      try {
        await axios.post(`/clubs/${id}/leave`);
        navigate('/'); // Redirect to dashboard
      } catch (err) {
        alert(err.response?.data?.msg || "Failed to leave club");
      }
    }
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    try {
      const res = await axios.post(`/posts/${id}`, { content: newPost });
      setPosts([res.data, ...posts]);
      setNewPost('');
    } catch (err) {
      alert(err.response?.data?.msg || "Failed to post");
    }
  };

  const handleDeletePost = async (postId) => {
    if (window.confirm("Delete this post?")) {
      try {
        await axios.delete(`/posts/${postId}`);
        setPosts(posts.filter(p => p._id !== postId));
      } catch (err) {
        alert("Failed to delete post");
      }
    }
  };

  const handleLike = async (postId) => {
    try {
      const res = await axios.put(`/posts/like/${postId}`);
      const updatedPosts = posts.map(post => 
        post._id === postId ? { ...post, likes: res.data } : post
      );
      setPosts(updatedPosts);
    } catch (err) {
      console.error("Like failed", err);
    }
  };

  const handleCommentSubmit = async (postId) => {
    if (!replyContent.trim()) return;
    try {
      const res = await axios.post(`/posts/comment/${postId}`, { content: replyContent });
      const updatedPosts = posts.map(post => 
        post._id === postId ? { ...post, comments: res.data } : post
      );
      setPosts(updatedPosts);
      setActiveReplyId(null);
      setReplyContent('');
    } catch (err) {
      alert("Failed to comment");
    }
  };

  // Admin Actions
  const handleDeleteClub = async () => {
    if (window.confirm("Are you sure? This action cannot be undone.")) {
      try {
        await axios.delete(`/clubs/${id}`);
        navigate('/');
      } catch (err) {
        alert("Failed to delete club");
      }
    }
  };

  const handleToggleLock = async () => {
    try {
      const res = await axios.put(`/clubs/${id}/lock`);
      setClub({ ...club, isLocked: res.data.isLocked });
    } catch (err) {
      alert("Failed to update lock status");
    }
  };

  if (loading) return <div className="p-8 text-white">Loading...</div>;
  if (!club) return <div className="p-8 text-white">Club not found.</div>;

  const isAdmin = currentUser && club.admin._id === currentUser._id;
  // Check if current user is a member but NOT the admin (admins can't leave, they delete)
  const isMember = currentUser && club.members.some(m => m._id === currentUser._id);
  const canLeave = isMember && !isAdmin;

  return (
    <div className="flex h-screen bg-gray-950 overflow-hidden">
      
      {/* LEFT: Info & Admin Panel */}
      <div className="w-1/3 bg-gray-900 border-r border-gray-800 p-8 hidden md:block overflow-y-auto">
        
        {/* Actions Row */}
        <div className="flex gap-2 mb-6">
          <button 
            onClick={handleShare}
            className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all"
          >
            {copied ? <><Check size={16} className="text-emerald-400"/> Copied!</> : <><Share2 size={16}/> Share Club</>}
          </button>
          
          {canLeave && (
            <button 
              onClick={handleLeaveClub}
              className="flex-1 bg-gray-800 hover:bg-red-900/30 text-gray-400 hover:text-red-400 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all"
            >
              <LogOut size={16}/> Leave
            </button>
          )}
        </div>

        {isAdmin && (
          <div className="mb-8 p-4 bg-red-900/10 border border-red-900/30 rounded-xl">
            <h3 className="text-red-400 font-bold flex items-center gap-2 mb-4">
              <ShieldAlert size={16} /> Admin Controls
            </h3>
            <div className="space-y-2">
              <button 
                onClick={handleToggleLock}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 text-sm font-bold transition-all"
              >
                {club.isLocked ? <><Lock size={14}/> Unlock Discussion</> : <><Lock size={14}/> Close Discussion</>}
              </button>
              <button 
                onClick={handleDeleteClub}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-bold transition-all"
              >
                <Trash2 size={14} /> Delete Club
              </button>
            </div>
          </div>
        )}

        <h1 className="text-3xl font-bold text-white mb-4">{club.name}</h1>
        <p className="text-gray-400 leading-relaxed mb-8">{club.description}</p>
        
        <div className="border-t border-gray-800 pt-6">
          <h3 className="text-sm font-bold text-gray-300 mb-4 flex items-center gap-2">
            <Users size={16} /> Members ({club.members.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {club.members.map((member) => (
              <Link to={`/profile/${member._id}`} key={member._id} className="bg-gray-800 hover:bg-gray-700 text-gray-400 text-xs px-3 py-1 rounded-full cursor-pointer transition-colors">
                {member.username}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT: Feed (Same as before) */}
      <div className="flex-1 flex flex-col h-full relative">
        <div className="p-6 border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-10 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="text-emerald-500" /> Discussion
          </h2>
          {club.isLocked && (
            <span className="bg-red-500/20 text-red-400 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
              <Lock size={12} /> LOCKED
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {posts.map((post) => {
            const isLiked = currentUser && post.likes.includes(currentUser._id);
            return (
              <div key={post._id} className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-sm group">
                <div className="flex items-center justify-between mb-3">
                   <div className="flex items-center gap-3">
                      <Link to={`/profile/${post.author?._id}`}>
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold cursor-pointer hover:opacity-80 transition-opacity">
                          {post.author?.username?.[0].toUpperCase()}
                        </div>
                      </Link>
                      <div>
                        <Link to={`/profile/${post.author?._id}`} className="font-bold text-white text-sm hover:text-emerald-400 transition-colors">
                          {post.author?.username}
                        </Link>
                        <p className="text-gray-500 text-xs">{new Date(post.createdAt).toLocaleDateString()}</p>
                      </div>
                   </div>
                   {(isAdmin || (currentUser && post.author._id === currentUser._id)) && (
                      <button onClick={() => handleDeletePost(post._id)} className="text-gray-600 hover:text-red-500 transition-colors">
                        <Trash2 size={16} />
                      </button>
                   )}
                </div>
                <p className="text-gray-300 leading-relaxed mb-4 text-base pl-1">{post.content}</p>
                <div className="flex items-center gap-4 pt-3 border-t border-gray-800">
                  <button onClick={() => handleLike(post._id)} className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${isLiked ? 'text-pink-500' : 'text-gray-400 hover:text-white'}`}>
                    <Heart size={18} fill={isLiked ? "currentColor" : "none"} /> {post.likes.length}
                  </button>
                  <button onClick={() => setActiveReplyId(activeReplyId === post._id ? null : post._id)} className="flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-white transition-colors">
                    <MessageCircle size={18} /> {post.comments?.length || 0} Replies
                  </button>
                </div>
                {(post.comments?.length > 0 || activeReplyId === post._id) && (
                  <div className="mt-4 pl-4 border-l-2 border-gray-800 space-y-4">
                    {post.comments.map(comment => (
                      <div key={comment._id} className="bg-gray-800/50 p-3 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Link to={`/profile/${comment.author._id}`} className="font-bold text-emerald-400 text-xs hover:underline">
                            {comment.author.username}
                          </Link>
                        </div>
                        <p className="text-gray-300 text-sm">{comment.content}</p>
                      </div>
                    ))}
                    {activeReplyId === post._id && !club.isLocked && (
                      <div className="flex gap-2 mt-2">
                        <input type="text" value={replyContent} onChange={(e) => setReplyContent(e.target.value)} placeholder="Write a reply..." className="flex-1 bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500" autoFocus />
                        <button onClick={() => handleCommentSubmit(post._id)} className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-lg text-xs font-bold">Reply</button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="p-6 bg-gray-900 border-t border-gray-800">
          {club.isLocked ? (
            <div className="bg-gray-800 rounded-xl p-4 text-center text-gray-500 flex items-center justify-center gap-2"><Lock size={16} /> Discussion is closed by the admin.</div>
          ) : (
            <form onSubmit={handlePostSubmit} className="relative">
              <input type="text" value={newPost} onChange={(e) => setNewPost(e.target.value)} placeholder="Share your thoughts..." className="w-full bg-gray-950 border border-gray-800 text-white rounded-xl py-4 pl-6 pr-14 focus:outline-none focus:border-emerald-500" />
              <button type="submit" disabled={!newPost.trim()} className="absolute right-2 top-2 bg-emerald-600 hover:bg-emerald-500 text-white p-2 rounded-lg transition-all"><Send size={20} /></button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClubDetails;