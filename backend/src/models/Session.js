import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
  },
  answer: {
    type: String,
    default: null,
  },
  feedback: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },
}, { _id: false });

const sessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  settings: {
    role: {
      type: String,
      required: true,
    },
    seniority: {
      type: String,
      required: true,
    },
    company: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    interviewTypes: [{
      type: String,
    }],
  },
  questions: [questionSchema],
}, {
  timestamps: true,
});

const Session = mongoose.model('Session', sessionSchema);

export default Session;

