const express = require('express');
const Groq = require('groq-sdk');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const Analysis = require('../models/Analysis');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const router = express.Router();

// ✅ GROQ CLIENT - KEY 
const client = new Groq({
  apiKey: process.env.API_KEY
});
// Multer for PDF uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files allowed'), false);
  }
});

// ATS Prompt
function buildPrompt(resumeText, jobDescription) {
  return `You are an expert ATS (Applicant Tracking System) analyzer with 10+ years of experience in recruitment and HR tech. Analyze the resume against the job description with maximum accuracy.

Resume:
${resumeText}

Job Description:
${jobDescription}

Return ONLY valid JSON — no markdown, no backticks, no extra text. Use this exact structure:
{
  "atsScore": <integer 0-100, be realistic and strict>,
  "scoreTitle": "<e.g. Excellent Match | Good Match | Moderate Match | Weak Match>",
  "summary": "<2-3 sentences summarizing how well the resume matches>",
  "verdict": "<PASS if score>=70 | REVIEW if score 45-69 | FAIL if score<45>",
  "metrics": {
    "keywordsMatched": <count>,
    "keywordsMissing": <count>,
    "readabilityScore": <0-100>,
    "formatScore": <0-100>
  },
  "breakdown": [
    {"label": "Keyword match", "score": <0-100>, "color": "<green|amber|red>"},
    {"label": "Skills alignment", "score": <0-100>, "color": "<green|amber|red>"},
    {"label": "Experience relevance", "score": <0-100>, "color": "<green|amber|red>"},
    {"label": "Education match", "score": <0-100>, "color": "<green|amber|red>"},
    {"label": "Format & structure", "score": <0-100>, "color": "<green|amber|red>"}
  ],
  "keywords": [
    {"word": "<keyword>", "found": <true|false>}
  ],
  "tips": ["<tip1>","<tip2>","<tip3>","<tip4>","<tip5>"],
  "strengths": ["<strength1>","<strength2>","<strength3>"],
  "gaps": ["<gap1>","<gap2>","<gap3>"]
}

Extract 10-14 most critical keywords. Be STRICT like a real ATS. Color rule: green>=70, amber=45-69, red<45.`;
}

// POST /api/analysis/check (text)
router.post('/check', protect, async (req, res) => {
  try {
    const { resumeText, jobDescription, jobTitle } = req.body;

    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: 'Resume text and job description are required.' });
    }
    if (resumeText.length < 100) {
      return res.status(400).json({ error: 'Resume is too short. Please paste the full resume.' });
    }
    if (jobDescription.length < 50) {
      return res.status(400).json({ error: 'Job description is too short.' });
    }

    // ✅ GROQ API CALL
    const message = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1500,
      messages: [{ role: 'user', content: buildPrompt(resumeText, jobDescription) }]
    });

    const responseText = message.choices[0].message.content;
    const clean = responseText.replace(/```json|```/g, '').trim();
    const result = JSON.parse(clean);

    const analysis = await Analysis.create({
      user: req.user._id,
      jobTitle: jobTitle || 'Untitled Position',
      resumeText,
      jobDescription,
      result
    });

    const allAnalyses = await Analysis.find({ user: req.user._id });
    const avgScore = Math.round(
      allAnalyses.reduce((sum, a) => sum + a.result.atsScore, 0) / allAnalyses.length
    );
    await User.findByIdAndUpdate(req.user._id, {
      totalAnalyses: allAnalyses.length,
      averageScore: avgScore
    });

    res.json({ success: true, analysisId: analysis._id, result });

  } catch (err) {
    console.error('Analysis error:', err);
    if (err instanceof SyntaxError) {
      return res.status(500).json({ error: 'AI response parsing failed. Please try again.' });
    }
    res.status(500).json({ error: 'Analysis failed. Please try again.' });
  }
});

// POST /api/analysis/check-pdf
router.post('/check-pdf', protect, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF file.' });
    }
    if (!req.body.jobDescription) {
      return res.status(400).json({ error: 'Job description is required.' });
    }

    const pdfData = await pdfParse(req.file.buffer);
    const resumeText = pdfData.text;

    if (!resumeText || resumeText.length < 100) {
      return res.status(400).json({ error: 'Could not extract text from PDF. Try pasting text instead.' });
    }

    // ✅ GROQ API CALL
    const message = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1500,
      messages: [{ role: 'user', content: buildPrompt(resumeText, req.body.jobDescription) }]
    });

    const responseText = message.choices[0].message.content;
    const clean = responseText.replace(/```json|```/g, '').trim();
    const result = JSON.parse(clean);

    const analysis = await Analysis.create({
      user: req.user._id,
      jobTitle: req.body.jobTitle || 'Untitled Position',
      resumeText,
      jobDescription: req.body.jobDescription,
      result
    });

    const allAnalyses = await Analysis.find({ user: req.user._id });
    const avgScore = Math.round(
      allAnalyses.reduce((sum, a) => sum + a.result.atsScore, 0) / allAnalyses.length
    );
    await User.findByIdAndUpdate(req.user._id, {
      totalAnalyses: allAnalyses.length,
      averageScore: avgScore
    });

    res.json({ success: true, analysisId: analysis._id, result });

  } catch (err) {
    console.error('PDF analysis error:', err);
    res.status(500).json({ error: 'PDF analysis failed. Please try again.' });
  }
});

// GET /api/analysis/history
router.get('/history', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const analyses = await Analysis.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-resumeText -jobDescription -result.keywords -result.tips -result.strengths -result.gaps');

    const total = await Analysis.countDocuments({ user: req.user._id });

    res.json({
      success: true,
      analyses,
      pagination: { total, page, pages: Math.ceil(total / limit) }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch history.' });
  }
});

// GET /api/analysis/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, user: req.user._id });
    if (!analysis) return res.status(404).json({ error: 'Analysis not found.' });
    res.json({ success: true, analysis });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch analysis.' });
  }
});

// DELETE /api/analysis/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const analysis = await Analysis.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!analysis) return res.status(404).json({ error: 'Analysis not found.' });
    res.json({ success: true, message: 'Analysis deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete analysis.' });
  }
});

module.exports = router;
