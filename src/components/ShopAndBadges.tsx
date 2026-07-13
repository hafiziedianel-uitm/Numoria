/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Flame, Award, Cpu, Trophy, Heart, Snowflake, UserCheck, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { StudentProfile, ShopItem, Badge } from '../types';
import { SHOP_ITEMS, BADGES } from '../data/mathData';

interface ShopAndBadgesProps {
  student: StudentProfile;
  onBuyItem: (itemId: string, cost: number, type: 'heart_refill' | 'streak_freeze' | 'custom_avatar') => void;
}

const getBadgeIcon = (iconName: string, isUnlocked: boolean) => {
  const css = `w-8 h-8 ${isUnlocked ? 'text-indigo-600' : 'text-slate-300'}`;
  switch (iconName) {
    case 'Flame': return <Flame className={css} />;
    case 'Award': return <Award className={css} />;
    case 'Cpu': return <Cpu className={css} />;
    case 'Trophy': return <Trophy className={css} />;
    default: return <Award className={css} />;
  }
};

const getShopIcon = (iconName: string) => {
  const css = "w-6 h-6 text-indigo-600";
  switch (iconName) {
    case 'Heart': return <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />;
    case 'Snowflake': return <Snowflake className="w-6 h-6 text-sky-400" />;
    case 'UserCheck': return <UserCheck className="w-6 h-6 text-amber-500" />;
    default: return <Sparkles className={css} />;
  }
};

export default function ShopAndBadges({ student, onBuyItem }: ShopAndBadgesProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 max-w-5xl mx-auto p-4">
      
      {/* LEFT COLUMN: THE GEMS SHOP */}
      <div className="col-span-1 md:col-span-7 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Gems Shop</h2>
            <p className="text-sm text-slate-500">Spend your hard-earned math gems on upgrades!</p>
          </div>
          <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full">
            <span className="text-sm font-bold text-amber-700">💎 {student.gems}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {SHOP_ITEMS.map((item) => {
            const isAffordable = student.gems >= item.cost;
            const ownsAvatar = item.type === 'custom_avatar' && student.badges.includes('gold-owl-avatar');
            
            return (
              <motion.div
                key={item.id}
                whileHover={{ y: -2 }}
                className="bg-white border border-slate-200 rounded-[20px] p-5 flex items-center justify-between gap-4 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center">
                    {getShopIcon(item.iconName)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm leading-tight">{item.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{item.description}</p>
                  </div>
                </div>

                <button
                  disabled={!isAffordable || ownsAvatar}
                  onClick={() => onBuyItem(item.id, item.cost, item.type)}
                  className={`px-4 py-2 rounded-xl font-bold text-xs tracking-wide transition-all duration-200 shadow-sm flex items-center gap-1 ${
                    ownsAvatar
                      ? 'bg-slate-100 text-slate-400 border border-slate-200'
                      : isAffordable
                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                  }`}
                >
                  {ownsAvatar ? (
                    'Equipped'
                  ) : (
                    <>
                      <span>💎 {item.cost}</span>
                    </>
                  )}
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* RIGHT COLUMN: REWARD BADGES */}
      <div className="col-span-1 md:col-span-5 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Achievements</h2>
          <p className="text-sm text-slate-500">Track milestones and earn math titles!</p>
        </div>

        <div className="space-y-4">
          {BADGES.map((badge) => {
            const isUnlocked = student.xp >= badge.unlockedAtXp;
            const progress = Math.min(100, Math.round((student.xp / badge.unlockedAtXp) * 100));

            return (
              <div
                key={badge.id}
                className={`bg-white border rounded-[20px] p-5 relative overflow-hidden transition-all duration-200 ${
                  isUnlocked
                    ? 'border-indigo-100 shadow-sm'
                    : 'border-slate-200 opacity-75'
                }`}
              >
                {/* Visual Unlocked Glow */}
                {isUnlocked && (
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
                )}

                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border flex-shrink-0 ${
                    isUnlocked
                      ? 'bg-indigo-50 border-indigo-100'
                      : 'bg-slate-50 border-slate-100'
                  }`}>
                    {getBadgeIcon(badge.iconName, isUnlocked)}
                  </div>
                  <div className="space-y-2 flex-1">
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-slate-900 text-sm">{badge.title}</h3>
                        {isUnlocked ? (
                          <span className="text-[10px] bg-indigo-100 text-indigo-800 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                            Unlocked
                          </span>
                        ) : (
                          <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full">
                            Locked
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 leading-normal">{badge.description}</p>
                    </div>

                    {/* Progress Indicator */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold text-slate-400">
                        <span>XP Progress</span>
                        <span>{student.xp} / {badge.unlockedAtXp} XP</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                        <div
                          className="h-full bg-indigo-500 rounded-full"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
