const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const Club = require('../models/Club');
const Comment = require('../models/Comment'); // Import Comment
const auth = require('../middleware/auth');

// @route   POST /api/posts/:clubId
// @desc    Create a new post
router.post('/:clubId', auth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.clubId);
    if (!club) return res.status(404).json({ msg: 'Club not found' });

    if (club.isLocked) {
      return res.status(400).json({ msg: 'Discussion is closed for this club.' });
    }

    const newPost = new Post({
      content: req.body.content,
      club: req.params.clubId,
      author: req.user.userId
    });

    const post = await newPost.save();
    const fullPost = await Post.findById(post._id).populate('author', 'username');

    res.json(fullPost);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/posts/:clubId
// @desc    Get all posts for a club (With Comments & Likes)
router.get('/:clubId', auth, async (req, res) => {
  try {
    const posts = await Post.find({ club: req.params.clubId })
      .sort({ createdAt: -1 })
      .populate('author', 'username') // Get Post Author
      .populate({
        path: 'comments',
        populate: { path: 'author', select: 'username' } // Get Comment Authors
      });

    res.json(posts);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT /api/posts/like/:id
// @desc    Like or Unlike a post
router.put('/like/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ msg: 'Post not found' });

    // Check if post has already been liked by this user
    if (post.likes.includes(req.user.userId)) {
      // Unlike: Remove user from likes array
      post.likes = post.likes.filter(id => id.toString() !== req.user.userId);
    } else {
      // Like: Add user to likes array
      post.likes.push(req.user.userId);
    }

    await post.save();
    res.json(post.likes);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/posts/comment/:id
// @desc    Comment on a post
router.post('/comment/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ msg: 'Post not found' });

    // Check if club is locked (Optional: prevent comments on locked clubs)
    const club = await Club.findById(post.club);
    if (club.isLocked) return res.status(400).json({ msg: 'Discussion is locked' });

    const newComment = new Comment({
      content: req.body.content,
      post: req.params.id,
      author: req.user.userId
    });

    await newComment.save();

    // Add comment to post
    post.comments.push(newComment._id);
    await post.save();

    // Return the full comments list for frontend update
    const updatedPost = await Post.findById(req.params.id).populate({
      path: 'comments',
      populate: { path: 'author', select: 'username' }
    });

    res.json(updatedPost.comments);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE /api/posts/:id
// @desc    Delete a post (And its comments)
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ msg: 'Post not found' });

    const club = await Club.findById(post.club);

    const isAuthor = post.author.toString() === req.user.userId;
    const isAdmin = club.admin.toString() === req.user.userId;

    if (!isAuthor && !isAdmin) {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    // Delete all comments associated with this post
    await Comment.deleteMany({ post: post._id });
    
    await post.deleteOne();
    res.json({ msg: 'Post removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;