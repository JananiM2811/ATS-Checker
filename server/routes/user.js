const express = require('express');
const User = require('../models/User');
const Analysis = require('../models/Analysis');
const { protect } = require('../middleware/auth');
const router = express.Router();

// GET /api/user/stats
router.get('/stats', protect, async (req, res) => {
  try {
    const analyses = await Analysis.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('result.atsScore result.verdict jobTitle createdAt');

    const scores = analyses.map(a => a.result.atsScore);
    const passCount = analyses.filter(a => a.result.verdict === 'PASS').length;
    const reviewCount = analyses.filter(a => a.result.verdict === 'REVIEW').length;
    const failCount = analyses.filter(a => a.result.verdict === 'FAIL').length;

    const recentScores = analyses.slice(0, 7).reverse().map(a => ({
      score: a.result.atsScore,
      jobTitle: a.jobTitle,
      date: a.createdAt
    }));

    res.json({
      success: true,
      stats: {
        totalAnalyses: analyses.length,
        averageScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
        bestScore: scores.length ? Math.max(...scores) : 0,
        passCount,
        reviewCount,
        failCount,
        recentScores
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats.' });
  }
});

// PUT /api/user/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required.' });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name },
      { new: true, runValidators: true }
    );

    res.json({ success: true, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

module.exports = router;
