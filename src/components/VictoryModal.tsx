import React, { useMemo } from 'react';
import { useGameStore } from '@/game/store';
import { LEVELS } from '@/game/config';
import { X, Trophy, Star, Gift, ArrowRight, Sparkles } from 'lucide-react';

const CONFETTI_COLORS = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff9ff3', '#ffa502', '#ff6348'];

export const VictoryModal: React.FC = () => {
  const { showVictory, setShowVictory, currentLevel, setCurrentLevel, unlockedLevels } = useGameStore();
  const level = LEVELS.find(l => l.id === currentLevel);
  const nextLevel = LEVELS.find(l => l.id === currentLevel + 1);
  const hasNextLevel = !!nextLevel && unlockedLevels.includes(nextLevel.id);

  const confettiPieces = useMemo(() => {
    return Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      duration: 2 + Math.random() * 2,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      size: 8 + Math.random() * 8,
    }));
  }, []);

  if (!showVictory || !level) return null;

  const handleNext = () => {
    setShowVictory(false);
    if (hasNextLevel) {
      setCurrentLevel(nextLevel!.id);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      {confettiPieces.map((piece) => (
        <div
          key={piece.id}
          className="absolute rounded-sm animate-confetti-fall pointer-events-none"
          style={{
            left: `${piece.left}%`,
            top: '-20px',
            width: `${piece.size}px`,
            height: `${piece.size}px`,
            backgroundColor: piece.color,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
          }}
        />
      ))}

      <div className="bg-gradient-to-br from-yellow-50 via-cream to-yellow-100 rounded-3xl shadow-2xl w-[500px] overflow-hidden border-4 border-yellow-500 animate-bounce-in relative">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-400 via-yellow-400 to-green-400" />

        <button
          onClick={() => setShowVictory(false)}
          className="absolute top-4 right-4 p-2 hover:bg-black/10 rounded-full transition-colors z-10"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>

        <div className="px-8 pt-8 pb-4 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-yellow-300 to-yellow-500 shadow-lg mb-4 relative">
            <Trophy className="w-10 h-10 text-yellow-900" />
            <Sparkles className="w-6 h-6 text-yellow-600 absolute -top-1 -right-1" />
          </div>

          <h2 className="font-serif text-3xl font-black text-wood-dark tracking-wide mb-1">
            🎉 通关成功！
          </h2>
          <p className="text-garden-dark font-semibold text-lg mb-4">{level.name}</p>

          <div className="flex justify-center gap-1 mb-6">
            {[1, 2, 3].map((star) => (
              <Star
                key={star}
                className="w-8 h-8 text-yellow-400 fill-yellow-400 drop-shadow"
                style={{ animationDelay: `${star * 0.15}s` }}
              />
            ))}
          </div>
        </div>

        <div className="mx-6 mb-6 bg-white rounded-2xl p-5 shadow-inner border border-yellow-200">
          <div className="flex items-center gap-2 mb-3">
            <Gift className="w-5 h-5 text-purple-500" />
            <h3 className="font-bold text-wood-dark">解锁奖励</h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {level.reward.map((item, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-full text-sm font-medium border border-purple-200"
              >
                ✨ {item}
              </span>
            ))}
          </div>

          {hasNextLevel && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-500 mb-2">下一关预告</p>
              <p className="font-semibold text-wood-dark">{nextLevel!.name}</p>
              <p className="text-xs text-gray-500 mt-1">{nextLevel!.description}</p>
            </div>
          )}
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={() => setShowVictory(false)}
            className="flex-1 py-3 bg-cream text-wood-dark rounded-xl font-bold shadow-wood hover:shadow-wood-hover hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all"
          >
            继续查看
          </button>
          {hasNextLevel && (
            <button
              onClick={handleNext}
              className="flex-1 py-3 bg-gradient-to-r from-garden to-garden-dark text-white rounded-xl font-bold shadow-wood hover:shadow-wood-hover hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all flex items-center justify-center gap-2"
            >
              下一关
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
