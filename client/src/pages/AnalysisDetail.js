import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ResultCard from '../components/ResultCard';

export default function AnalysisDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`/api/analysis/${id}`)
      .then(res => setAnalysis(res.data.analysis))
      .catch(() => navigate('/history'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-loader"><div className="spinner"></div></div>;
  if (!analysis) return null;

  return (
    <div className="page">
      <div className="container">
        <ResultCard
          result={analysis.result}
          analysisId={analysis._id}
          onReset={() => navigate('/check')}
          onViewHistory={() => navigate('/history')}
        />
      </div>
    </div>
  );
}
