/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Brain, Users, GraduationCap } from 'lucide-react';
import { motion } from 'motion/react';

interface AuthScreenProps {
  onLogin: (name: string, role: 'student' | 'parent', parentCode?: string) => void;
}

export default function AuthScreen({ onLogin }: AuthScreenProps) {
  const [role, setRole] = useState<'student' | 'parent'>('student');
  const [name, setName] = useState('');
  const [parentCode, setParentCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    // Simulate slight server roundtrip
    setTimeout(() => {
      onLogin(name.trim(), role, role === 'student' ? parentCode : undefined);
      setLoading(false);
    }, 600);
  };

  const handleQuickLogin = (preset: 'alex' | 'mom') => {
    setLoading(true);
    setTimeout(() => {
      if (preset === 'alex') {
        onLogin('Alex Tan', 'student');
      } else {
        onLogin('Sarah Tan (Parent)', 'parent');
      }
      setLoading(false);
    }, 300);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: 'spring' }}
          className="mx-auto h-20 w-20 flex items-center justify-center bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-3xl shadow-xl shadow-indigo-100"
        >
          <Brain className="h-12 w-12 text-white" />
        </motion.div>
        
        <h2 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900">
          Axiom Math
        </h2>
        <p className="mt-2 text-sm text-slate-500 max-w-xs mx-auto">
          Interactive, gamified Additional Mathematics for high school students.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm rounded-[24px] border border-slate-200 sm:px-10">
          {/* Tab Selection */}
          <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-6">
            <button
              onClick={() => { setRole('student'); setName(''); }}
              className={`flex-1 py-3 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all duration-200 ${
                role === 'student'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              Student Portal
            </button>
            <button
              onClick={() => { setRole('parent'); setName(''); }}
              className={`flex-1 py-3 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all duration-200 ${
                role === 'parent'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="w-4 h-4" />
              Parent / Teacher
            </button>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="name" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                {role === 'student' ? 'Student Nickname / Name' : 'Parent / Teacher Name'}
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={role === 'student' ? 'e.g. Alex Tan' : 'e.g. Sarah Tan (Parent)'}
                className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-950 font-medium transition-all"
              />
            </div>

            {role === 'student' && (
              <div>
                <label htmlFor="parentCode" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Link Parent/Teacher Code <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  id="parentCode"
                  name="parentCode"
                  type="text"
                  value={parentCode}
                  onChange={(e) => setParentCode(e.target.value)}
                  placeholder="e.g. P-999"
                  className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-950 font-medium transition-all"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-bold py-4 px-6 rounded-2xl transition-all duration-200 shadow-md shadow-indigo-100 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Start Learning Math!</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Login Section for Fast Testing */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <h4 className="text-center text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
              Demo Sandbox Quick Access
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleQuickLogin('alex')}
                className="py-3 px-4 bg-violet-50 hover:bg-violet-100 border border-violet-100 text-violet-700 rounded-2xl text-xs font-bold transition-all text-center flex flex-col items-center justify-center gap-1"
              >
                <GraduationCap className="w-5 h-5 mb-0.5 text-violet-500" />
                <span>Student Demo (Alex)</span>
                <span className="text-[10px] font-normal text-violet-500/80">3-Day Streak, 140 XP</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('mom')}
                className="py-3 px-4 bg-teal-50 hover:bg-teal-100 border border-teal-100 text-teal-700 rounded-2xl text-xs font-bold transition-all text-center flex flex-col items-center justify-center gap-1"
              >
                <Users className="w-5 h-5 mb-0.5 text-teal-500" />
                <span>Parent Demo (Sarah)</span>
                <span className="text-[10px] font-normal text-teal-500/80">Monitoring 2 Students</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
