require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// --- Middleware ---
app.use(express.json());

// CORS Configuration
app.use(cors({
  origin: ["http://localhost:5173", "https://rebond-app.vercel.app"],
  credentials: true
}));

// --- Database Connection Logic ---
// 1. If we are NOT in "test" mode, connect to the real DB immediately.
// 2. If we ARE in "test" mode, skip this. The test file will handle the connection.
if (process.env.NODE_ENV !== 'test') {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));
}

// --- Routes ---
// Mount routes properly
app.use('/api/auth', require('./routes/auth'));
app.use('/api/clubs', require('./routes/clubs'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/users', require('./routes/users'));

// --- Server Startup ---
const PORT = process.env.PORT || 5000;

// Only start listening if the file is run directly (not imported by Jest)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}

module.exports = app;