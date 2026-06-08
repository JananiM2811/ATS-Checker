import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import './History.css';

export default function History() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchHistory = async (p = 1) => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/analysis/history?page=${p}&limit=10`);
      setAnalyses(res.data.analyses);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error('Failed to load history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHistory(page); }, [page]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this analysis?')) return;
    try {
      await axios.delete(`/api/analysis/${id}`);
      toast.success('Deleted');
      fetchHistory(page);
    } catch {
      toast.error('Delete failed.');
    }
  };

  const scoreColor = (score) => score >= 70 ? 'var(--success)' : score >= 45 ? 'var(--warning)' : 'var(--danger)';
  const verdictBadge = (verdict) => verdict === 'PASS' ? 'badge-success' : verdict === 'FAIL' ? 'badge-danger' : 'badge-warning';

  if (loading) return <div className="page-loader"><div className="spinner"></div></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="history-header">
          <div>
            <h1>Analysis History</h1>
            <p>All your previous ATS checks — {pagination.total || 0} total</p>
          </div>
          <Link to="/check" className="btn btn-primary">+ New Check</Link>
        </div>

        {analyses.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
            <h3>No history yet</h3>
            <p style={{ marginBottom: '24px' }}>Your analysis history will appear here</p>
            <Link to="/check" className="btn btn-primary">Check My First Resume</Link>
          </div>
        ) : (
          <>
            <div className="history-list">
              {analyses.map(analysis => (
                <div className="history-item card card-sm" key={analysis._id}>
                  <div className="history-score" style={{ color: scoreColor(analysis.result.atsScore) }}>
                    {analysis.result.atsScore}
                    <span style={{ fontSize: '13px', opacity: 0.6 }}>/100</span>
                  </div>
                  <div className="history-info">
                    <div className="history-title">{analysis.jobTitle || 'Untitled Position'}</div>
                    <div className="history-date">{new Date(analysis.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  </div>
                  <span className={`badge ${verdictBadge(analysis.result.verdict)}`}>{analysis.result.verdict}</span>
                  <div className="history-actions">
                    <Link to={`/analysis/${analysis._id}`} className="btn btn-secondary" style={{ fontSize: '13px', padding: '6px 14px' }}>View</Link>
                    <button className="btn btn-danger" style={{ fontSize: '13px', padding: '6px 14px' }} onClick={() => handleDelete(analysis._id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>

            {pagination.pages > 1 && (
              <div className="pagination">
                <button className="btn btn-secondary" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
                <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Page {page} of {pagination.pages}</span>
                <button className="btn btn-secondary" disabled={page === pagination.pages} onClick={() => setPage(p => p + 1)}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
