import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/user/stats')
      .then(res => setStats(res.data.stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner"></div></div>;

  const getScoreColor = (score) => score >= 70 ? 'var(--success)' : score >= 45 ? 'var(--warning)' : 'var(--danger)';

  return (
    <div className="page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
            <p>Here's your ATS performance overview</p>
          </div>
          <Link to="/check" className="btn btn-primary">+ Check New Resume</Link>
        </div>

        {/* Stats cards */}
        <div className="stats-grid">
          {[
            { label: 'Total analyses', value: stats?.totalAnalyses || 0, icon: '📄' },
            { label: 'Average score', value: `${stats?.averageScore || 0}/100`, icon: '📊' },
            { label: 'Best score', value: `${stats?.bestScore || 0}/100`, icon: '🏆' },
            { label: 'PASS verdicts', value: stats?.passCount || 0, icon: '✅' },
          ].map((s, i) => (
            <div className="stat-card" key={i}>
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Verdict distribution */}
        {stats?.totalAnalyses > 0 && (
          <div className="dashboard-grid">
            <div className="card">
              <div className="section-title">📈 Score trend</div>
              {stats.recentScores.length > 1 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={stats.recentScores.map(s => ({ ...s, name: s.jobTitle?.slice(0, 12) || 'Job' }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(val) => [`${val}/100`, 'Score']} />
                    <Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={2} dot={{ fill: '#4f46e5', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)', fontSize: '14px' }}>
                  Analyze more resumes to see your score trend
                </div>
              )}
            </div>

            <div className="card">
              <div className="section-title">🎯 Verdict breakdown</div>
              <div className="verdict-bars">
                {[
                  { label: 'PASS (score ≥ 70)', count: stats.passCount, color: 'var(--success)', bg: 'var(--success-bg)' },
                  { label: 'REVIEW (45–69)', count: stats.reviewCount, color: 'var(--warning)', bg: 'var(--warning-bg)' },
                  { label: 'FAIL (score < 45)', count: stats.failCount, color: 'var(--danger)', bg: 'var(--danger-bg)' },
                ].map((v, i) => (
                  <div className="verdict-bar-item" key={i}>
                    <div className="verdict-bar-top">
                      <span style={{ fontSize: '13px' }}>{v.label}</span>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: v.color }}>{v.count}</span>
                    </div>
                    <div className="progress">
                      <div className="progress-fill" style={{
                        width: stats.totalAnalyses ? `${(v.count / stats.totalAnalyses) * 100}%` : '0%',
                        background: v.color
                      }} />
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: '24px' }}>
                <div className="section-title" style={{ marginBottom: '12px' }}>🕒 Recent checks</div>
                {stats.recentScores.slice(-3).reverse().map((s, i) => (
                  <div className="recent-item" key={i}>
                    <span className="recent-job">{s.jobTitle || 'Untitled'}</span>
                    <span className="recent-score" style={{ color: getScoreColor(s.score) }}>{s.score}/100</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {stats?.totalAnalyses === 0 && (
          <div className="empty-state" style={{ marginTop: '40px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
            <h3>No analyses yet</h3>
            <p style={{ marginBottom: '24px' }}>Check your first resume to see your stats here</p>
            <Link to="/check" className="btn btn-primary">Check My First Resume</Link>
          </div>
        )}
      </div>
    </div>
  );
}
