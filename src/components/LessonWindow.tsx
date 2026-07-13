/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Heart, Sparkles, Brain, ArrowRight, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Lesson, StudentProfile, Question } from '../types';
import MathTutor from './MathTutor';

interface LessonWindowProps {
  lesson: Lesson;
  topicTitle: string;
  student: StudentProfile;
  onClose: () => void;
  onLessonComplete: (xpEarned: number, gemsEarned: number, accuracy: number, aiTutorUsed: boolean) => void;
  onHeartLost: (currentHearts: number) => void;
  onRefillHearts: () => void;
}

// Synthesis of Duolingo-style sound effects
const playSound = (type: 'correct' | 'incorrect' | 'victory') => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    if (type === 'correct') {
      // Warm happy chime
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
      
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

      osc.start(now);
      osc.stop(now + 0.4);
    } else if (type === 'incorrect') {
      // Low dual boop
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(146.83, now); // D3
      osc.frequency.exponentialRampToValueAtTime(98.0, now + 0.3); // G2

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'victory') {
      // Uplifting arpeggio
      const now = ctx.currentTime;
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 1046.50]; // C4, E4, G4, C5, E5, C6
      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.frequency.setValueAtTime(freq, now + index * 0.08);
        gain.gain.setValueAtTime(0.1, now + index * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.01, now + index * 0.08 + 0.3);

        osc.start(now + index * 0.08);
        osc.stop(now + index * 0.08 + 0.3);
      });
    }
  } catch (e) {
    console.warn('Web Audio not supported or blocked by browser policies:', e);
  }
};

