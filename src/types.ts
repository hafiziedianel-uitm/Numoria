/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'student' | 'parent';

export interface StudentProfile {
  id: string;
  name: string;
  role: 'student';
  streak: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  xp: number;
  gems: number;
  hearts: number;
  maxHearts: number;
  completedLessons: string[]; // lessonIds
  topicAccuracy: Record<string, number>; // topicId -> accuracy percentage (0-100)
  topicCompletedCount: Record<string, number>; // topicId -> count
  badges: string[]; // badgeIds
  streakFreezeCount: number;
  linkedParentCode: string | null;
  dailyGoalXp: number;
}

export interface ParentProfile {
  id: string;
  name: string;
  role: 'parent';
  linkedStudentCode: string; // The code that students can enter, or we auto-generate
  linkedStudents: string[]; // list of studentIds
}

export interface Topic {
  id: string;
  title: string;
  description: string;
  iconName: string;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  topicId: string;
  title: string;
  description: string;
  questions: Question[];
}

export interface Question {
  id: string;
  type: 'multiple-choice' | 'input' | 'true-false';
  questionText: string;
  options?: string[]; // for multiple choice
  correctAnswer: string; // exact string or choice index/text
  hints: string[];
  explanation: string;
  expression?: string; // LaTeX-style or text representation of formula
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlockedAtXp: number;
}

export interface ShopItem {
  id: string;
  title: string;
  description: string;
  cost: number;
  iconName: string;
  type: 'heart_refill' | 'streak_freeze' | 'custom_avatar';
}

export interface ActivityLog {
  id: string;
  studentId: string;
  studentName: string;
  topicId: string;
  topicTitle: string;
  lessonId: string;
  lessonTitle: string;
  xpEarned: number;
  accuracy: number;
  timestamp: string;
  aiTutorAsked: boolean;
  aiTutorQuery?: string;
  aiTutorResponse?: string;
}

export interface DatabaseState {
  students: Record<string, StudentProfile>;
  parents: Record<string, ParentProfile>;
  activityLogs: ActivityLog[];
}
