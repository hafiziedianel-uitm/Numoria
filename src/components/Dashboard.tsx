/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  BookOpen,
  Award,
  Flame,
  Heart,
  Brain,
  ChevronRight,
  Sparkles,
  Lock,
  Compass,
  CheckCircle,
  Activity,
  Layers,
  TrendingUp,
  User,
  LogOut,
  Target,
  RefreshCw,
  ChevronLeft
} from 'lucide-react';
import { motion } from 'motion/react';
import { StudentProfile, Topic, Lesson } from '../types';
import { MATH_TOPICS } from '../data/mathData';

interface DashboardProps {
  student: StudentProfile;
  onLogout: () => void;
  onStartLesson: (lesson: Lesson, topicTitle: string) => void;
  onLinkParent: (code: string) => Promise<void>;
  onRefillHearts: () => void;
}

const getTopicIcon = (iconName: string) => {
  const css = "w-6 h-6 text-indigo-600";
  switch (iconName) {
    case 'Activity': return <Activity className={css} />;
    case 'Compass': return <Compass className={css} />;
    case 'Layers': return <Layers className={css} />;
    case 'TrendingUp': return <TrendingUp className={css} />;
    default: return <BookOpen className={css} />;
  }
};

export default function Dashboard({ student, onLogout, onStartLesson, onLinkParent, onRefillHearts }: DashboardProps) {
  const [selectedTopicId, setSelectedTopicId] = useState<string>('quadratic-functions');
  const [parentCodeInput, setParentCodeInput] = useState('');
  const [linkingLoading, setLinkingLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const selectedTopic = MATH_TOPICS.find(t => t.id === selectedTopicId) || MATH_TOPICS[0];

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentCodeInput.trim()) return;
    setLinkingLoading(true);
    try {
      await onLinkParent(parentCodeInput.trim());
      setParentCodeInput('');
      alert("Successfully linked with parent/teacher!");
    } catch (err: any) {
      alert(err.message || "Failed to link with parent/teacher code.");
    } finally {
      setLinkingLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-8 font-sans">
      
      {/* 1. STUDENT QUICK STATS HEADER BAR */}
      <div className="bg-white border border-slate-200 rounded-[24px] p-6 flex flex-wrap items-center justify-between gap-6 shadow-sm">
        
        {/* Left Side: Student Avatar & Quick Greeting */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-center relative">
            <User className="w-6 h-6 text-indigo-600" />
            {student.streak >= 3 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white rounded-full p-0.5" title="On a streak!">
                <Flame className="w-3.5 h-3.5 fill-white" />
              </span>
            )}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <span>Hey, {student.name}!</span>
              {student.badges.includes('gold-owl-avatar') && (
                <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" title="Golden Numoria Badge" />
              )}
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              {student.linkedParentCode 
                ? `Cloud Monitored (Code: ${student.linkedParentCode})` 
                : 'Account not linked with a teacher'}
            </p>
          </div>
        </div>

        {/* Right Side: Duolingo-style Stats Row */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          {/* XP */}
          <div className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-full" title="Total XP Points">
            <span className="text-sm font-extrabold text-indigo-500">🔥</span>
            <span className="text-sm font-bold text-indigo-700">{student.xp} XP</span>
          </div>

          {/* Hearts */}
          <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-100 px-3 py-1.5 rounded-full" title="Hearts Remaining">
            <Heart className={`w-4 h-4 ${student.hearts > 0 ? 'text-rose-500 fill-rose-500 animate-pulse' : 'text-slate-300'}`} />
            <span className="text-sm font-bold text-rose-700">{student.hearts}</span>
            {student.hearts < 5 && (
              <button
                onClick={onRefillHearts}
                className="text-[10px] bg-white hover:bg-rose-100 text-rose-600 font-extrabold px-2 py-0.5 rounded-lg border border-rose-200 transition-all ml-1"
              >
                Refill
              </button>
            )}
          </div>

          {/* Gems */}
          <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-100 px-3 py-1.5 rounded-full" title="Gems Balance">
            <span className="text-sm">💎</span>
            <span className="text-sm font-bold text-amber-700">{student.gems}</span>
          </div>

          {/* Streak */}
          <div className="flex items-center gap-1.5 bg-orange-50 border border-orange-100 px-3 py-1.5 rounded-full" title="Daily Streak count">
            <Flame className={`w-4 h-4 ${student.streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-slate-300'}`} />
            <span className="text-sm font-bold text-orange-700">{student.streak} Day</span>
          </div>

          {/* Settings Trigger */}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 bg-white hover:bg-slate-50 rounded-xl text-slate-500 transition-colors border border-slate-200"
            title="Account Linking"
          >
            <User className="w-4 h-4" />
          </button>

          {/* Logout */}
          <button
            onClick={onLogout}
            className="p-2 hover:bg-rose-100 rounded-xl text-rose-600 transition-colors border border-rose-100 bg-rose-50/50"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Settings / Parent Link Drawer */}
      {showSettings && (
        <div className="bg-white border border-slate-200 rounded-[24px] p-6 relative shadow-sm">
          <button 
            onClick={() => setShowSettings(false)}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold"
          >
            ✕
          </button>
          <div className="max-w-md space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
              <Target className="w-5 h-5 text-indigo-600" />
              Parent &amp; Teacher Access Link
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Link your Numoria study account to your parent or high-school mathematics teacher so they can view your accuracy logs and set your daily XP goal!
            </p>
            {student.linkedParentCode ? (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-2xl font-semibold">
                ✓ Account currently connected. Monitored under code: <strong>{student.linkedParentCode}</strong>
              </div>
            ) : (
              <form onSubmit={handleLinkSubmit} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter Parent Code (e.g. P-999)"
                  value={parentCodeInput}
                  onChange={(e) => setParentCodeInput(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={linkingLoading}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-5 rounded-xl text-xs font-bold transition-all"
                >
                  {linkingLoading ? 'Linking...' : 'Link'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 2. TOPICS TAB NAVIGATION GRID */}
      <div className="space-y-3">
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">
          Additional Math Chapters
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {MATH_TOPICS.map((topic) => {
            const isSelected = selectedTopicId === topic.id;
            const completedCount = student.topicCompletedCount[topic.id] || 0;
            const accuracy = student.topicAccuracy[topic.id] || 0;

            return (
              <button
                key={topic.id}
                onClick={() => setSelectedTopicId(topic.id)}
                className={`p-4 rounded-[20px] border text-left transition-all ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50/30 shadow-sm'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`p-2 rounded-xl ${isSelected ? 'bg-indigo-100' : 'bg-slate-100'}`}>
                    {getTopicIcon(topic.iconName)}
                  </div>
                  {completedCount > 0 && (
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 font-extrabold px-2 py-0.5 rounded-full border border-emerald-100">
                      ✓ Done
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-slate-900 text-xs mt-3 leading-snug">{topic.title}</h3>
                {completedCount > 0 && (
                  <p className="text-[10px] text-emerald-600 font-bold mt-1">Accuracy: {accuracy}%</p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. LESSON LEARNING TREE VIEW */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Vertical Path of Lessons */}
        <div className="md:col-span-8 bg-white border border-slate-200 rounded-[24px] p-8 space-y-6 shadow-sm">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-2xl font-bold text-slate-900">{selectedTopic.title}</h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{selectedTopic.description}</p>
          </div>

          <div className="flex flex-col items-center py-6 space-y-6">
            {selectedTopic.lessons.map((lesson, idx) => {
              // Rule for locked lessons: All lessons after index 0 are unlocked if the previous one is in completedLessons
              const isUnlocked = idx === 0 || student.completedLessons.includes(selectedTopic.lessons[idx - 1].id);
              const isCompleted = student.completedLessons.includes(lesson.id);

              return (
                <div key={lesson.id} className="flex flex-col items-center text-center space-y-3 w-full max-w-md">
                  {/* Visual Node Path Circle with 3D Duolingo shadow button layout */}
                  <motion.button
                    whileHover={isUnlocked ? { scale: 1.03 } : {}}
                    whileTap={isUnlocked ? { scale: 0.97 } : {}}
                    disabled={!isUnlocked}
                    onClick={() => onStartLesson(lesson, selectedTopic.title)}
                    className={`w-20 h-20 rounded-full flex items-center justify-center transition-all relative ${
                      isCompleted
                        ? 'bg-emerald-500 border-b-[8px] border-emerald-700 hover:bg-emerald-400 hover:border-emerald-600 text-white active:translate-y-[4px] active:border-b-[4px]'
                        : isUnlocked
                          ? 'bg-indigo-600 border-b-[8px] border-indigo-800 hover:bg-indigo-500 hover:border-indigo-700 text-white active:translate-y-[4px] active:border-b-[4px]'
                          : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle className="w-8 h-8" />
                    ) : isUnlocked ? (
                      <span className="text-xl font-bold">{idx + 1}</span>
                    ) : (
                      <Lock className="w-5 h-5" />
                    )}

                    {/* Unlocked active pulsing indicator */}
                    {isUnlocked && !isCompleted && (
                      <div className="absolute inset-0 rounded-full border-4 border-indigo-400 animate-ping opacity-15" />
                    )}
                  </motion.button>

                  <div className="pt-2">
                    <h4 className="font-bold text-sm text-slate-900">{lesson.title}</h4>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed max-w-xs mx-auto">
                      {lesson.description}
                    </p>
                  </div>

                  {/* Connecting path dash line */}
                  {idx < selectedTopic.lessons.length - 1 && (
                    <div className="w-1 h-12 bg-slate-200 rounded-full my-2" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Mascot Quote & AI Tutor Card */}
        <div className="md:col-span-4 space-y-6">
          {/* Friendly Mascot Card */}
          <div className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-sm relative overflow-hidden">
            <div className="flex gap-4 items-start">
              <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-center flex-shrink-0 text-white text-lg font-black">
                🦉
              </div>
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-indigo-600 uppercase tracking-widest">
                  Numo the Mascot
                </h4>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  "Additional Mathematics is like a game of chess! Learn the formulas as your rules, and every derivative calculation becomes an exciting move."
                </p>
              </div>
            </div>
          </div>

          {/* AI Helper Teaser card */}
          <div className="bg-slate-900 text-white rounded-[24px] p-6 border border-slate-800 space-y-4 shadow-sm">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-indigo-400" />
              <h4 className="font-bold text-sm">Pi-Bot AI Companion</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Have problems with Calculus or Trigonometry homework? Start a quiz and activate the Pi-Bot overlay for deep thinking hints!
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
