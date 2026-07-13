/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';
import { StudentProfile, ParentProfile, ActivityLog, DatabaseState } from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize file-based DB
const DB_FILE = path.join(process.cwd(), 'src/data/db.json');

// Ensure parent folder exists
const dbDir = path.dirname(DB_FILE);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Preloaded mock accounts and state
const INITIAL_STATE: DatabaseState = {
  students: {
    'student-alex': {
      id: 'student-alex',
      name: 'Alex Tan',
      role: 'student',
      streak: 3,
      lastActiveDate: '2026-07-11',
      xp: 140,
      gems: 120,
      hearts: 5,
      maxHearts: 5,
      completedLessons: ['quad-1'],
      topicAccuracy: { 'quadratic-functions': 85 },
      topicCompletedCount: { 'quadratic-functions': 1 },
      badges: ['badge-1', 'badge-2'],
      streakFreezeCount: 1,
      linkedParentCode: 'P-999',
      dailyGoalXp: 30
    },
    'student-emily': {
      id: 'student-emily',
      name: 'Emily Smith',
      role: 'student',
      streak: 0,
      lastActiveDate: null,
      xp: 20,
      gems: 30,
      hearts: 4,
      maxHearts: 5,
      completedLessons: [],
      topicAccuracy: {},
      topicCompletedCount: {},
      badges: [],
      streakFreezeCount: 0,
      linkedParentCode: 'P-999',
      dailyGoalXp: 50
    }
  },
  parents: {
    'parent-mom': {
      id: 'parent-mom',
      name: 'Sarah Tan (Parent)',
      role: 'parent',
      linkedStudentCode: 'P-999',
      linkedStudents: ['student-alex', 'student-emily']
    }
  },
  activityLogs: [
    {
      id: 'log-1',
      studentId: 'student-alex',
      studentName: 'Alex Tan',
      topicId: 'quadratic-functions',
      topicTitle: 'Functions & Quadratics',
      lessonId: 'quad-1',
      lessonTitle: 'Quadratic Equations & Roots',
      xpEarned: 50,
      accuracy: 85,
      timestamp: '2026-07-11T16:45:00Z',
      aiTutorAsked: false
    },
    {
      id: 'log-2',
      studentId: 'student-alex',
      studentName: 'Alex Tan',
      topicId: 'quadratic-functions',
      topicTitle: 'Functions & Quadratics',
      lessonId: 'quad-1',
      lessonTitle: 'Quadratic Equations & Roots',
      xpEarned: 10,
      accuracy: 100,
      timestamp: '2026-07-11T17:02:00Z',
      aiTutorAsked: true,
      aiTutorQuery: 'How do I solve x^2 - 5x + 6 = 0?',
      aiTutorResponse: 'Factoring gives (x-2)(x-3) = 0.'
    }
  ]
};

// Load database state
function loadDb(): DatabaseState {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error reading db.json, using fallback state:', err);
  }
  return INITIAL_STATE;
}

// Save database state
function saveDb(state: DatabaseState) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving db.json:', err);
  }
}

// Initialize db
let dbState = loadDb();
if (!fs.existsSync(DB_FILE)) {
  saveDb(dbState);
}

// Lazy load Gemini AI Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// --- API ENDPOINTS ---

