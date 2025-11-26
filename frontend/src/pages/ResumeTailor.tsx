import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './ResumeTailor.css';

const ResumeTailor: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [resumeText, setResumeText] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [seniority, setSeniority] = useState('Mid-level');
  const [atsOptimized, setAtsOptimized] = useState(true);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTailor = async () => {
    if (!resumeText.trim() || !role.trim() || !company.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post('/api/resume/tailor', {
        resumeText,
        role,
        company,
        seniority,
        atsOptimized,
      });

      setResult(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to tailor resume');
      if (err.response?.data?.fallback) {
        setResult(err.response.data.fallback);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="resume-tailor">
      <nav className="navbar">
        <h1>InterviewCoach-X</h1>
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          Back to Dashboard
        </button>
      </nav>

      <div className="tailor-container">
        <div className="tailor-card">
          <h2>Resume Tailor</h2>
          <p className="subtitle">
            Optimize your resume bullets for ATS compatibility or human readability
          </p>

          <div className="form-section">
            <div className="form-row">
              <div className="form-group">
                <label>Role *</label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g., Software Engineer"
                  required
                />
              </div>

              <div className="form-group">
                <label>Company *</label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g., Google"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Seniority</label>
              <select
                value={seniority}
                onChange={(e) => setSeniority(e.target.value)}
              >
                <option>Junior</option>
                <option>Mid-level</option>
                <option>Senior</option>
                <option>Lead</option>
                <option>Principal</option>
              </select>
            </div>

            <div className="form-group">
              <label>Resume Bullet Point *</label>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume bullet point here..."
                rows={6}
                required
              />
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={atsOptimized}
                  onChange={(e) => setAtsOptimized(e.target.checked)}
                />
                ATS-Optimized (uncheck for human-friendly version)
              </label>
            </div>

            {error && <div className="error">{error}</div>}

            <button
              onClick={handleTailor}
              disabled={loading}
              className="tailor-btn"
            >
              {loading ? 'Tailoring...' : 'Tailor Resume'}
            </button>

            <p className="api-warning">
              ⚠️ This feature uses external APIs (Gemini). Your data will be sent to third-party services.
            </p>
          </div>

          {result && (
            <div className="result-section">
              <div className="result-card">
                <h3>Original</h3>
                <div className="result-text">{result.original}</div>
              </div>

              <div className="result-card optimized">
                <h3>{result.version}</h3>
                <div className="result-text">{result.tailored}</div>
              </div>

              <button
                onClick={() => {
                  setResumeText(result.tailored);
                  setResult(null);
                }}
                className="use-result-btn"
              >
                Use This Version
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeTailor;

