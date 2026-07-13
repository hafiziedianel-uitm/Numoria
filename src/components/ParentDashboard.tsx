/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Users,
  Award,
  Flame,
  Activity,
  UserCheck,
  Target,
  Plus,
  Compass,
  AlertTriangle,
  FileSpreadsheet,
  Brain,
  HelpCircle,
  Copy,
  Check
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, RadialBarChart, RadialBar } from 'recharts';
import { ParentProfile, StudentProfile, ActivityLog } from '../types';

interface ParentDashboardProps {
  parent: ParentProfile;
  students: StudentProfile[];
  logs: ActivityLog[];
  onSetDailyGoal: (studentId: string, newGoal: number) => void;
  onRefresh: () => void;
}

export default function ParentDashboard({ parent, students, logs, onSetDailyGoal, onRefresh }: ParentDashboardProps) {
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || '');
  const [copied, setCopied] = useState(false);
  const [goalInputs, setGoalInputs] = useState<Record<string, number>>({});

  const activeStudent = students.find(s => s.id === selectedStudentId) || students[0];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(parent.linkedStudentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGoalSubmit = (studentId: string) => {
    const value = goalInputs[studentId];
    if (value && value > 0) {
      onSetDailyGoal(studentId, value);
      alert(`Success! Updated daily XP goal for student to ${value} XP.`);
    }
  };

  // Convert student topic accuracy to chart-friendly format
  const getChartData = (student: StudentProfile) => {
    if (!student) return [];
    const topicsList = [
      { id: 'quadratic-functions', name: 'Quadratics' },
      { id: 'coordinate-geometry', name: 'Coordinates' },
      { id: 'trigonometric-functions', name: 'Trig' },
      { id: 'differentiation', name: 'Derivatives' },
      { id: 'integration', name: 'Integrals' }
    ];

    return topicsList.map(t => ({
      name: t.name,
      accuracy: student.topicAccuracy[t.id] || 0,
      completed: student.topicCompletedCount[t.id] || 0
    }));
  };

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-8 font-sans">
      
      {/* 1. WELCOME & LINK CODE BAR */}
      <div className="bg-slate-900 text-white rounded-[24px] p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden border border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.12),transparent)] pointer-events-none" />
        <div className="space-y-1 z-10">
          <h1 className="text-2xl font-bold tracking-tight">Parent &amp; Teacher Portal</h1>
          <p className="text-xs text-indigo-200/85">
            Monitor real-time study stats, AI-assistance queries, and set daily targets.
          </p>
        </div>

        {/* Display Code box */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex items-center justify-between gap-6 z-10">
          <div>
            <span className="block text-[10px] font-bold text-indigo-300 uppercase tracking-widest">
              Teen Linking Code
            </span>
            <span className="text-xl font-mono font-bold text-white tracking-wider">
              {parent.linkedStudentCode}
            </span>
          </div>
          <button
            onClick={handleCopyCode}
            className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all text-indigo-200 hover:text-white"
            title="Copy Code to Clipboard"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {students.length === 0 ? (
        /* EMPTY STATE - NO STUDENTS LINKED */
        <div className="bg-white border border-dashed border-slate-300 rounded-[24px] p-12 text-center max-w-lg mx-auto space-y-5 shadow-sm">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
            <Users className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-900">No Student Profiles Linked</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              To start monitoring, give your teen the linking code <strong className="font-mono text-indigo-600">{parent.linkedStudentCode}</strong>.
              They can enter this code in their student settings or during registration.
            </p>
          </div>
          <div className="pt-2">
            <button
              onClick={onRefresh}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
            >
              Refresh Linked List
            </button>
          </div>
        </div>
      ) : (
        /* MAIN DASHBOARD CONTENT */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: STUDENT SELECTION & SCORE CARDS */}
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">
                Monitored Students
              </label>
              <div className="grid grid-cols-1 gap-2">
                {students.map((student) => (
                  <button
                    key={student.id}
                    onClick={() => setSelectedStudentId(student.id)}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      activeStudent?.id === student.id
                        ? 'border-indigo-500 bg-indigo-50/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{student.name}</span>
                      <span className="text-xs bg-indigo-100 text-indigo-700 font-extrabold px-2 py-0.5 rounded-full">
                        {student.xp} XP
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                      <span className="flex items-center gap-0.5">
                        <Flame className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                        {student.streak} Streak
                      </span>
                      <span>•</span>
                      <span>Goal: {student.dailyGoalXp} XP</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Student Stats Cards */}
            {activeStudent && (
              <div className="bg-white border border-slate-200 rounded-[24px] p-6 space-y-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-indigo-600" />
                  Target &amp; Goal Setter
                </h3>

                {/* Daily Goal Form */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                      Daily XP Target for {activeStudent.name}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder={String(activeStudent.dailyGoalXp)}
                        value={goalInputs[activeStudent.id] || ''}
                        onChange={(e) => setGoalInputs({ ...goalInputs, [activeStudent.id]: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-indigo-500 focus:outline-none text-sm text-slate-950 font-medium"
                      />
                      <button
                        onClick={() => handleGoalSubmit(activeStudent.id)}
                        className="px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all"
                      >
                        Set
                      </button>
                    </div>
                  </div>
                </div>

                {/* Status Indicator */}
                <div className="border-t border-slate-100 pt-4 space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-medium">Topic Completion Rate</span>
                    <span className="font-bold text-slate-800">
                      {Object.keys(activeStudent.topicCompletedCount).length} / 5 Topics Started
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-medium">Current Streak Protects</span>
                    <span className="font-bold text-slate-800">
                      {activeStudent.streakFreezeCount} Streak Freezes
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: DETAILED CHARTS & RECENT ACTIVITY LOGS */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Real-time Performance Charts (Recharts) */}
            {activeStudent && (
              <div className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                      Topic Performance Analysis
                    </h3>
                    <p className="text-xs text-slate-500">
                      Accuracy rate (out of 100%) and completed lessons count per chapter.
                    </p>
                  </div>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={getChartData(activeStudent)}
                      margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 12, pt: 10 }} />
                      <Bar name="Accuracy Rate (%)" dataKey="accuracy" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      <Bar name="Completed Quizzes" dataKey="completed" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Study Activity Logs Stream (with AI Tutor Highlights!) */}
            <div className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 tracking-tight">Recent Study Activity</h3>
                  <p className="text-xs text-slate-500">Real-time logs of student submissions, mistakes, and AI help requests.</p>
                </div>
                <Activity className="w-5 h-5 text-indigo-500" />
              </div>

              <div className="space-y-4 max-h-96 overflow-y-auto">
                {logs.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-sm">
                    No recent study records found. The student needs to complete a quiz first!
                  </div>
                ) : (
                  logs.map((log) => (
                    <div key={log.id} className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0 space-y-2">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm text-slate-900 leading-snug">
                            <strong className="text-indigo-600 font-semibold">{log.studentName}</strong> completed{' '}
                            <span className="font-semibold text-slate-800">{log.lessonTitle}</span>
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {new Date(log.timestamp).toLocaleDateString()} at{' '}
                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className="inline-block text-xs font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-100">
                            Score: {log.accuracy}%
                          </span>
                          <span className="block text-[10px] font-bold text-amber-500 mt-1">
                            +{log.xpEarned} XP
                          </span>
                        </div>
                      </div>

                      {/* Display warning if accuracy is low */}
                      {log.accuracy < 60 && (
                        <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl flex items-center gap-2 text-xs text-amber-800">
                          <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                          <span>Student may need help with this topic ({log.topicTitle}).</span>
                        </div>
                      )}

                      {/* Highlight if AI Tutor was consulted! */}
                      {log.aiTutorAsked && (
                        <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl space-y-1.5 text-xs">
                          <div className="flex items-center gap-1.5 text-indigo-600 font-extrabold">
                            <Brain className="w-4 h-4 text-indigo-500 animate-pulse" />
                            <span>AI Smart Tutor Consultation</span>
                          </div>
                          {log.aiTutorQuery && (
                            <p className="text-slate-600 font-medium">
                              <strong>Query:</strong> "{log.aiTutorQuery}"
                            </p>
                          )}
                          {log.aiTutorResponse && (
                            <p className="text-slate-500 leading-relaxed bg-white p-2 rounded-lg border border-slate-100">
                              <strong>Tutor Guidance:</strong> {log.aiTutorResponse}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
