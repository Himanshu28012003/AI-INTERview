import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './InterviewSession.css';

interface Feedback {
  score: number;
  summary: string;
  improvements: string[];
  followUpQuestion: string;
  microExercise: string;
}

const InterviewSession: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [session, setSession] = useState<any>(location.state?.session || null);
  const [currentQuestion, setCurrentQuestion] = useState<string>('');
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [nextQuestion, setNextQuestion] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);

  useEffect(() => {
    if (!session) {
      navigate('/dashboard');
      return;
    }

    if (session.questions && session.questions.length > 0) {
      const lastQ = session.questions[session.questions.length - 1];
      if (lastQ.answer) {
        setFeedback(lastQ.feedback);
        setCurrentQuestion(lastQ.question);
        setCurrentAnswer(lastQ.answer);
      } else {
        setCurrentQuestion(lastQ.question);
      }
      setQuestionIndex(session.questions.length - 1);
    }
  }, [session, navigate]);

  const handleSubmitAnswer = async () => {
    if (!currentAnswer.trim()) {
      alert('Please provide an answer');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`/api/interview/sessions/${session.id}/answer`, {
        answer: currentAnswer,
      });

      setFeedback(response.data.feedback);
      setNextQuestion(response.data.nextQuestion);
      
      // Update session state
      const updatedSession = { ...session };
      if (updatedSession.questions[questionIndex]) {
        updatedSession.questions[questionIndex].answer = currentAnswer;
        updatedSession.questions[questionIndex].feedback = response.data.feedback;
      }
      updatedSession.questions.push({ question: response.data.nextQuestion });
      setSession(updatedSession);
      setQuestionIndex(questionIndex + 1);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to submit answer');
    } finally {
      setLoading(false);
    }
  };

  const handleNextQuestion = () => {
    setCurrentQuestion(nextQuestion);
    setCurrentAnswer('');
    setFeedback(null);
    setNextQuestion('');
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return '#4caf50';
    if (score >= 6) return '#ff9800';
    return '#f44336';
  };

  return (
    <div className="interview-session">
      <nav className="navbar">
        <h1>InterviewCoach-X</h1>
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          Back to Dashboard
        </button>
      </nav>

      <div className="session-container">
        <div className="session-info">
          <h2>{session?.settings.role} @ {session?.settings.company}</h2>
          <p>{session?.settings.seniority} • {session?.settings.difficulty}</p>
        </div>

        <div className="question-card">
          <h3>Question {questionIndex + 1}</h3>
          <div className="question-text">{currentQuestion}</div>

          {!feedback ? (
            <div className="answer-section">
              <textarea
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="Type your answer here..."
                rows={8}
                className="answer-input"
              />
              <button
                onClick={handleSubmitAnswer}
                disabled={loading || !currentAnswer.trim()}
                className="submit-btn"
              >
                {loading ? 'Evaluating...' : 'Submit Answer'}
              </button>
            </div>
          ) : (
            <div className="feedback-section">
              <div className="score-display" style={{ color: getScoreColor(feedback.score) }}>
                <span className="score-number">{feedback.score}</span>
                <span className="score-out-of">/ 10</span>
              </div>

              <div className="feedback-item">
                <h4>Summary</h4>
                <p>{feedback.summary}</p>
              </div>

              <div className="feedback-item">
                <h4>Improvements</h4>
                <ul>
                  {feedback.improvements.map((imp, idx) => (
                    <li key={idx}>{imp}</li>
                  ))}
                </ul>
              </div>

              <div className="feedback-item">
                <h4>Follow-up Question</h4>
                <p className="follow-up">{feedback.followUpQuestion}</p>
              </div>

              <div className="feedback-item">
                <h4>Micro-Exercise</h4>
                <p className="exercise">{feedback.microExercise}</p>
              </div>

              {nextQuestion && (
                <button onClick={handleNextQuestion} className="next-btn">
                  Next Question
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewSession;

