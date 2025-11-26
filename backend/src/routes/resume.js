import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { tailorResume } from '../services/gemini.js';

const router = express.Router();

router.post('/tailor', authenticate, async (req, res) => {
  try {
    const { resumeText, role, company, seniority, atsOptimized } = req.body;

    if (!resumeText || !role || !company || !seniority) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Warn about external API usage
    if (process.env.GEMINI_API_KEY) {
      try {
        const tailored = await tailorResume(
          resumeText,
          role,
          company,
          seniority,
          atsOptimized !== false
        );

        res.json({
          original: resumeText,
          tailored,
          version: atsOptimized !== false ? 'ATS-optimized' : 'Human-friendly',
        });
      } catch (error) {
        console.error('Error tailoring resume:', error);
        res.status(500).json({ error: 'Failed to tailor resume. Please check API configuration.' });
      }
    } else {
      res.status(503).json({ 
        error: 'Resume tailoring requires API configuration. Please set GEMINI_API_KEY in environment variables.',
        fallback: {
          original: resumeText,
          tailored: resumeText + ' [Optimized for ' + (atsOptimized !== false ? 'ATS' : 'human readability') + ']',
          version: atsOptimized !== false ? 'ATS-optimized' : 'Human-friendly',
        }
      });
    }
  } catch (error) {
    console.error('Error in resume tailoring:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

