import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, BookOpen, LogOut, PlusSquare, Trash2 } from 'lucide-react'; // Added Trash2
import axios from '../api/axios'; // Import API helper

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Discover Clubs', path: '/', icon: <Search size={20} /> },
    { name: 'My Clubs', path: '/my-clubs', icon: <BookOpen size={20} /> },
    { name: 'Create Club', path: '/create-club', icon: <PlusSquare size={20} /> },
  ];

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    sessionStorage.removeItem('userToken');
    navigate('/login');
  };

  const handleDeleteAccount = async () => {
    // 1. Confirm intention
    const confirmDelete = window.confirm(
      "Are you sure you want to delete your account?\n\nThis will delete all your clubs, posts, and data permanently. This cannot be undone."
    );

    if (confirmDelete) {
      try {
        // 2. Call API
        await axios.delete('/auth/delete-account');
        
        // 3. Clear storage and redirect
        localStorage.removeItem('userToken');
        sessionStorage.removeItem('userToken');
        alert("Account deleted.");
        navigate('/register');
        
      } catch (err) {
        console.error(err);
        alert("Failed to delete account.");
      }
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="w-64 h-screen bg-gray-900 text-white flex flex-col fixed left-0 top-0 border-r border-gray-800 shadow-xl z-50">
      {/* Logo Area */}
      <div className="p-6 border-b border-gray-800 flex items-center gap-3">
        <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
          <span className="font-bold text-lg">R</span>
        </div>
        <div>
          <h1 className="text-xl font-bold text-white tracking-wide">ReBond</h1>
          <p className="text-[10px] text-gray-400 uppercase tracking-wider">Community</p>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 p-4 space-y-2 mt-4">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
              isActive(item.path)
                ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-600/20'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <span className={isActive(item.path) ? "text-emerald-400" : "text-gray-500 group-hover:text-white"}>
              {item.icon}
            </span>
            <span className="font-medium text-sm">{item.name}</span>
          </Link>
        ))}
      </nav>

      {/* Bottom Section: Logout & Delete */}
      <div className="p-4 border-t border-gray-800 space-y-2">
        
        {/* Sign Out */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-gray-400 hover:bg-gray-800 hover:text-white transition-all duration-200"
        >
          <LogOut size={20} />
          <span className="font-medium text-sm">Sign Out</span>
        </button>

        {/* Delete Account (Red) */}
        <button
          onClick={handleDeleteAccount}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-red-500 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
        >
          <Trash2 size={20} />
          <span className="font-medium text-sm">Delete Account</span>
        </button>
        
      </div>
    </div>
  );
};

export default Sidebar;