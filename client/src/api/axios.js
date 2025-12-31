import axios from 'axios';

const instance = axios.create({
  baseURL: 'http://localhost:5000/api', // Points to your backend
});

// Automatically add the token to every request if we have it
instance.interceptors.request.use((config) => {
  // Check both storage locations
  const token = localStorage.getItem('userToken') || sessionStorage.getItem('userToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default instance;