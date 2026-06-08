import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import ResultCard from '../components/ResultCard';
import './Checker.css';

export default function Checker() {
  const [tab, setTab] = useState('text'); // 'text' | 'pdf'
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [pdfFile, setPdfFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');
  const [result, setResult] = useState(null);
  const [analysisId, setAnalysisId] = useState(null);
  const fileRef = useRef();
  const navigate = useNavigate();

  const loadingMessages = [
    'Scanning through ATS filters...',
    'Matching keywords against job description...',
    'Evaluating your experience relevance...',
    'Calculating your ATS score...',
    'Generating improvement suggestions...'
  ];

  const startLoadingMessages = () => {
    let i = 0;
    setLoadingMsg(loadingMessages[0]);
    const interval = setInterval(() => {
      i = (i + 1) % loadingMessages.length;
      setLoadingMsg(loadingMessages[i]);
    }, 2000);
    return interval;
  };

  const handleTextAnalysis = async () => {
    if (!resumeText.trim()) { toast.error('Please paste your resume text'); return; }
    if (!jobDescription.trim()) { toast.error('Please paste the job description'); return; }
    if (resumeText.length < 100) { toast.error('Resume seems too short'); return; }

    setLoading(true);
    const interval = startLoadingMessages();
    try {
      const res = await axios.post('/api/analysis/check', { resumeText, jobDescription, jobTitle });
      setResult(res.data.result);
      setAnalysisId(res.data.analysisId);
      toast.success('Analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Analysis failed. Please try again.');
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handlePdfAnalysis = async () => {
    if (!pdfFile) { toast.error('Please upload a PDF file'); return; }
    if (!jobDescription.trim()) { toast.error('Please paste the job description'); return; }

    setLoading(true);
    const interval = startLoadingMessages();
    try {
      const formData = new FormData();
      formData.append('resume', pdfFile);
      formData.append('jobDescription', jobDescription);
      formData.append('jobTitle', jobTitle);

      const res = await axios.post('/api/analysis/check-pdf', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data.result);
      setAnalysisId(res.data.analysisId);
      toast.success('Analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'PDF analysis failed.');
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setResumeText('');
    setJobDescription('');
    setJobTitle('');
    setPdfFile(null);
    setAnalysisId(null);
  };

  if (result) {
    return (
      <div className="page">
        <div className="container">
          <ResultCard result={result} analysisId={analysisId} onReset={reset} onViewHistory={() => navigate('/history')} />
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="checker-header">
          <h1>ATS Resume Checker</h1>
          <p>Paste your resume and job description to get an accurate ATS score</p>
        </div>

        {/* Input method tabs */}
        <div className="tabs">
          <button className={`tab ${tab === 'text' ? 'active' : ''}`} onClick={() => setTab('text')}>📝 Paste Text</button>
          <button className={`tab ${tab === 'pdf' ? 'active' : ''}`} onClick={() => setTab('pdf')}>📄 Upload PDF</button>
        </div>

        <div className="checker-form">
          {/* Job title */}
          <div className="form-group">
            <label className="form-label">Job Title (optional)</label>
            <input type="text" className="form-input" placeholder="e.g. Software Engineer at Google"
              value={jobTitle} onChange={e => setJobTitle(e.target.value)} style={{ maxWidth: '400px' }} />
          </div>

          <div className="checker-grid">
            {/* Resume input */}
            <div>
              <div className="form-label" style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                📄 Your Resume
              </div>
              {tab === 'text' ? (
                <textarea
                  className="form-input form-textarea"
                  placeholder="Paste your full resume here...&#10;&#10;Include: contact info, work experience, skills, education, projects, certifications"
                  value={resumeText}
                  onChange={e => setResumeText(e.target.value)}
                  style={{ height: '300px' }}
                />
              ) : (
                <div className="pdf-upload" onClick={() => fileRef.current.click()}>
                  <input ref={fileRef} type="file" accept=".pdf" style={{ display: 'none' }}
                    onChange={e => setPdfFile(e.target.files[0])} />
                  {pdfFile ? (
                    <div className="pdf-selected">
                      <div style={{ fontSize: '32px' }}>📄</div>
                      <div className="pdf-name">{pdfFile.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>{(pdfFile.size / 1024).toFixed(0)} KB</div>
                      <button className="btn btn-secondary" style={{ marginTop: '8px', fontSize: '12px', padding: '6px 12px' }}
                        onClick={e => { e.stopPropagation(); setPdfFile(null); }}>
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="pdf-placeholder">
                      <div style={{ fontSize: '40px', marginBottom: '12px' }}>☁️</div>
                      <div style={{ fontWeight: 500, marginBottom: '4px' }}>Click to upload PDF</div>
                      <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Max 5MB · PDF only</div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Job Description */}
            <div>
              <div className="form-label" style={{ marginBottom: '8px' }}>💼 Job Description</div>
              <textarea
                className="form-input form-textarea"
                placeholder="Paste the full job description here...&#10;&#10;Include: required skills, responsibilities, qualifications, company description"
                value={jobDescription}
                onChange={e => setJobDescription(e.target.value)}
                style={{ height: '300px' }}
              />
            </div>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p className="loading-msg">{loadingMsg}</p>
            </div>
          ) : (
            <button
              className="btn btn-primary btn-lg btn-block"
              onClick={tab === 'text' ? handleTextAnalysis : handlePdfAnalysis}
            >
              🔍 Analyze My Resume
            </button>
          )}
        </div>

        <div className="checker-tips">
          <strong>💡 Tips for best results:</strong> Include the complete job description. Paste your full resume including all sections. The more detail, the more accurate the score.
        </div>
      </div>
    </div>
  );
}
