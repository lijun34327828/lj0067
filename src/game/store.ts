import { create } from 'zustand';
import type { GameState, PlacedComponent, ValidationResult } from './types';
import { LEVELS, COMPONENTS } from './config';
import { checkCollision, getRotatedSize, getComponentEffectiveSize } from './utils/collision';
import { checkPathExists } from './utils/pathfinding';
import { calculateCoverage, calculateSpending } from './utils/coverage';

const STORAGE_KEY = 'manor-garden-save';
const MAX_HISTORY = 50;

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

function deepCloneComponents(components: PlacedComponent[]): PlacedComponent[] {
  return components.map(c => ({ ...c }));
}

function pushHistory(state: { placedComponents: PlacedComponent[]; history: PlacedComponent[][]; future: PlacedComponent[][] }): {
  history: PlacedComponent[][];
  future: PlacedComponent[][];
} {
  const newHistory = [...state.history, deepCloneComponents(state.placedComponents)];
  if (newHistory.length > MAX_HISTORY) {
    newHistory.shift();
  }
  return {
    history: newHistory,
    future: [],
  };
}

export const useGameStore = create<GameState & {
  future: PlacedComponent[][];
  placeComponent: (componentId: string, gridX: number, gridY: number) => boolean;
  removeComponent: (instanceId: string) => void;
  removeComponents: (instanceIds: string[]) => void;
  moveComponent: (instanceId: string, newGridX: number, newGridY: number) => boolean;
  moveComponents: (moves: Array<{ instanceId: string; newGridX: number; newGridY: number }>) => boolean;
  rotateComponent: (instanceId: string) => boolean;
  rotateComponents: (instanceIds: string[]) => boolean;
  undo: () => void;
  redo: () => void;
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
    future: [],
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
        rotation: 0,
        placedAt: Date.now(),
      };
      
      set(s => ({
        ...pushHistory(s),
        placedComponents: [...s.placedComponents, newPlaced],
      }));
      
      return true;
    },

    removeComponent: (instanceId: string) => {
      set(s => ({
        ...pushHistory(s),
        placedComponents: s.placedComponents.filter(p => p.instanceId !== instanceId),
      }));
    },

    removeComponents: (instanceIds: string[]) => {
      if (instanceIds.length === 0) return;
      const idSet = new Set(instanceIds);
      set(s => ({
        ...pushHistory(s),
        placedComponents: s.placedComponents.filter(p => !idSet.has(p.instanceId)),
      }));
    },

    moveComponent: (instanceId: string, newGridX: number, newGridY: number) => {
      const state = get();
      const level = LEVELS.find(l => l.id === state.currentLevel);
      if (!level) return false;

      const placed = state.placedComponents.find(p => p.instanceId === instanceId);
      if (!placed) return false;

      const size = getComponentEffectiveSize(placed);
      if (checkCollision(newGridX, newGridY, size.width, size.height, level, state.placedComponents, instanceId)) {
        return false;
      }

      set(s => ({
        ...pushHistory(s),
        placedComponents: s.placedComponents.map(p =>
          p.instanceId === instanceId ? { ...p, gridX: newGridX, gridY: newGridY } : p
        ),
      }));
      return true;
    },

    moveComponents: (moves: Array<{ instanceId: string; newGridX: number; newGridY: number }>) => {
      if (moves.length === 0) return false;
      const state = get();
      const level = LEVELS.find(l => l.id === state.currentLevel);
      if (!level) return false;

      const movingIds = new Set(moves.map(m => m.instanceId));
      const moveMap = new Map(moves.map(m => [m.instanceId, { newGridX: m.newGridX, newGridY: m.newGridY }]));

      for (const move of moves) {
        const placed = state.placedComponents.find(p => p.instanceId === move.instanceId);
        if (!placed) continue;
        const size = getComponentEffectiveSize(placed);
        const othersForCollision = state.placedComponents.filter(p => !movingIds.has(p.instanceId));
        if (checkCollision(move.newGridX, move.newGridY, size.width, size.height, level, othersForCollision)) {
          return false;
        }
      }

      const tempPlaced = state.placedComponents.map(p => {
        const move = moveMap.get(p.instanceId);
        if (move) {
          return { ...p, gridX: move.newGridX, gridY: move.newGridY };
        }
        return p;
      });

      for (let i = 0; i < tempPlaced.length; i++) {
        for (let j = i + 1; j < tempPlaced.length; j++) {
          const a = tempPlaced[i];
          const b = tempPlaced[j];
          if (!movingIds.has(a.instanceId) && !movingIds.has(b.instanceId)) continue;
          const sizeA = getComponentEffectiveSize(a);
          const sizeB = getComponentEffectiveSize(b);
          if (
            a.gridX < b.gridX + sizeB.width &&
            a.gridX + sizeA.width > b.gridX &&
            a.gridY < b.gridY + sizeB.height &&
            a.gridY + sizeA.height > b.gridY
          ) {
            return false;
          }
        }
      }

      set(s => ({
        ...pushHistory(s),
        placedComponents: tempPlaced,
      }));
      return true;
    },

    rotateComponent: (instanceId: string) => {
      const state = get();
      const level = LEVELS.find(l => l.id === state.currentLevel);
      if (!level) return false;

      const placed = state.placedComponents.find(p => p.instanceId === instanceId);
      if (!placed) return false;

      const comp = COMPONENTS.find(c => c.id === placed.componentId);
      if (!comp) return false;

      const newRotation = ((placed.rotation + 90) % 360) as 0 | 90 | 180 | 270;
      const newSize = getRotatedSize(comp, newRotation);

      if (checkCollision(placed.gridX, placed.gridY, newSize.width, newSize.height, level, state.placedComponents, instanceId)) {
        return false;
      }

      set(s => ({
        ...pushHistory(s),
        placedComponents: s.placedComponents.map(p =>
          p.instanceId === instanceId ? { ...p, rotation: newRotation } : p
        ),
      }));
      return true;
    },

    rotateComponents: (instanceIds: string[]) => {
      if (instanceIds.length === 0) return false;
      const state = get();
      const level = LEVELS.find(l => l.id === state.currentLevel);
      if (!level) return false;

      const rotatingIds = new Set(instanceIds);
      const tempPlaced = state.placedComponents.map(p => {
        if (rotatingIds.has(p.instanceId)) {
          const newRotation = ((p.rotation + 90) % 360) as 0 | 90 | 180 | 270;
          return { ...p, rotation: newRotation };
        }
        return p;
      });

      for (const placed of tempPlaced) {
        if (!rotatingIds.has(placed.instanceId)) continue;
        const comp = COMPONENTS.find(c => c.id === placed.componentId);
        if (!comp) continue;
        const size = getComponentEffectiveSize(placed);
        const othersForCollision = tempPlaced.filter(p => p.instanceId !== placed.instanceId);
        if (checkCollision(placed.gridX, placed.gridY, size.width, size.height, level, othersForCollision)) {
          return false;
        }
      }

      set(s => ({
        ...pushHistory(s),
        placedComponents: tempPlaced,
      }));
      return true;
    },

    undo: () => {
      set(s => {
        if (s.history.length === 0) return s;
        const newHistory = [...s.history];
        const previousState = newHistory.pop()!;
        return {
          history: newHistory,
          future: [...s.future, deepCloneComponents(s.placedComponents)],
          placedComponents: previousState,
        };
      });
    },

    redo: () => {
      set(s => {
        if (s.future.length === 0) return s;
        const newFuture = [...s.future];
        const nextState = newFuture.pop()!;
        return {
          history: [...s.history, deepCloneComponents(s.placedComponents)],
          future: newFuture,
          placedComponents: nextState,
        };
      });
    },

    resetLevel: () => {
      set({
        placedComponents: [],
        history: [],
        future: [],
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
        future: [],
        showLevelSelect: false,
      });
    },

    completeLevel: () => {
      const state = get();
      const nextLevel = state.currentLevel + 1;
      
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
