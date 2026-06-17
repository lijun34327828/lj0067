import { create } from 'zustand';
import type { GameState, PlacedComponent, ValidationResult } from './types';
import { LEVELS, COMPONENTS } from './config';
import { checkCollision } from './utils/collision';
import { checkPathExists } from './utils/pathfinding';
import { calculateCoverage, calculateSpending } from './utils/coverage';

const STORAGE_KEY = 'manor-garden-save';

function loadState(): Partial<GameState> {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // ignore
  }
  return {};
}

function saveState(state: GameState) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        unlockedLevels: state.unlockedLevels,
        unlockedComponents: state.unlockedComponents,
      })
    );
  } catch {
    // ignore
  }
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const useGameStore = create<GameState & {
  placeComponent: (componentId: string, gridX: number, gridY: number) => boolean;
  removeComponent: (instanceId: string) => void;
  undo: () => void;
  resetLevel: () => void;
  validateLevel: () => ValidationResult;
  setCurrentLevel: (levelId: number) => void;
  completeLevel: () => void;
  setShowVictory: (show: boolean) => void;
  setShowLevelSelect: (show: boolean) => void;
}>((set, get) => {
  const saved = loadState();
  
  return {
    currentLevel: 1,
    placedComponents: [],
    history: [],
    unlockedLevels: saved.unlockedLevels || [1],
    unlockedComponents: saved.unlockedComponents || COMPONENTS.filter(c => c.unlockLevel <= 1).map(c => c.id),
    showVictory: false,
    showLevelSelect: false,

    placeComponent: (componentId: string, gridX: number, gridY: number) => {
      const state = get();
      const level = LEVELS.find(l => l.id === state.currentLevel);
      const component = COMPONENTS.find(c => c.id === componentId);
      
      if (!level || !component) return false;
      
      if (checkCollision(gridX, gridY, component.width, component.height, level, state.placedComponents)) {
        return false;
      }
      
      const newPlaced: PlacedComponent = {
        instanceId: generateId(),
        componentId,
        gridX,
        gridY,
        placedAt: Date.now(),
      };
      
      set(s => ({
        history: [...s.history, s.placedComponents],
        placedComponents: [...s.placedComponents, newPlaced],
      }));
      
      return true;
    },

    removeComponent: (instanceId: string) => {
      set(s => ({
        history: [...s.history, s.placedComponents],
        placedComponents: s.placedComponents.filter(p => p.instanceId !== instanceId),
      }));
    },

    undo: () => {
      set(s => {
        if (s.history.length === 0) return s;
        const newHistory = [...s.history];
        const previousState = newHistory.pop()!;
        return {
          history: newHistory,
          placedComponents: previousState,
        };
      });
    },

    resetLevel: () => {
      set({
        placedComponents: [],
        history: [],
      });
    },

    validateLevel: (): ValidationResult => {
      const state = get();
      const level = LEVELS.find(l => l.id === state.currentLevel);
      if (!level) {
        return {
          passed: false,
          budgetOk: false,
          coverageOk: false,
          pathOk: false,
          currentSpending: 0,
          currentCoverage: 0,
          issues: ['关卡未找到'],
        };
      }

      const spending = calculateSpending(state.placedComponents);
      const { coverage } = calculateCoverage(level, state.placedComponents);
      const pathOk = level.requirePath ? checkPathExists(level, state.placedComponents) : true;
      
      const budgetOk = spending <= level.budget;
      const coverageOk = coverage >= level.requiredCoverage;
      
      const issues: string[] = [];
      if (!budgetOk) issues.push(`预算超支！当前花费 ${spending}，预算上限 ${level.budget}`);
      if (!coverageOk) issues.push(`绿植覆盖率不足！当前 ${(coverage * 100).toFixed(1)}%，需要 ${(level.requiredCoverage * 100).toFixed(1)}%`);
      if (!pathOk) issues.push('通行动线受阻！从入口到出口没有可用的道路，请移除阻挡物或铺设石板路。');
      
      return {
        passed: budgetOk && coverageOk && pathOk,
        budgetOk,
        coverageOk,
        pathOk,
        currentSpending: spending,
        currentCoverage: coverage,
        issues,
      };
    },

    setCurrentLevel: (levelId: number) => {
      set({
        currentLevel: levelId,
        placedComponents: [],
        history: [],
        showLevelSelect: false,
      });
    },

    completeLevel: () => {
      const state = get();
      const nextLevel = state.currentLevel + 1;
      const level = LEVELS.find(l => l.id === state.currentLevel);
      
      const newUnlockedLevels = [...new Set([...state.unlockedLevels, state.currentLevel])];
      if (LEVELS.some(l => l.id === nextLevel)) {
        newUnlockedLevels.push(nextLevel);
      }
      
      const newUnlockedComponents = new Set(state.unlockedComponents);
      COMPONENTS.filter(c => c.unlockLevel <= nextLevel).forEach(c => newUnlockedComponents.add(c.id));
      
      const newState = {
        unlockedLevels: newUnlockedLevels,
        unlockedComponents: Array.from(newUnlockedComponents),
        showVictory: true,
      };
      
      set(newState);
      saveState({ ...state, ...newState });
    },

    setShowVictory: (show: boolean) => set({ showVictory: show }),
    setShowLevelSelect: (show: boolean) => set({ showLevelSelect: show }),
  };
});
