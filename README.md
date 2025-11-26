# InterviewCoach-X

AI-powered interview coaching platform with resume optimization features.

## Features

- 🎯 **Interview Practice Sessions** - Practice with customizable settings (role, seniority, company, difficulty, interview types)
- 📊 **AI-Powered Feedback** - Get scores (0-10), summaries, improvements, follow-up questions, and micro-exercises
- 📝 **Resume Tailoring** - Optimize resume bullets for ATS compatibility or human readability
- 🔐 **Authentication** - Secure login/logout with JWT
- 🤖 **ML Integration** - Powered by Google Gemini API

## Tech Stack

- **Frontend**: React + JavaScript (JSX) + Vite
- **Backend**: Node.js + Express + JavaScript (ES Modules)
- **Database**: MongoDB with Mongoose
- **AI/ML**: Google Gemini API
- **Authentication**: JWT

## Setup

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Configure environment variables:**
   - Copy `backend/env.example` to `backend/.env`
   - Add your configuration:
     ```
     GEMINI_API_KEY=your-api-key-here
     JWT_SECRET=your-secret-key
     MONGODB_URI=mongodb://localhost:27017/interviewcoach
     PORT=5000
     ```
   - For MongoDB Atlas (cloud), use:
     ```
     MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/interviewcoach?retryWrites=true&w=majority
     ```
   - See `MONGODB_SETUP.md` for detailed MongoDB setup instructions

3. **Run the application:**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on `http://localhost:5000`
   - Frontend dev server on `http://localhost:3000`

## Usage

1. Register/Login to create an account
2. Configure your interview session settings:
   - Role/Topic
   - Seniority level
   - Company/Industry
   - Difficulty (easy/medium/hard)
   - Interview types (behavioral, system-design, coding, case, product, leadership)
3. Start practicing and receive AI-powered feedback
4. Use Resume Tailor to optimize your resume bullets

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Interview
- `POST /api/interview/start` - Start new interview session
- `GET /api/interview/sessions` - Get user's sessions
- `GET /api/interview/sessions/:id` - Get specific session
- `POST /api/interview/sessions/:id/answer` - Submit answer and get feedback

### Resume
- `POST /api/resume/tailor` - Tailor resume bullet point

## Notes

- The application uses external APIs (Gemini) for AI features. Users are warned before data is sent.
- Data is stored in MongoDB. See `MONGODB_SETUP.md` for setup instructions.
- For production, use MongoDB Atlas (free tier available) or a managed MongoDB service.

## License

MIT