// Check server status
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Authentication endpoints
app.post('/api/auth/login', (req, res) => {
  const { name, role, parentCode } = req.body;
  if (!name) {
    res.status(400).json({ error: 'Name is required' });
    return;
  }

  dbState = loadDb();

  const formattedName = name.trim();
  const matchedRole = role === 'parent' ? 'parent' : 'student';

  if (matchedRole === 'parent') {
    // Parent Login / Register
    // Try to find parent by name
    let parent = Object.values(dbState.parents).find(p => p.name.toLowerCase() === formattedName.toLowerCase());
    if (!parent) {
      const newCode = `P-${Math.floor(100 + Math.random() * 900)}`;
      parent = {
        id: `parent-${Date.now()}`,
        name: formattedName,
        role: 'parent',
        linkedStudentCode: newCode,
        linkedStudents: []
      };
      dbState.parents[parent.id] = parent;
      saveDb(dbState);
    }
    res.json({ user: parent });
  } else {
    // Student Login / Register
    let student = Object.values(dbState.students).find(s => s.name.toLowerCase() === formattedName.toLowerCase());
    if (!student) {
      student = {
        id: `student-${Date.now()}`,
        name: formattedName,
        role: 'student',
        streak: 0,
        lastActiveDate: null,
        xp: 0,
        gems: 20,
        hearts: 5,
        maxHearts: 5,
        completedLessons: [],
        topicAccuracy: {},
        topicCompletedCount: {},
        badges: [],
        streakFreezeCount: 0,
        linkedParentCode: parentCode || null,
        dailyGoalXp: 30
      };
      dbState.students[student.id] = student;

      // If registered with parent code, link them right away
      if (parentCode) {
        const parent = Object.values(dbState.parents).find(p => p.linkedStudentCode === parentCode);
        if (parent) {
          parent.linkedStudents.push(student.id);
        }
      }

      saveDb(dbState);
    }
    res.json({ user: student });
  }
});

// Get profile
app.get('/api/students/:id', (req, res) => {
  dbState = loadDb();
  const student = dbState.students[req.params.id];
  if (!student) {
    res.status(404).json({ error: 'Student profile not found' });
    return;
  }
  res.json(student);
});

// Update profile
app.put('/api/students/:id', (req, res) => {
  dbState = loadDb();
  const student = dbState.students[req.params.id];
  if (!student) {
    res.status(404).json({ error: 'Student profile not found' });
    return;
  }

  // Update fields
  const updates = req.body;
  const updatedStudent = { ...student, ...updates };
  dbState.students[req.params.id] = updatedStudent;
  saveDb(dbState);
  res.json(updatedStudent);
});

// Get parent profile & link summaries
app.get('/api/parents/:id', (req, res) => {
  dbState = loadDb();
  const parent = dbState.parents[req.params.id];
  if (!parent) {
    res.status(404).json({ error: 'Parent profile not found' });
    return;
  }

  // Fetch children profiles
  const children = parent.linkedStudents.map(id => dbState.students[id]).filter(Boolean);
  
  // Fetch logs related to children
  const logs = dbState.activityLogs.filter(log => parent.linkedStudents.includes(log.studentId));

  res.json({
    profile: parent,
    students: children,
    logs
  });
});

// Link Student manually
app.post('/api/students/:id/link-parent', (req, res) => {
  const { parentCode } = req.body;
  if (!parentCode) {
    res.status(400).json({ error: 'Parent code is required' });
    return;
  }

  dbState = loadDb();
  const student = dbState.students[req.params.id];
  if (!student) {
    res.status(404).json({ error: 'Student not found' });
    return;
  }

  const parent = Object.values(dbState.parents).find(p => p.linkedStudentCode.trim().toUpperCase() === parentCode.trim().toUpperCase());
  if (!parent) {
    res.status(404).json({ error: 'Invalid Parent Code. Please double check with your teacher/parent!' });
    return;
  }

  // Perform linking
  student.linkedParentCode = parent.linkedStudentCode;
  if (!parent.linkedStudents.includes(student.id)) {
    parent.linkedStudents.push(student.id);
  }

  saveDb(dbState);
  res.json({ student, parent });
});

// Add activity logs
app.post('/api/activity-logs', (req, res) => {
  const log: ActivityLog = {
    id: `log-${Date.now()}`,
    ...req.body,
    timestamp: new Date().toISOString()
  };

  dbState = loadDb();
  dbState.activityLogs.unshift(log); // newest first
  saveDb(dbState);
  res.json(log);
});

