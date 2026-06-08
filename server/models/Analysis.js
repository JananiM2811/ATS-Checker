const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobTitle: {
    type: String,
    trim: true,
    default: 'Untitled Position'
  },
  resumeText: {
    type: String,
    required: true
  },
  jobDescription: {
    type: String,
    required: true
  },
  result: {
    atsScore: { type: Number, required: true },
    scoreTitle: String,
    summary: String,
    verdict: { type: String, enum: ['PASS', 'REVIEW', 'FAIL'] },
    metrics: {
      keywordsMatched: Number,
      keywordsMissing: Number,
      readabilityScore: Number,
      formatScore: Number
    },
    breakdown: [{
      label: String,
      score: Number,
      color: String
    }],
    keywords: [{
      word: String,
      found: Boolean
    }],
    tips: [String],
    strengths: [String],
    gaps: [String]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
analysisSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Analysis', analysisSchema);
