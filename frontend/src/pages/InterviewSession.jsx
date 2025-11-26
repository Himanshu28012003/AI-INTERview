import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import './InterviewSession.css';

const InterviewSession = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [session, setSession] = useState(location.state?.session || null);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [nextQuestion, setNextQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [voiceMode, setVoiceMode] = useState(true);
  const questionSpokenRef = useRef(false);

  const {
    isListening,
    isSpeaking,
    transcript,
    error: voiceError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    clearTranscript,
    isSupported,
  } = useVoiceAssistant();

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
        questionSpokenRef.current = false;
      } else {
        setCurrentQuestion(lastQ.question);
        questionSpokenRef.current = false;
      }
      setQuestionIndex(session.questions.length - 1);
    }
  }, [session, navigate]);

  // COMMENTED OUT - SPEECH MODE DISABLED, TEXT INPUT ONLY
  // useEffect(() => {
  //   if (currentQuestion && voiceMode && !questionSpokenRef.current && !feedback) {
  //     questionSpokenRef.current = true;
  //     speak(currentQuestion, () => {
  //       if (voiceMode) {
  //         setTimeout(() => {
  //           startListening();
  //         }, 500);
  //       }
  //     });
  //   }
  // }, [currentQuestion, voiceMode, feedback, speak, startListening]);

  // COMMENTED OUT - TRANSCRIPT UPDATE DISABLED
  // useEffect(() => {
  //   if (transcript && !feedback) {
  //     setCurrentAnswer(transcript);
  //   }
  // }, [transcript, feedback]);

  const handleSubmitAnswer = async () => {
    if (!currentAnswer.trim()) {
      alert('Please provide an answer');
      return;
    }

    // COMMENTED OUT - VOICE LISTENING DISABLED
    // if (isListening) {
    //   stopListening();
    // }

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

      // COMMENTED OUT - SPEECH FEEDBACK DISABLED, TEXT INPUT ONLY
      // if (voiceMode) {
      //   setTimeout(() => {
      //     speak(`Your answer scored ${response.data.feedback.score} out of 10. ${response.data.feedback.summary}`, () => {
      //       // Speak improvements
      //       if (response.data.feedback.improvements.length > 0) {
      //         const improvementsText = 'Here are some improvements: ' + response.data.feedback.improvements.join('. ');
      //         speak(improvementsText);
      //       }
      //     });
      //   }, 1000);
      // }
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to submit answer');
    } finally {
      setLoading(false);
    }
  };

  const handleNextQuestion = () => {
    // COMMENTED OUT - VOICE CONTROLS DISABLED, TEXT INPUT ONLY
    // stopSpeaking();
    // stopListening();
    setCurrentQuestion(nextQuestion);
    setCurrentAnswer('');
    setFeedback(null);
    setNextQuestion('');
    clearTranscript();
    questionSpokenRef.current = false;
  };

  // COMMENTED OUT - QUESTION REPLAY DISABLED
  // const handlePlayQuestion = () => {
  //   if (currentQuestion) {
  //     speak(currentQuestion);
  //   }
  // };

  // COMMENTED OUT - VOICE MODE TOGGLE DISABLED
  // const toggleVoiceMode = () => {
  //   setVoiceMode(!voiceMode);
  //   if (!voiceMode) {
  //     if (currentQuestion && !feedback) {
  //       questionSpokenRef.current = false;
  //       speak(currentQuestion, () => {
  //         setTimeout(() => startListening(), 500);
  //       });
  //     }
  //   } else {
  //     stopSpeaking();
  //     stopListening();
  //   }
  // };

  const getScoreColor = (score) => {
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

        {!isSupported && (
          <div className="voice-warning">
            ⚠️ TEXT INPUT MODE: Voice features are disabled. Please type your answers below.
          </div>
        )}

        {voiceError && (
          <div className="voice-error">
            ⚠️ Voice Error: {voiceError}
          </div>
        )}

        <div className="question-card">
          <div className="question-header">
            <h3>Question {questionIndex + 1}</h3>
            {/* COMMENTED OUT - VOICE CONTROLS DISABLED, TEXT INPUT ONLY */}
            {/* <div className="voice-controls">
              <button
                onClick={toggleVoiceMode}
                className={`voice-toggle ${voiceMode ? 'active' : ''}`}
                title={voiceMode ? 'Disable Voice Mode' : 'Enable Voice Mode'}
              >
                {voiceMode ? '🔊 Voice On' : '🔇 Voice Off'}
              </button>
              {currentQuestion && (
                <button
                  onClick={handlePlayQuestion}
                  className="play-question-btn"
                  disabled={isSpeaking}
                  title="Replay Question"
                >
                  ▶️ Replay
                </button>
              )}
            </div> */}
          </div>

          <div className="question-text">{currentQuestion}</div>

          {/* COMMENTED OUT - SPEECH INDICATOR DISABLED */}
          {/* {isSpeaking && (
            <div className="voice-status speaking">
              🎤 AI is speaking the question...
            </div>
          )} */}

          {!feedback ? (
            <div className="answer-section">
              {/* COMMENTED OUT - VOICE INPUT CONTROLS DISABLED, TEXT INPUT ONLY */}
              {/* <div className="voice-input-controls">
                {isListening ? (
                  <div className="listening-indicator">
                    <span className="pulse-dot"></span>
                    Listening... Speak your answer
                  </div>
                ) : (
                  <div className="voice-buttons">
                    <button
                      onClick={startListening}
                      disabled={isSpeaking || loading}
                      className="voice-btn start-listening"
                    >
                      🎤 Start Speaking
                    </button>
                    {currentAnswer && (
                      <button
                        onClick={clearTranscript}
                        className="voice-btn clear-btn"
                      >
                        🗑️ Clear
                      </button>
                    )}
                  </div>
                )}
                {isListening && (
                  <button
                    onClick={stopListening}
                    className="voice-btn stop-listening"
                  >
                    ⏹️ Stop Recording
                  </button>
                )}
              </div> */}

              <textarea
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="Type your answer here..."
                rows={8}
                className="answer-input"
              />

              <div className="submit-controls">
                <button
                  onClick={handleSubmitAnswer}
                  disabled={loading || !currentAnswer.trim()}
                  className="submit-btn"
                >
                  {loading ? 'Evaluating...' : 'Submit Answer'}
                </button>
              </div>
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
