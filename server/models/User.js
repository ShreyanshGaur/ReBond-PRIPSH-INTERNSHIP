const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  
  // Profile Data
  bio: { type: String, default: "" },
  genres: [{ type: String }], // Array of strings e.g. ["Sci-Fi", "Fiction"]
  readingPace: { type: String },
  favBooks: { type: String }, 
  
  // Relationships
  clubsJoined: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Club' }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);