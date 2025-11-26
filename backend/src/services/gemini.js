import { GoogleGenerativeAI } from '@google/generative-ai';
import { evaluateWithRubric } from '../data/rubrics.js';
import { questionBankByType } from '../data/questions.js';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function generateInterviewQuestion(settings, previousQuestions = []) {
  try {
    const primaryType =
      (settings.interviewTypes && settings.interviewTypes[0]) || 'behavioral';

    const bank = questionBankByType[primaryType];
    if (bank && bank.length > 0) {
      const used = new Set(previousQuestions || []);
      const remaining = bank.filter((q) => !used.has(q));
      if (remaining.length > 0) {
        return remaining[0];
      }
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const normalizedPrevious = previousQuestions.map((q) =>
      (q || '').trim().toLowerCase()
    );
    const maxAttempts = 3;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const prompt = `You are an expert interview coach. Generate a ${settings.difficulty} level interview question for a ${settings.seniority} ${settings.role} position at ${settings.company}.

Interview types to focus on: ${settings.interviewTypes.join(', ')}.

${previousQuestions.length > 0
  ? `You must NOT repeat or rephrase ANY of these previous questions: ${previousQuestions.join(' | ')}. The new question must be clearly different in wording and content.`
  : ''}

Return ONLY the question text, no additional explanation. Do not include numbering, quotes, or any extra text.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const question = response.text().trim();
      const normalized = question.toLowerCase();
      if (!normalizedPrevious.includes(normalized)) {
        return question;
      }
    }
    return 'Describe a challenging project you worked on recently and how you handled it from start to finish.';
  } catch (error) {
    console.error('Error generating question:', error);
    throw new Error('Failed to generate interview question');
  }
}

export async function evaluateAnswer(question, answer, settings) {
  const primaryType =
    (settings.interviewTypes && settings.interviewTypes[0]) || 'behavioral';

  const feedback = evaluateWithRubric(answer, primaryType);

  return {
    score: feedback.score,
    summary: feedback.summary,
    improvements: feedback.improvements,
    followUpQuestion: feedback.followUpQuestion,
    microExercise: feedback.microExercise,
  };
}

export async function tailorResume(resumeText, role, company, seniority, atsOptimized = true) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    const prompt = `You are a resume optimization expert. ${atsOptimized ? 'Optimize this resume bullet point for ATS (Applicant Tracking System) compatibility while maintaining authenticity.' : 'Rewrite this resume bullet point in a more human-friendly, engaging way while keeping all key information.'}

Role: ${seniority} ${role}
Company: ${company}

Original bullet point:
${resumeText}

${atsOptimized ? 'Focus on: keyword optimization, quantifiable metrics, action verbs, and ATS-friendly formatting.' : 'Focus on: storytelling, impact, readability, and human appeal while maintaining professionalism.'}

Return ONLY the optimized bullet point, no additional explanation.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error('Error tailoring resume:', error);
    throw new Error('Failed to tailor resume');
  }
}

export function getNextGenericQuestionByType(settings, askedCount = 0) {
  const types = settings.interviewTypes && settings.interviewTypes.length > 0
    ? settings.interviewTypes
    : ['behavioral', 'coding', 'system-design'];

  const typeIndex = askedCount % types.length;
  const type = types[typeIndex];

  if (type === 'coding') {
    return 'Explain a time you optimized the performance of a critical piece of code. What was the bottleneck and how did you fix it?';
  }

  if (type === 'system-design') {
    return 'How would you design a scalable system to handle millions of daily active users for a social media feed? Describe key components and trade-offs.';
  }

  if (type === 'product') {
    return 'Walk me through how you would prioritize features for the next release of our core product.';
  }

  if (type === 'leadership') {
    return 'Describe a situation where you had to lead a team through a difficult change. How did you handle resistance?';
  }

  if (type === 'case') {
    return 'A client’s user growth has stalled over the last two quarters. How would you approach diagnosing the problem and proposing solutions?';
  }

  return 'Tell me about a challenging project you worked on recently and how you handled it from start to finish.';
}

