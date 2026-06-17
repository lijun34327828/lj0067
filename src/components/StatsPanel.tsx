import React from 'react';
import { useGameStore } from '@/game/store';
import { LEVELS } from '@/game/config';
import { calculateCoverage, calculateSpending } from '@/game/utils/coverage';
import { checkPathExists } from '@/game/utils/pathfinding';
import { Coins, Leaf, Route, AlertCircle, CheckCircle2 } from 'lucide-react';

export const StatsPanel: React.FC = () => {
  const { currentLevel, placedComponents } = useGameStore();
  const level = LEVELS.find(l => l.id === currentLevel);

  if (!level) return null;

  const spending = calculateSpending(placedComponents);
  const { coverage } = calculateCoverage(level, placedComponents);
  const pathOk = level.requirePath ? checkPathExists(level, placedComponents) : true;

  const budgetPercent = Math.min(100, (spending / level.budget) * 100);
  const coveragePercent = Math.min(100, coverage * 100);
  const requiredCoveragePercent = level.requiredCoverage * 100;

  const budgetOk = spending <= level.budget;
  const coverageOk = coverage >= level.requiredCoverage;

  return (
    <div className="w-64 h-full flex flex-col bg-gradient-to-b from-cream to-cream-dark border-l-4 border-wood-dark shadow-lg">
      <div className="px-4 py-3 bg-gradient-to-l from-wood-dark to-wood text-white">
        <h2 className="font-serif text-lg font-bold tracking-wider">📊 实时统计</h2>
        <p className="text-xs text-cream-dark mt-0.5">{level.name}</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        <div className="bg-white/70 rounded-xl p-4 shadow-inner border border-wood-pale">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-yellow-600" />
              <span className="font-semibold text-sm text-wood-dark">改造预算</span>
            </div>
            {budgetOk ? (
              <CheckCircle2 className="w-4 h-4 text-garden" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-500" />
            )}
          </div>
          <div className="text-2xl font-bold font-serif mb-2">
            <span className={budgetOk ? 'text-garden-dark' : 'text-red-600'}>
              ¥{spending.toLocaleString()}
            </span>
            <span className="text-sm font-normal text-gray-500"> / ¥{level.budget.toLocaleString()}</span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                budgetOk
                  ? 'bg-gradient-to-r from-yellow-400 to-yellow-600'
                  : 'bg-gradient-to-r from-red-400 to-red-600'
              }`}
              style={{ width: `${budgetPercent}%` }}
            />
          </div>
          <p className={`text-xs mt-1.5 ${budgetOk ? 'text-gray-500' : 'text-red-500 font-medium'}`}>
            {budgetOk
              ? `剩余预算 ¥${(level.budget - spending).toLocaleString()}`
              : `超支 ¥${(spending - level.budget).toLocaleString()}`
            }
          </p>
        </div>

        <div className="bg-white/70 rounded-xl p-4 shadow-inner border border-wood-pale">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Leaf className="w-4 h-4 text-garden" />
              <span className="font-semibold text-sm text-wood-dark">绿植覆盖率</span>
            </div>
            {coverageOk ? (
              <CheckCircle2 className="w-4 h-4 text-garden" />
            ) : (
              <AlertCircle className="w-4 h-4 text-orange-500" />
            )}
          </div>
          <div className="text-2xl font-bold font-serif mb-2">
            <span className={coverageOk ? 'text-garden-dark' : 'text-orange-600'}>
              {coveragePercent.toFixed(1)}%
            </span>
            <span className="text-sm font-normal text-gray-500"> / {requiredCoveragePercent}%</span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden relative">
            <div
              className="absolute h-full w-px bg-gray-500"
              style={{ left: `${requiredCoveragePercent}%` }}
            />
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                coverageOk
                  ? 'bg-gradient-to-r from-garden-light to-garden-dark'
                  : 'bg-gradient-to-r from-orange-300 to-orange-500'
              }`}
              style={{ width: `${coveragePercent}%` }}
            />
          </div>
          <p className={`text-xs mt-1.5 ${coverageOk ? 'text-gray-500' : 'text-orange-600 font-medium'}`}>
            {coverageOk
              ? '覆盖率已达标 ✓'
              : `还需 ${(requiredCoveragePercent - coveragePercent).toFixed(1)}% 绿植`
            }
          </p>
        </div>

        {level.requirePath && (
          <div className="bg-white/70 rounded-xl p-4 shadow-inner border border-wood-pale">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Route className="w-4 h-4 text-blue-600" />
                <span className="font-semibold text-sm text-wood-dark">通行动线</span>
              </div>
              {pathOk ? (
                <span className="flex items-center gap-1 text-garden font-medium text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  畅通
                </span>
              ) : (
                <span className="flex items-center gap-1 text-red-500 font-medium text-sm">
                  <AlertCircle className="w-4 h-4" />
                  受阻
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {pathOk
                ? '入口到出口的道路畅通无阻'
                : '请移除阻挡物或铺设石板路连接出入口'}
            </p>
          </div>
        )}

        <div className="bg-white/70 rounded-xl p-4 shadow-inner border border-wood-pale">
          <h3 className="font-semibold text-sm text-wood-dark mb-2">📋 关卡目标</h3>
          <p className="text-xs text-gray-600 leading-relaxed">{level.description}</p>
          <div className="mt-3 pt-3 border-t border-gray-200 space-y-1.5">
            <div className="flex items-center gap-2 text-xs">
              <span className={`w-2 h-2 rounded-full ${budgetOk ? 'bg-garden' : 'bg-red-400'}`} />
              <span className={budgetOk ? 'text-gray-600' : 'text-red-600'}>
                花费不超过 ¥{level.budget.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className={`w-2 h-2 rounded-full ${coverageOk ? 'bg-garden' : 'bg-orange-400'}`} />
              <span className={coverageOk ? 'text-gray-600' : 'text-orange-600'}>
                绿植覆盖率 ≥ {requiredCoveragePercent}%
              </span>
            </div>
            {level.requirePath && (
              <div className="flex items-center gap-2 text-xs">
                <span className={`w-2 h-2 rounded-full ${pathOk ? 'bg-garden' : 'bg-red-400'}`} />
                <span className={pathOk ? 'text-gray-600' : 'text-red-600'}>
                  入口到出口保持通行
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
