const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');
const User = require('../models/User');

// Import models for data cleanup when deleting account
const Club = require('../models/Club');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

const JWT_SECRET = process.env.JWT_SECRET || 'rebond_secret_key_123';

// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ msg: 'User already exists' });
    }

    user = new User({
      username,
      email,
      password
    });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    await user.save();

    const payload = {
      userId: user.id
    };

    jwt.sign(
      payload,
      JWT_SECRET,
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    let user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Invalid Credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid Credentials' });
    }

    const payload = {
      userId: user.id
    };

    jwt.sign(
      payload,
      JWT_SECRET,
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/auth/user
// @desc    Get logged in user data
// @access  Private
router.get('/user', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT /api/auth/update-profile
// @desc    Update user profile (Bio, Genres, Books)
// @access  Private
// FIX: Renamed from '/profile' to '/update-profile' to match frontend request
router.put('/update-profile', auth, async (req, res) => {
  try {
    const { bio, genres, favBooks, readingPace } = req.body;
    
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    // Update fields only if they are sent
    if (bio !== undefined) user.bio = bio;
    if (genres !== undefined) user.genres = genres;
    if (favBooks !== undefined) user.favBooks = favBooks;
    if (readingPace !== undefined) user.readingPace = readingPace;

    await user.save();
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE /api/auth/delete-account
// @desc    Delete user and all their data
// @access  Private
router.delete('/delete-account', auth, async (req, res) => {
  try {
    const userId = req.user.userId;

    // 1. Delete all Clubs where this user is the Admin
    await Club.deleteMany({ admin: userId });

    // 2. Remove this user from the 'members' list of other clubs
    await Club.updateMany(
      { members: userId },
      { $pull: { members: userId } }
    );

    // 3. Delete all Posts made by this user
    await Post.deleteMany({ author: userId });

    // 4. Delete all Comments made by this user
    await Comment.deleteMany({ author: userId });

    // 5. Finally, Delete the User
    await User.findByIdAndDelete(userId);

    res.json({ msg: 'Account deleted successfully' });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;