import React from 'react';
import { useGameStore } from '@/game/store';
import { LEVELS } from '@/game/config';
import { X, Lock, CheckCircle, MapPin, Coins, Leaf, Route } from 'lucide-react';

export const LevelSelect: React.FC = () => {
  const { showLevelSelect, setShowLevelSelect, unlockedLevels, setCurrentLevel, currentLevel } = useGameStore();

  if (!showLevelSelect) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-bounce-in">
      <div className="bg-gradient-to-br from-cream to-cream-dark rounded-2xl shadow-2xl w-[720px] max-h-[85vh] overflow-hidden border-4 border-wood-dark">
        <div className="bg-gradient-to-r from-wood-dark to-wood text-white px-6 py-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold tracking-wider">🗺️ 关卡选择</h2>
          <button
            onClick={() => setShowLevelSelect(false)}
            className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(85vh-80px)]">
          <div className="grid grid-cols-3 gap-4">
            {LEVELS.map((level) => {
              const isUnlocked = unlockedLevels.includes(level.id);
              const isCurrent = currentLevel === level.id;

              return (
                <button
                  key={level.id}
                  onClick={() => isUnlocked && setCurrentLevel(level.id)}
                  disabled={!isUnlocked}
                  className={`relative p-5 rounded-xl text-left transition-all border-2 ${
                    isUnlocked
                      ? isCurrent
                        ? 'bg-garden-pale border-garden-dark shadow-lg scale-105'
                        : 'bg-white border-wood hover:border-garden hover:shadow-lg hover:-translate-y-1'
                      : 'bg-gray-200 border-gray-400 cursor-not-allowed opacity-70'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`text-3xl font-bold font-serif ${
                      isUnlocked ? 'text-wood-dark' : 'text-gray-500'
                    }`}>
                      {level.id}
                    </div>
                    {!isUnlocked && <Lock className="w-5 h-5 text-gray-500" />}
                    {isUnlocked && unlockedLevels.includes(level.id + 1) && (
                      <CheckCircle className="w-5 h-5 text-garden" />
                    )}
                  </div>

                  <h3 className={`font-serif text-lg font-bold mb-2 ${
                    isUnlocked ? 'text-wood-dark' : 'text-gray-500'
                  }`}>
                    {level.name}
                  </h3>

                  <p className={`text-xs mb-4 line-clamp-2 ${
                    isUnlocked ? 'text-gray-600' : 'text-gray-400'
                  }`}>
                    {level.description}
                  </p>

                  <div className="space-y-1.5 text-xs">
                    <div className={`flex items-center gap-1.5 ${
                      isUnlocked ? 'text-yellow-700' : 'text-gray-400'
                    }`}>
                      <Coins className="w-3 h-3" />
                      预算 ¥{level.budget.toLocaleString()}
                    </div>
                    <div className={`flex items-center gap-1.5 ${
                      isUnlocked ? 'text-garden-dark' : 'text-gray-400'
                    }`}>
                      <Leaf className="w-3 h-3" />
                      绿化 ≥ {(level.requiredCoverage * 100).toFixed(0)}%
                    </div>
                    {level.requirePath && (
                      <div className={`flex items-center gap-1.5 ${
                        isUnlocked ? 'text-blue-600' : 'text-gray-400'
                      }`}>
                        <Route className="w-3 h-3" />
                        需通行动线
                      </div>
                    )}
                    <div className={`flex items-center gap-1.5 ${
                      isUnlocked ? 'text-wood-dark' : 'text-gray-400'
                    }`}>
                      <MapPin className="w-3 h-3" />
                      {level.gridWidth}×{level.gridHeight} 地块
                    </div>
                  </div>

                  {isCurrent && (
                    <div className="absolute top-2 right-2 bg-garden text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      当前
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-6 pt-6 border-t-2 border-dashed border-wood-pale">
            <p className="text-sm text-gray-600 text-center">
              💡 提示：完成关卡可解锁下一关及新的景观素材
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
