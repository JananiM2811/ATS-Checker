import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-badge">100% Free · Powered by Claude AI · No Credit Card Needed</div>
          <h1 className="hero-title">
            Beat the ATS.<br />Get the Interview.
          </h1>
          <p className="hero-subtitle">
            Upload your resume and paste a job description. Our AI analyzes your resume like a real ATS system and gives you an accurate score with actionable improvements — completely free.
          </p>
          <div className="hero-actions">
            <Link to={user ? '/check' : '/register'} className="btn btn-primary btn-lg">
              Check My Resume Free →
            </Link>
            {!user && <Link to="/login" className="btn btn-secondary btn-lg">Login</Link>}
          </div>
          <p className="hero-note">No credit card · Unlimited checks · Save history</p>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="container">
          <h2 className="section-heading">Everything you need, completely free</h2>
          <div className="features-grid">
            {[
              { icon: '🎯', title: 'Accurate ATS Score', desc: 'Get a precise 0-100 score that reflects real ATS systems used by top companies.' },
              { icon: '🔑', title: 'Keyword Analysis', desc: 'See exactly which keywords are matching and which critical ones are missing from your resume.' },
              { icon: '📊', title: 'Score Breakdown', desc: 'Detailed breakdown across keywords, skills, experience, education, and format.' },
              { icon: '💡', title: 'Actionable Tips', desc: 'Get specific, actionable suggestions to improve your score and land more interviews.' },
              { icon: '📁', title: 'PDF Upload', desc: 'Upload your PDF resume directly or paste text — both work perfectly.' },
              { icon: '📈', title: 'Track Progress', desc: 'Save all analyses, track your score improvements over time with charts.' },
            ].map((f, i) => (
              <div className="feature-card" key={i}>
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="how-it-works">
        <div className="container">
          <h2 className="section-heading">How it works</h2>
          <div className="steps">
            {[
              { step: '01', title: 'Create free account', desc: 'Sign up in 30 seconds. No credit card, no spam.' },
              { step: '02', title: 'Paste resume + job description', desc: 'Copy your resume text and the job posting you are applying to.' },
              { step: '03', title: 'Get your ATS score', desc: 'AI analyzes both and gives you a detailed score with keyword gaps.' },
              { step: '04', title: 'Fix and recheck', desc: 'Apply the tips, update your resume, and recheck until you pass.' },
            ].map((s, i) => (
              <div className="step" key={i}>
                <div className="step-number">{s.step}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <h2>Start checking your resume right now</h2>
            <p>Join thousands of job seekers who improved their ATS scores for free.</p>
            <Link to={user ? '/check' : '/register'} className="btn btn-primary btn-lg">
              Get Started — It is Free
            </Link>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <p>Built with MERN Stack + Claude AI · Free forever · Open Source</p>
        </div>
      </footer>
    </div>
  );
}
