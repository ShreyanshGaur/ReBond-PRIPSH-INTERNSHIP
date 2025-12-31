const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
  content: { type: String, required: true },
  
  // Relationships
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  club: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', required: true },
  
  // Interaction
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Array of User IDs who liked
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }], // Array of Comment IDs
  
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Post', PostSchema);