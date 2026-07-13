/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Brain, Sparkles, AlertCircle, Lightbulb, HelpCircle, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Question } from '../types';

interface MathTutorProps {
  question: Question;
  topicTitle: string;
  studentName: string;
  onTutorResponseLogged?: (query: string, responseText: string) => void;
}

export default function MathTutor({ question, topicTitle, studentName, onTutorResponseLogged }: MathTutorProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tutorData, setTutorData] = useState<{
    reasoningSteps: string[];
    hint: string;
    explanation: string;
  } | null>(null);

  const fetchTutorHelp = async () => {
    setLoading(true);
    setError(null);
    setTutorData(null);

    try {
      const response = await fetch('/api/gemini/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionText: question.questionText,
          expression: question.expression || '',
          topicTitle,
          userName: studentName
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch tutor guidance. Please try again.');
      }

      const data = await response.json();
      setTutorData(data);

      if (onTutorResponseLogged) {
        onTutorResponseLogged(
          `Stuck on question: "${question.questionText}"`,
          data.hint || data.explanation
        );
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Automatically load or reset when question changes
    setTutorData(null);
    setError(null);
  }, [question]);

  return (
    <div className="bg-slate-900 text-white rounded-3xl p-6 border border-indigo-500/20 shadow-2xl relative overflow-hidden">
      {/* Background radial gradient */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center relative">
            <Brain className="w-5 h-5 text-white animate-pulse" />
            <div className="absolute inset-0 rounded-2xl border border-indigo-400 animate-ping opacity-30" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-1.5">
              Pi-Bot Smart Tutor
              <span className="text-[10px] bg-indigo-500/30 text-indigo-300 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                Thinking Mode
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">Deep Reasoning AI for Additional Math</p>
          </div>
        </div>
        <Sparkles className="w-5 h-5 text-indigo-400" />
      </div>

      {!tutorData && !loading && !error && (
        <div className="text-center py-6">
          <p className="text-sm text-slate-400 mb-4 max-w-sm mx-auto">
            Stuck on this question? Ask Pi-Bot to analyze the problem with high-level deep reasoning steps.
          </p>
          <button
            onClick={fetchTutorHelp}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white rounded-2xl font-bold text-sm transition-all shadow-lg shadow-indigo-900/40 flex items-center justify-center gap-2 mx-auto"
          >
            <Brain className="w-4 h-4" />
            Activate AI Thinking Tutor
          </button>
        </div>
      )}

      {loading && (
        <div className="py-12 flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
          <motion.p
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-xs font-semibold text-indigo-300 text-center uppercase tracking-widest"
          >
            Pi-Bot is calculating derivatives...
          </motion.p>
          <p className="text-[10px] text-slate-500 mt-2">Invoking high-thinking models for deep analysis</p>
        </div>
      )}

      {error && (
        <div className="bg-rose-950/40 border border-rose-500/30 rounded-2xl p-4 flex gap-3 text-rose-200">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
          <div>
            <p className="text-xs font-bold">Tutor Connection Stalled</p>
            <p className="text-[11px] text-rose-300/80 mt-1">{error}</p>
            <button
              onClick={fetchTutorHelp}
              className="mt-3 text-xs font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1"
            >
              Retry AI Connection <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {tutorData && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {/* 1. Deep Reasoning Steps (Thinking Process) */}
            <div className="bg-slate-950/80 border border-indigo-500/10 rounded-2xl p-4">
              <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-indigo-400" />
                AI's Deep Reasoning Process
              </h4>
              <ul className="space-y-2">
                {tutorData.reasoningSteps.map((step, idx) => (
                  <motion.li
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.15 }}
                    className="flex gap-2 text-xs text-slate-300 font-mono leading-relaxed"
                  >
                    <span className="text-indigo-500 font-bold">{idx + 1}.</span>
                    <span>{step}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

            {/* 2. Teenager-Friendly Hint */}
            <div className="bg-indigo-950/40 border border-indigo-500/20 rounded-2xl p-4 flex gap-3">
              <Lightbulb className="w-5 h-5 text-amber-400 flex-shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">
                  Gentle Math Hint
                </h4>
                <p className="text-xs text-indigo-100 leading-relaxed font-medium">
                  "{tutorData.hint}"
                </p>
              </div>
            </div>

            {/* 3. General Conceptual Explanation */}
            <div className="bg-slate-800/50 border border-slate-700/30 rounded-2xl p-4">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Methodology &amp; Formula Guide
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {tutorData.explanation}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
