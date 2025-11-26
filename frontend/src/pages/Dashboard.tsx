import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './Dashboard.css';

interface SessionSettings {
  role: string;
  seniority: string;
  company: string;
  difficulty: 'easy' | 'medium' | 'hard';
  interviewTypes: string[];
  resume?: string;
  allowThirdPartyAPIs?: boolean;
}

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [settings, setSettings] = useState<SessionSettings>({
    role: '',
    seniority: 'Mid-level',
    company: '',
    difficulty: 'medium',
    interviewTypes: ['behavioral'],
    resume: '',
    allowThirdPartyAPIs: false,
  });
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await axios.get('/api/interview/sessions');
      setSessions(response.data.sessions || []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const handleStartSession = async () => {
    if (!settings.role || !settings.company) {
      alert('Please fill in Role and Company fields');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/interview/start', {
        role: settings.role,
        seniority: settings.seniority,
        company: settings.company,
        difficulty: settings.difficulty,
        interviewTypes: settings.interviewTypes,
      });

      navigate('/interview', { state: { session: response.data.session } });
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to start session');
    } finally {
      setLoading(false);
    }
  };

  const handleTypeChange = (type: string) => {
    setSettings(prev => ({
      ...prev,
      interviewTypes: prev.interviewTypes.includes(type)
        ? prev.interviewTypes.filter(t => t !== type)
        : [...prev.interviewTypes, type],
    }));
  };

  return (
    <div className="dashboard">
      <nav className="navbar">
        <h1>InterviewCoach-X</h1>
        <div className="nav-right">
          <span>Welcome, {user?.name}</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        <div className="settings-card">
          <h2>Start New Interview Session</h2>
          
          <div className="form-row">
            <div className="form-group">
              <label>Role/Topic *</label>
              <input
                type="text"
                value={settings.role}
                onChange={(e) => setSettings({ ...settings, role: e.target.value })}
                placeholder="e.g., Software Engineer"
                required
              />
            </div>

            <div className="form-group">
              <label>Seniority</label>
              <select
                value={settings.seniority}
                onChange={(e) => setSettings({ ...settings, seniority: e.target.value })}
              >
                <option>Junior</option>
                <option>Mid-level</option>
                <option>Senior</option>
                <option>Lead</option>
                <option>Principal</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Company/Industry *</label>
              <input
                type="text"
                value={settings.company}
                onChange={(e) => setSettings({ ...settings, company: e.target.value })}
                placeholder="e.g., Google, Tech Industry"
                required
              />
            </div>

            <div className="form-group">
              <label>Difficulty</label>
              <select
                value={settings.difficulty}
                onChange={(e) => setSettings({ ...settings, difficulty: e.target.value as any })}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Interview Types</label>
            <div className="checkbox-group">
              {['behavioral', 'system-design', 'coding', 'case', 'product', 'leadership'].map(type => (
                <label key={type} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={settings.interviewTypes.includes(type)}
                    onChange={() => handleTypeChange(type)}
                  />
                  {type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ')}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Resume (optional)</label>
            <textarea
              value={settings.resume}
              onChange={(e) => setSettings({ ...settings, resume: e.target.value })}
              placeholder="Paste your resume or type 'later'"
              rows={4}
            />
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={settings.allowThirdPartyAPIs}
                onChange={(e) => setSettings({ ...settings, allowThirdPartyAPIs: e.target.checked })}
              />
              Allow third-party APIs (Gemini/embeddings)
            </label>
            {settings.allowThirdPartyAPIs && (
              <p className="warning">⚠️ Your data will be sent to external APIs for enhanced features</p>
            )}
          </div>

          <button onClick={handleStartSession} disabled={loading} className="start-btn">
            {loading ? 'Starting...' : 'Start Interview Session'}
          </button>
        </div>

        <div className="sessions-card">
          <h2>Previous Sessions</h2>
          {sessions.length === 0 ? (
            <p className="no-sessions">No previous sessions</p>
          ) : (
            <div className="sessions-list">
              {sessions.map(session => (
                <div
                  key={session.id}
                  className="session-item"
                  onClick={() => navigate('/interview', { state: { session } })}
                >
                  <h3>{session.settings.role} @ {session.settings.company}</h3>
                  <p>{session.settings.seniority} • {session.settings.difficulty}</p>
                  <p className="session-date">
                    {new Date(session.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="quick-actions">
          <button onClick={() => navigate('/resume')} className="action-btn">
            Resume Tailor
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

