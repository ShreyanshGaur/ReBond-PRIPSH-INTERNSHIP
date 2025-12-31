const express = require('express');
const router = express.Router();
const Club = require('../models/Club');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   POST /api/clubs
// @desc    Create a new club
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, category, isPrivate } = req.body;

    const newClub = new Club({
      name,
      description,
      category,
      isPrivate,
      admin: req.user.userId,
      members: [req.user.userId] // Creator is automatically the first member
    });

    const club = await newClub.save();

    // Add club to the creator's "clubsJoined" list
    await User.findByIdAndUpdate(req.user.userId, {
      $push: { clubsJoined: club._id }
    });

    res.json(club);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/clubs
// @desc    Get all public clubs
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const clubs = await Club.find({ isPrivate: false }).sort({ createdAt: -1 });
    res.json(clubs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/clubs/my-clubs
// @desc    Get clubs the current user has joined
// @access  Private
// NOTE: This must come BEFORE the /:id route!
router.get('/my-clubs', auth, async (req, res) => {
  try {
    const clubs = await Club.find({ members: req.user.userId })
      .sort({ createdAt: -1 });
    res.json(clubs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/clubs/:id
// @desc    Get single club details
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id)
      .populate('members', 'username')
      .populate('admin', 'username');

    if (!club) return res.status(404).json({ msg: 'Club not found' });
    res.json(club);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Club not found' });
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/clubs/:id/join
// @desc    Join a club
// @access  Private
router.post('/:id/join', auth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ msg: 'Club not found' });

    // Check if user is already a member
    if (club.members.includes(req.user.userId)) {
      return res.status(400).json({ msg: 'You are already a member' });
    }

    club.members.push(req.user.userId);
    await club.save();

    await User.findByIdAndUpdate(req.user.userId, {
      $push: { clubsJoined: club._id }
    });

    res.json(club);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/clubs/:id/leave
// @desc    Leave a club
// @access  Private
router.post('/:id/leave', auth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ msg: 'Club not found' });

    // Prevent Admin from leaving (They must delete the club or transfer ownership)
    if (club.admin.toString() === req.user.userId) {
      return res.status(400).json({ msg: 'Admins cannot leave. You must delete the club.' });
    }

    // Remove user from Club's member list
    club.members = club.members.filter(memberId => memberId.toString() !== req.user.userId);
    await club.save();

    // Remove club from User's joined list
    await User.findByIdAndUpdate(req.user.userId, {
      $pull: { clubsJoined: club._id }
    });

    res.json({ msg: 'You have left the club' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE /api/clubs/:id
// @desc    Delete a club (Admin Only)
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ msg: 'Club not found' });

    // Check ownership
    if (club.admin.toString() !== req.user.userId) {
      return res.status(401).json({ msg: 'Not authorized. Only the admin can delete this club.' });
    }

    await club.deleteOne();
    res.json({ msg: 'Club removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT /api/clubs/:id/lock
// @desc    Toggle Lock/Unlock status (Admin Only)
// @access  Private
router.put('/:id/lock', auth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ msg: 'Club not found' });

    // Check ownership
    if (club.admin.toString() !== req.user.userId) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    // Toggle status
    club.isLocked = !club.isLocked;
    await club.save();
    
    res.json(club);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;