export default function LessonWindow({
  lesson,
  topicTitle,
  student,
  onClose,
  onLessonComplete,
  onHeartLost,
  onRefillHearts
}: LessonWindowProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [hearts, setHearts] = useState(student.hearts);
  const [showTutor, setShowTutor] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [aiTutorUsed, setAiTutorUsed] = useState(false);

  const currentQuestion = lesson.questions[currentQuestionIndex];
  const progressPercent = ((currentQuestionIndex) / lesson.questions.length) * 100;

  const handleOptionSelect = (option: string) => {
    if (checked) return;
    setSelectedOption(option);
  };

  const checkAnswer = () => {
    if (checked) return;

    let userAns = '';
    if (currentQuestion.type === 'input') {
      userAns = textInput.trim();
    } else {
      userAns = selectedOption || '';
    }

    const correctAns = currentQuestion.correctAnswer.trim();
    const isAnswerRight = userAns.toLowerCase() === correctAns.toLowerCase();

    setIsCorrect(isAnswerRight);
    setChecked(true);

    if (isAnswerRight) {
      playSound('correct');
      setCorrectCount(prev => prev + 1);
    } else {
      playSound('incorrect');
      const newHearts = Math.max(0, hearts - 1);
      setHearts(newHearts);
      onHeartLost(newHearts);
    }
  };

  const handleContinue = () => {
    if (hearts <= 0) {
      // Quit or trigger heart refill panel inside checkAnswer or here
      return;
    }

    if (currentQuestionIndex + 1 < lesson.questions.length) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setTextInput('');
      setChecked(false);
      setShowTutor(false);
    } else {
      // Finished all questions!
      setIsFinished(true);
      playSound('victory');
    }
  };

  const handleFinish = () => {
    const accuracy = Math.round((correctCount / lesson.questions.length) * 100);
    const xpEarned = correctCount * 15 + (accuracy === 100 ? 25 : 0);
    const gemsEarned = correctCount * 5 + (accuracy === 100 ? 15 : 0);
    onLessonComplete(xpEarned, gemsEarned, accuracy, aiTutorUsed);
  };

  const handleRefillInGame = () => {
    if (student.gems >= 50) {
      onRefillHearts();
      setHearts(5);
    } else {
      alert("Not enough Gems! You need 50 Gems to refill hearts. You can purchase them in the main Shop.");
    }
  };

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col font-sans select-none overflow-y-auto">
      {/* Top Header Row */}
      <div className="max-w-4xl w-full mx-auto px-4 pt-4 pb-2 flex items-center justify-between gap-4">
        {/* Exit Button */}
        <button
          onClick={onClose}
          className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Progress Bar Container */}
        <div className="flex-1 bg-slate-100 h-4 rounded-full overflow-hidden relative border border-slate-200">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            className="h-full bg-emerald-500 rounded-full"
            transition={{ type: 'spring', stiffness: 80 }}
          />
          <div className="absolute inset-0 flex items-center justify-center text-[10px] font-extrabold text-slate-500">
            {currentQuestionIndex} / {lesson.questions.length}
          </div>
        </div>

        {/* Hearts and Gems Displays */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Heart className={`w-6 h-6 ${hearts > 0 ? 'text-rose-500 fill-rose-500' : 'text-slate-300'}`} />
            <span className={`font-black text-lg ${hearts > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
              {hearts}
            </span>
          </div>
        </div>
      </div>

      {/* Main Body Grid */}
      <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 py-6 justify-between">
        {!isFinished && hearts > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start my-auto w-full">
            {/* Left Side: Question Form */}
            <div className={`col-span-1 ${showTutor ? 'md:col-span-7' : 'md:col-span-12'} space-y-6 transition-all duration-300`}>
              {/* Question Text */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">
                  {topicTitle} • Question {currentQuestionIndex + 1}
                </span>
                <h1 className="text-2xl font-bold text-slate-900 leading-tight">
                  {currentQuestion.questionText}
                </h1>
              </div>

              {/* Formula Panel / LaTeX Expression Representation */}
              {currentQuestion.expression && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-center flex items-center justify-center">
                  <span className="font-mono text-xl text-indigo-600 font-semibold tracking-wide">
                    {currentQuestion.expression}
                  </span>
                </div>
              )}

              {/* Answers Input Area */}
              <div className="mt-4">
                {currentQuestion.type === 'multiple-choice' || currentQuestion.type === 'true-false' ? (
                  <div className="grid grid-cols-1 gap-3">
                    {currentQuestion.options?.map((option, index) => {
                      const isSelected = selectedOption === option;
                      return (
                        <button
                          key={index}
                          onClick={() => handleOptionSelect(option)}
                          className={`w-full text-left p-4 rounded-2xl border font-semibold text-slate-800 transition-all text-sm flex items-center justify-between ${
                            isSelected
                              ? 'border-indigo-500 bg-indigo-50/50 shadow-sm ring-2 ring-indigo-500/10'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <span>{option}</span>
                          <span className="text-xs font-bold bg-slate-100 px-2 py-1 rounded text-slate-400 uppercase">
                            Option {index + 1}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div>
                    <input
                      type="text"
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      disabled={checked}
                      placeholder="Type your final answer here (e.g. 5, or (5, 2))"
                      className="w-full px-5 py-4 border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none rounded-2xl text-base font-medium text-slate-950 transition-all"
                    />
                  </div>
                )}
              </div>

              {/* Pi-Bot Smart Tutor Toggle Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowTutor(!showTutor);
                    setAiTutorUsed(true);
                  }}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                    showTutor
                      ? 'bg-slate-900 border-slate-900 text-white shadow-lg'
                      : 'bg-white border-indigo-200 text-indigo-600 hover:bg-indigo-50'
                  }`}
                >
                  <Brain className="w-4 h-4" />
                  <span>{showTutor ? 'Hide AI Smart Tutor' : 'Ask Pi-Bot Tutor (AI Hint)'}</span>
                </button>
              </div>
            </div>

            {/* Right Side: AI Tutor Dock (displays if toggled) */}
            {showTutor && (
              <div className="col-span-1 md:col-span-5 h-full">
                <MathTutor
                  question={currentQuestion}
                  topicTitle={topicTitle}
                  studentName={student.name}
                />
              </div>
            )}
          </div>
        )}

        {/* Heart Depletion / Game Over Screen */}
        {hearts <= 0 && (
          <div className="max-w-md mx-auto text-center py-12 space-y-6 my-auto">
            <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mx-auto text-rose-500">
              <Heart className="w-10 h-10 text-rose-500 fill-rose-500" />
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-black text-slate-900">No Hearts Left!</h1>
              <p className="text-sm text-slate-500 leading-relaxed">
                Mistakes are proof that you are trying! You can refill your hearts with 50 Gems to continue this lesson, or head back to the path.
              </p>
            </div>
            <div className="space-y-3 pt-4">
              <button
                onClick={handleRefillInGame}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-2xl font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Refill with 50 Gems
              </button>
              <button
                onClick={onClose}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-4 rounded-2xl font-bold text-sm transition-all"
              >
                Return to Learning Path
              </button>
            </div>
            <p className="text-xs text-slate-400">Your current balance: {student.gems} Gems</p>
          </div>
        )}

        {/* Victory Screen */}
        {isFinished && (
          <div className="max-w-md mx-auto text-center py-12 space-y-8 my-auto">
            <motion.div
              initial={{ scale: 0.8, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="w-24 h-24 bg-amber-100 rounded-full flex items-center justify-center mx-auto shadow-inner"
            >
              <Sparkles className="w-12 h-12 text-amber-500 animate-bounce" />
            </motion.div>

            <div className="space-y-2">
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-3 py-1 rounded-full uppercase tracking-widest">
                Lesson Complete
              </span>
              <h1 className="text-4xl font-black text-slate-900">Awesome Job!</h1>
              <p className="text-sm text-slate-500 leading-relaxed">
                You took another massive step in mastering high-school level Additional Mathematics today.
              </p>
            </div>

            {/* Performance Stats Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-amber-50 border-2 border-amber-100 p-4 rounded-2xl">
                <span className="block text-xs font-bold text-amber-600 uppercase">XP Gained</span>
                <span className="text-xl font-black text-amber-700">+{correctCount * 15}</span>
              </div>
              <div className="bg-sky-50 border-2 border-sky-100 p-4 rounded-2xl">
                <span className="block text-xs font-bold text-sky-600 uppercase">Gems Earned</span>
                <span className="text-xl font-black text-sky-700">+{correctCount * 5}</span>
              </div>
              <div className="bg-teal-50 border-2 border-teal-100 p-4 rounded-2xl">
                <span className="block text-xs font-bold text-teal-600 uppercase">Accuracy</span>
                <span className="text-xl font-black text-teal-700">
                  {Math.round((correctCount / lesson.questions.length) * 100)}%
                </span>
              </div>
            </div>

            <button
              onClick={handleFinish}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-bold transition-all shadow-md flex items-center justify-center gap-2"
            >
              <span>Collect Rewards &amp; Log Out</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Bottom Drawer for Feedback */}
        <AnimatePresence>
          {checked && !isFinished && (
            <motion.div
              initial={{ y: 200, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 200, opacity: 0 }}
              className={`fixed bottom-0 left-0 right-0 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t-4 shadow-2xl z-40 ${
                isCorrect
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                  : 'bg-rose-50 border-rose-500 text-rose-900'
              }`}
            >
              <div className="flex items-start gap-4 max-w-2xl">
                {isCorrect ? (
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 flex-shrink-0 mt-1" />
                ) : (
                  <AlertCircle className="w-8 h-8 text-rose-500 flex-shrink-0 mt-1" />
                )}
                <div>
                  <h3 className="text-lg font-black leading-tight">
                    {isCorrect ? 'Outstanding! Correct answer!' : 'Correct Answer:'}
                  </h3>
                  <p className="text-sm font-semibold mt-1">
                    {isCorrect
                      ? 'You got it right! Keep up the brilliant focus!'
                      : `The correct solution is: ${currentQuestion.correctAnswer}`}
                  </p>
                  <p className="text-xs text-slate-500 mt-2 bg-white/60 p-3 rounded-xl border border-slate-200/50 leading-relaxed font-normal">
                    <strong>Explanation:</strong> {currentQuestion.explanation}
                  </p>
                </div>
              </div>

              <button
                onClick={handleContinue}
                className={`px-8 py-4 font-bold text-sm rounded-2xl transition-all w-full sm:w-auto shadow-md flex items-center justify-center gap-2 ${
                  isCorrect
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                    : 'bg-rose-500 hover:bg-rose-600 text-white'
                }`}
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