// --- AI TUTOR ENDPOINT (WITH THINKING MODE) ---
app.post('/api/gemini/tutor', async (req, res) => {
  const { questionText, expression, currentAnswer, topicTitle, userName } = req.body;

  if (!questionText) {
    res.status(400).json({ error: 'Question text is required' });
    return;
  }

  const client = getGeminiClient();

  if (!client) {
    // Simulated fallback in case there is no API key configured.
    // This provides an extremely smooth out-of-the-box fallback description
    // with detailed fake reasoning to show what the visual thinking looks like.
    console.log('Gemini API key is not set. Using hyper-detailed fallback.');
    setTimeout(() => {
      res.json({
        reasoningSteps: [
          `Analysing student query for Additional Mathematics Topic: "${topicTitle || 'General Mathematics'}"`,
          `Checking equation or expression: "${expression || 'N/A'}"`,
          "Breaking down the algebraic components to find common sticking points for teenagers.",
          "Constructing a step-by-step guidance strategy that guides without giving away the direct result.",
          "Formatting the response as structured JSON to ensure visual modularity in the frontend."
        ],
        hint: `Hey ${userName || 'there'}! Double check the sign of your coefficients. For quadratic equations or curves, remember that the constant term controls the y-intercept, while the x-term affects the line of symmetry. Try completing the square to rewrite it!`,
        explanation: `To solve this additional math problem, we look at the main formula. If we have ax² + bx + c, the roots are calculated as x = [-b ± √(b² - 4ac)] / 2a. Check if you made an arithmetic error when calculating the discriminant term under the square root!`
      });
    }, 1500);
    return;
  }

  try {
    const systemPrompt = `You are "Pi-Bot", a gamified, friendly, and expert Additional Mathematics AI tutor for teenagers.
Your mission is to help students solve difficult additional math equations (such as Calculus, Quadratics, Trigonometry, and Coordinates).
You MUST provide high-quality mathematical instruction.
Do NOT give the exact final answer directly. Instead, provide deep analytical hints and conceptual guides that teach them the methodology so they can solve it themselves.
Since the user is a teenager, write in a motivating, supportive, and engaging tone.

You must respond with a JSON object containing:
1. reasoningSteps: An array of strings representing your internal step-by-step calculations and deep "thoughts" to solve the problem (displayed to the user as "AI's Deep Reasoning"). Keep them technically precise and clear.
2. hint: A friendly, motivating hint that tells the student exactly where to look or what mathematical step to do next, without solving it fully.
3. explanation: A simple, step-by-step conceptual breakdown of the math formulas involved.`;

    const userPrompt = `
Student Name: ${userName || 'Student'}
Additional Mathematics Topic: ${topicTitle || 'General'}
Question: ${questionText}
Math Expression: ${expression || 'N/A'}
Student's Current Input/Attempt: ${currentAnswer || 'Stuck/No answer yet'}

Please generate:
- Your step-by-step high-level thinking process to solve this problem.
- A friendly, encouraging hint for high school students.
- A general conceptual explanation of the mathematical process.
`;

    // MUST use 'gemini-3.1-pro-preview' and set thinkingLevel to HIGH, as instructed by thinking mode metadata
    const response = await client.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.HIGH
        },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reasoningSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "The AI's deep mathematical logic and step-by-step reasoning steps."
            },
            hint: {
              type: Type.STRING,
              description: "A friendly, motivating math hint for teenagers."
            },
            explanation: {
              type: Type.STRING,
              description: "A conceptual explanation of the formula or solving process."
            }
          },
          required: ['reasoningSteps', 'hint', 'explanation']
        }
      }
    });

    if (response && response.text) {
      const parsed = JSON.parse(response.text.trim());
      res.json(parsed);
    } else {
      throw new Error('Empty response from Gemini AI');
    }
  } catch (error: any) {
    console.error('Error during Gemini API call:', error);
    res.status(500).json({
      error: 'Failed to generate AI Tutor assistance',
      details: error.message
    });
  }
});


// --- VITE MIDDLEWARE & STATIC SERVING ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Axiom Math Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
