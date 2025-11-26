import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { generateInterviewQuestion, evaluateAnswer } from '../services/gemini.js';
import Session from '../models/Session.js';

const router = express.Router();

router.post('/start', authenticate, async (req, res) => {
  try {
    const settings = req.body;
    
    if (!settings.role || !settings.seniority || !settings.company || !settings.difficulty) {
      return res.status(400).json({ error: 'Missing required session settings' });
    }

    const session = new Session({
      userId: req.userId,
      settings: {
        role: settings.role,
        seniority: settings.seniority,
        company: settings.company,
        difficulty: settings.difficulty,
        interviewTypes: settings.interviewTypes || [],
      },
      questions: [],
    });

    try {
      const firstQuestion = await generateInterviewQuestion(session.settings);
      session.questions.push({ question: firstQuestion });
    } catch (error) {
      console.error('Error generating first question:', error);
      session.questions.push({ 
        question: `Tell me about yourself and why you're interested in the ${settings.role} position at ${settings.company}.` 
      });
    }

    await session.save();

    const sessionObj = session.toObject();
    res.json({ 
      session: {
        ...sessionObj,
        id: sessionObj._id.toString(),
      }
    });
  } catch (error) {
    console.error('Error starting session:', error);
    res.status(500).json({ error: 'Failed to start interview session' });
  }
});

router.get('/sessions', authenticate, async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .lean();
    
    const formattedSessions = sessions.map(session => ({
      ...session,
      id: session._id.toString(),
    }));
    
    res.json({ sessions: formattedSessions });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

router.get('/sessions/:id', authenticate, async (req, res) => {
  try {
    const session = await Session.findOne({ 
      _id: req.params.id, 
      userId: req.userId 
    });
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const sessionObj = session.toObject();
    res.json({ 
      session: {
        ...sessionObj,
        id: sessionObj._id.toString(),
      }
    });
  } catch (error) {
    console.error('Error fetching session:', error);
    res.status(500).json({ error: 'Failed to fetch session' });
  }
});

router.post('/sessions/:id/answer', authenticate, async (req, res) => {
  try {
    const { answer } = req.body;
    const { id } = req.params;

    if (!answer) {
      return res.status(400).json({ error: 'Answer is required' });
    }

    const session = await Session.findOne({ 
      _id: id, 
      userId: req.userId 
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const lastQuestionIndex = session.questions.length - 1;
    const lastQuestion = session.questions[lastQuestionIndex];
    
    if (!lastQuestion || lastQuestion.answer) {
      return res.status(400).json({ error: 'No pending question to answer' });
    }

    let feedback;
    try {
      feedback = await evaluateAnswer(lastQuestion.question, answer, session.settings);
    } catch (error) {
      console.error('Error evaluating answer:', error);
      feedback = {
        score: 5,
        summary: 'Answer received',
        improvements: ['Provide more specific examples', 'Use the STAR method', 'Connect to role requirements'],
        followUpQuestion: 'Can you elaborate on that?',
        microExercise: 'Practice the STAR method',
      };
    }

    session.questions[lastQuestionIndex].answer = answer;
    session.questions[lastQuestionIndex].feedback = feedback;

    const previousQuestions = session.questions.map(q => q.question);
    let nextQuestion;
    try {
      nextQuestion = await generateInterviewQuestion(session.settings, previousQuestions);
    } catch (error) {
      console.error('Error generating next question:', error);
      nextQuestion = 'What challenges do you anticipate in this role?';
    }

    session.questions.push({ question: nextQuestion });
    await session.save();

    res.json({ feedback, nextQuestion });
  } catch (error) {
    console.error('Error submitting answer:', error);
    res.status(500).json({ error: 'Failed to process answer' });
  }
});

export default router;
