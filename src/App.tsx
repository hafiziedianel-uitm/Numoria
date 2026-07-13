/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Users,
  Store,
  Compass,
  Trophy,
  Brain,
  Sparkles,
  Heart,
  Flame,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StudentProfile, ParentProfile, Lesson, ActivityLog } from './types';
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';
import ParentDashboard from './components/ParentDashboard';
import ShopAndBadges from './components/ShopAndBadges';
import LessonWindow from './components/LessonWindow';

export default function App() {
  const [user, setUser] = useState<StudentProfile | ParentProfile | null>(null);
  
  // Student specific tabs: 'learn' | 'shop'
  // Parent specific tabs: 'monitor'
  const [activeTab, setActiveTab] = useState<string>('learn');
  
  // Active in-game lesson
  const [activeLesson, setActiveLesson] = useState<{
    lesson: Lesson;
    topicTitle: string;
  } | null>(null);

  // Parent monitoring details loaded from server
  const [parentStudents, setParentStudents] = useState<StudentProfile[]>([]);
  const [parentLogs, setParentLogs] = useState<ActivityLog[]>([]);

  // Periodically sync parent analytics if logged in as parent
  const fetchParentData = async (parentId: string) => {
    try {
      const res = await fetch(`/api/parents/${parentId}`);
      if (res.ok) {
        const data = await res.json();
        setParentStudents(data.students || []);
        setParentLogs(data.logs || []);
      }
    } catch (err) {
      console.error('Error fetching parent monitoring data:', err);
    }
  };

  // Sync student data to backend
  const syncStudentProfile = async (profile: StudentProfile) => {
    try {
      await fetch(`/api/students/${profile.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
    } catch (err) {
      console.error('Failed to sync student data to cloud:', err);
    }
  };

  const handleLogin = async (name: string, role: 'student' | 'parent', parentCode?: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, role, parentCode })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        if (data.user.role === 'parent') {
          setActiveTab('monitor');
          fetchParentData(data.user.id);
        } else {
          setActiveTab('learn');
        }
      }
    } catch (err) {
      console.error('Auth error:', err);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setParentStudents([]);
    setParentLogs([]);
  };

  // Student Link with Parent Code manually
  const handleLinkParent = async (code: string) => {
    if (!user || user.role !== 'student') return;
    const res = await fetch(`/api/students/${user.id}/link-parent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parentCode: code })
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Linking failed");
    }

    const data = await res.json();
    setUser(data.student);
  };

  // Refill hearts using Gems
  const handleRefillHearts = async () => {
    if (!user || user.role !== 'student') return;
    if (user.gems < 50) {
      alert("You need at least 50 Gems to buy a Heart Refill!");
      return;
    }

    const updated: StudentProfile = {
      ...user,
      hearts: 5,
      gems: user.gems - 50
    };
    setUser(updated);
    await syncStudentProfile(updated);
  };

  // Lose 1 heart during lesson
  const handleHeartLost = async (currentHearts: number) => {
    if (!user || user.role !== 'student') return;
    const updated: StudentProfile = {
      ...user,
      hearts: currentHearts
    };
    setUser(updated);
    await syncStudentProfile(updated);
  };

  // Buy item from shop
  const handleBuyItem = async (
    itemId: string,
    cost: number,
    type: 'heart_refill' | 'streak_freeze' | 'custom_avatar'
  ) => {
    if (!user || user.role !== 'student') return;
    if (user.gems < cost) {
      alert("Insufficient gems!");
      return;
    }

    let updated: StudentProfile = { ...user };

    if (type === 'heart_refill') {
      updated.hearts = 5;
    } else if (type === 'streak_freeze') {
      updated.streakFreezeCount += 1;
    } else if (type === 'custom_avatar') {
      updated.badges = [...updated.badges, 'gold-owl-avatar'];
    }

    updated.gems -= cost;
    setUser(updated);
    await syncStudentProfile(updated);
    alert(`Success! Purchased ${itemId.replace('shop-', '').replace('-', ' ')}.`);
  };

  // Complete a lesson and accumulate XP/Gems/Streak
  const handleLessonComplete = async (
    xpEarned: number,
    gemsEarned: number,
    accuracy: number,
    aiTutorUsed: boolean
  ) => {
    if (!user || user.role !== 'student' || !activeLesson) return;

    const lessonId = activeLesson.lesson.id;
    const topicId = activeLesson.lesson.topicId;

    // Check if streak increases (if daily task done)
    const todayStr = new Date().toISOString().split('T')[0];
    let newStreak = user.streak;
    if (user.lastActiveDate !== todayStr) {
      newStreak += 1;
    }

    // Accumulate stats
    const completedList = user.completedLessons.includes(lessonId)
      ? user.completedLessons
      : [...user.completedLessons, lessonId];

    // Calc average accuracy per topic
    const currentCompletedInTopic = completedList.filter(id => id.startsWith(topicId.substring(0, 4))).length;
    const currentAcc = user.topicAccuracy[topicId] || 0;
    const totalCount = user.topicCompletedCount[topicId] || 0;
    const newAccuracy = Math.round((currentAcc * totalCount + accuracy) / (totalCount + 1));

    // Badge Unlocks Check
    const finalXp = user.xp + xpEarned;
    const earnedBadges = [...user.badges];
    
    if (finalXp >= 30 && !earnedBadges.includes('badge-1')) earnedBadges.push('badge-1');
    if (finalXp >= 100 && !earnedBadges.includes('badge-2')) earnedBadges.push('badge-2');
    if (finalXp >= 250 && !earnedBadges.includes('badge-3')) earnedBadges.push('badge-3');
    if (finalXp >= 500 && !earnedBadges.includes('badge-4')) earnedBadges.push('badge-4');

    const updatedStudent: StudentProfile = {
      ...user,
      xp: finalXp,
      gems: user.gems + gemsEarned,
      streak: newStreak,
      lastActiveDate: todayStr,
      completedLessons: completedList,
      topicCompletedCount: {
        ...user.topicCompletedCount,
        [topicId]: (user.topicCompletedCount[topicId] || 0) + 1
      },
      topicAccuracy: {
        ...user.topicAccuracy,
        [topicId]: newAccuracy
      },
      badges: earnedBadges
    };

    // 1. Sync student profile to backend
    setUser(updatedStudent);
    await syncStudentProfile(updatedStudent);

    // 2. Log activity to backend for Parent/Teacher monitoring
    try {
      await fetch('/api/activity-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: user.id,
          studentName: user.name,
          topicId,
          topicTitle: activeLesson.topicTitle,
          lessonId,
          lessonTitle: activeLesson.lesson.title,
          xpEarned,
          accuracy,
          aiTutorAsked: aiTutorUsed,
          aiTutorQuery: aiTutorUsed ? `I struggled solving ${activeLesson.lesson.title}` : undefined,
          aiTutorResponse: aiTutorUsed ? 'Pi-Bot provided step-by-step guidance.' : undefined
        })
      });
    } catch (err) {
      console.error('Error logging study activities:', err);
    }

    // 3. Reset states
    setActiveLesson(null);
  };

  // Parent goal updating callback
  const handleSetDailyGoal = async (studentId: string, newGoal: number) => {
    try {
      // 1. Fetch current student
      const res = await fetch(`/api/students/${studentId}`);
      if (res.ok) {
        const student = await res.json();
        // 2. Update and put
        const updated = { ...student, dailyGoalXp: newGoal };
        await fetch(`/api/students/${studentId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updated)
        });
        // 3. Refresh parent profiles state
        if (user) {
          fetchParentData(user.id);
        }
      }
    } catch (err) {
      console.error('Error setting student daily target:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans flex flex-col justify-between">
      
      {/* HEADER BAR */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 py-4.5 px-6 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-100">
              <GraduationCap className="w-5.5 h-5.5 text-white" />
            </div>
            <div>
              <span className="font-bold text-base text-slate-900 tracking-tight">Axiom Math</span>
              <span className="text-[10px] bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-full ml-2">
                Beta
              </span>
            </div>
          </div>

          {/* Connected User Badge */}
          {user && (
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500 hidden sm:inline">
                Logged in as:
              </span>
              <span className={`text-xs font-black px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                user.role === 'parent' 
                  ? 'bg-teal-50 border-teal-200 text-teal-800' 
                  : 'bg-indigo-50 border-indigo-200 text-indigo-800'
              }`}>
                {user.role === 'parent' ? <Users className="w-3.5 h-3.5" /> : <GraduationCap className="w-3.5 h-3.5" />}
                {user.name}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-6xl w-full mx-auto py-8">
        {!user ? (
          <AuthScreen onLogin={handleLogin} />
        ) : (
          <div className="space-y-6">
            
            {/* IN-QUIZ ACTIVE WINDOW MODAL */}
            {activeLesson && user.role === 'student' && (
              <LessonWindow
                lesson={activeLesson.lesson}
                topicTitle={activeLesson.topicTitle}
                student={user as StudentProfile}
                onClose={() => setActiveLesson(null)}
                onLessonComplete={handleLessonComplete}
                onHeartLost={handleHeartLost}
                onRefillHearts={handleRefillHearts}
              />
            )}

            {/* MAIN CONTENT INNER ROUTER */}
            <div className="pb-24 sm:pb-8">
              {activeTab === 'learn' && user.role === 'student' && (
                <Dashboard
                  student={user as StudentProfile}
                  onLogout={handleLogout}
                  onStartLesson={(lesson, title) => setActiveLesson({ lesson, topicTitle: title })}
                  onLinkParent={handleLinkParent}
                  onRefillHearts={handleRefillHearts}
                />
              )}

              {activeTab === 'shop' && user.role === 'student' && (
                <ShopAndBadges
                  student={user as StudentProfile}
                  onBuyItem={handleBuyItem}
                />
              )}

              {activeTab === 'monitor' && user.role === 'parent' && (
                <ParentDashboard
                  parent={user as ParentProfile}
                  students={parentStudents}
                  logs={parentLogs}
                  onSetDailyGoal={handleSetDailyGoal}
                  onRefresh={() => fetchParentData(user.id)}
                />
              )}
            </div>

          </div>
        )}
      </main>

      {/* PERSISTENT TAB BAR NAVIGATION (Only displays if user is logged in) */}
      {user && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 py-3.5 px-6 shadow-2xl z-20 flex justify-center gap-6">
          {user.role === 'student' ? (
            <>
              <button
                onClick={() => setActiveTab('learn')}
                className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
                  activeTab === 'learn'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>Learning Path</span>
              </button>
              <button
                onClick={() => setActiveTab('shop')}
                className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
                  activeTab === 'shop'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <Store className="w-4 h-4" />
                <span>Shop &amp; Badges</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                setActiveTab('monitor');
                fetchParentData(user.id);
              }}
              className="px-6 py-3 rounded-2xl text-xs font-bold bg-teal-600 text-white shadow-md shadow-teal-100 flex items-center gap-2"
            >
              <Users className="w-4 h-4" />
              <span>Refresh Parent Monitor</span>
            </button>
          )}
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        <p>© 2026 Axiom Math. Crafted for Teenagers Mastering Advanced High School Mathematics.</p>
      </footer>

    </div>
  );
}
