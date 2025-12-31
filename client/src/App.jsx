import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Discover from './pages/Discover';
import Login from './pages/Login';
import Register from './pages/Register';
import CreateProfile from './pages/CreateProfile';
import ClubDetails from './pages/ClubDetails';
import CreateClub from './pages/CreateClub';
import MyClubs from './pages/MyClubs';
import UserProfile from './pages/UserProfile'; // <--- NEW IMPORT

// 1. Layout Component
const Layout = ({ children }) => {
  const location = useLocation();
  const hideSidebarRoutes = ['/login', '/register', '/create-profile'];
  const showSidebar = !hideSidebarRoutes.includes(location.pathname);

  return (
    <div className="flex min-h-screen bg-gray-950 text-gray-100">
      {showSidebar && <Sidebar />}
      <main className={`flex-1 ${showSidebar ? 'ml-64' : 'w-full'} transition-all duration-300`}>
        {children}
      </main>
    </div>
  );
};

// 2. Protected Route Component
const ProtectedRoute = ({ children }) => {
  const isRemembered = localStorage.getItem('userToken');
  const isSessionActive = sessionStorage.getItem('userToken');
  
  const isAuthenticated = isRemembered || isSessionActive;
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/create-profile" element={<CreateProfile />} />

          {/* Protected Routes */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Discover />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/create-club" 
            element={
              <ProtectedRoute>
                <CreateClub />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/club/:id" 
            element={
              <ProtectedRoute>
                <ClubDetails />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/my-clubs" 
            element={
              <ProtectedRoute>
                <MyClubs />
              </ProtectedRoute>
            } 
          />

          {/* NEW USER PROFILE ROUTE */}
          <Route 
            path="/profile/:id" 
            element={
              <ProtectedRoute>
                <UserProfile />
              </ProtectedRoute>
            } 
          />

        </Routes>
      </Layout>
    </Router>
  );
}

export default App;