import React, { useEffect, useState } from 'react';
import './ResultCard.css';

export default function ResultCard({ result, analysisId, onReset, onViewHistory }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const score = Math.round(result.atsScore);

  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      current = Math.min(current + 2, score);
      setAnimatedScore(current);
      if (current >= score) clearInterval(interval);
    }, 20);
    return () => clearInterval(interval);
  }, [score]);

  const scoreColor = score >= 70 ? '#059669' : score >= 45 ? '#d97706' : '#dc2626';
  const circumference = 283; // 2 * PI * 45
  const offset = circumference - (animatedScore / 100) * circumference;

  const verdictClass = result.verdict === 'PASS' ? 'verdict-pass' : result.verdict === 'FAIL' ? 'verdict-fail' : 'verdict-review';
  const verdictText = result.verdict === 'PASS' ? '✓ Likely to pass ATS filters' : result.verdict === 'FAIL' ? '✗ Likely to be filtered out' : '~ May pass with revisions';

  const breakdownColor = (color) => color === 'green' ? '#059669' : color === 'red' ? '#dc2626' : '#d97706';

  return (
    <div className="result-root">
      {/* Header */}
      <div className="result-header-row">
        <div>
          <h1>Analysis Complete</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Here is how your resume scores against the job description</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-secondary" onClick={onViewHistory}>View History</button>
          <button className="btn btn-primary" onClick={onReset}>+ Check Another</button>
        </div>
      </div>

      {/* Score banner */}
      <div className="score-banner card">
        <div className="score-ring-container">
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="45" fill="none" stroke="#e5e7eb" strokeWidth="10" />
            <circle cx="60" cy="60" r="45" fill="none" stroke={scoreColor} strokeWidth="10"
              strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 0.05s', transform: 'rotate(-90deg)', transformOrigin: '60px 60px' }} />
          </svg>
          <div className="score-number" style={{ color: scoreColor }}>{animatedScore}</div>
        </div>
        <div className="score-info">
          <h2 className="score-title">{result.scoreTitle}</h2>
          <p className="score-summary">{result.summary}</p>
          <span className={`badge ${verdictClass}`}>{verdictText}</span>
        </div>
      </div>

      {/* Metrics row */}
      <div className="metrics-row">
        {[
          { label: 'Keywords matched', value: result.metrics?.keywordsMatched ?? '-', icon: '✅' },
          { label: 'Keywords missing', value: result.metrics?.keywordsMissing ?? '-', icon: '❌' },
          { label: 'Readability', value: `${result.metrics?.readabilityScore ?? '-'}/100`, icon: '📖' },
          { label: 'Format score', value: `${result.metrics?.formatScore ?? '-'}/100`, icon: '📋' },
        ].map((m, i) => (
          <div className="metric-card" key={i}>
            <div className="metric-icon">{m.icon}</div>
            <div className="metric-value">{m.value}</div>
            <div className="metric-label">{m.label}</div>
          </div>
        ))}
      </div>

      {/* Score breakdown */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="section-title">📊 Score breakdown</div>
        {(result.breakdown || []).map((item, i) => (
          <div className="breakdown-row" key={i}>
            <span className="breakdown-label">{item.label}</span>
            <div className="progress" style={{ flex: 1, margin: '0 12px' }}>
              <div className="progress-fill" style={{ width: `${item.score}%`, background: breakdownColor(item.color) }} />
            </div>
            <span className="breakdown-score" style={{ color: breakdownColor(item.color) }}>{Math.round(item.score)}%</span>
          </div>
        ))}
      </div>

      {/* Keywords + Tips */}
      <div className="result-grid">
        <div className="card">
          <div className="section-title">🔑 Keyword analysis</div>
          <div className="keywords-list">
            {(result.keywords || []).map((kw, i) => (
              <div className="kw-row" key={i}>
                <span className={`kw-dot ${kw.found ? 'dot-found' : 'dot-missing'}`}></span>
                <span className="kw-word">{kw.word}</span>
                <span className={`badge ${kw.found ? 'badge-success' : 'badge-danger'}`}>{kw.found ? 'Found' : 'Missing'}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="section-title">💡 Improvement tips</div>
          {(result.tips || []).map((tip, i) => (
            <div className="tip-row" key={i}>
              <span className="tip-bullet">→</span>
              <span>{tip}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Strengths + Gaps */}
      <div className="result-grid">
        <div className="card">
          <div className="section-title" style={{ color: 'var(--success)' }}>✅ What is working</div>
          {(result.strengths || []).map((s, i) => (
            <div className="tip-row" key={i}>
              <span style={{ color: 'var(--success)' }}>✓</span>
              <span>{s}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="section-title" style={{ color: 'var(--danger)' }}>❌ Critical gaps</div>
          {(result.gaps || []).map((g, i) => (
            <div className="tip-row" key={i}>
              <span style={{ color: 'var(--danger)' }}>!</span>
              <span>{g}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
