export type ComponentType = 'pool' | 'flowerbed' | 'sculpture' | 'pavilion' | 'fountain' | 'bench' | 'tree' | 'path' | 'rosery' | 'gazebo';

export interface LandscapeComponent {
  id: string;
  type: ComponentType;
  name: string;
  width: number;
  height: number;
  price: number;
  isGreen: boolean;
  isPath: boolean;
  unlockLevel: number;
  emoji: string;
  color: string;
  description: string;
}

export interface PlacedComponent {
  instanceId: string;
  componentId: string;
  gridX: number;
  gridY: number;
  rotation: 0 | 90 | 180 | 270;
  placedAt: number;
}

export interface LevelConfig {
  id: number;
  name: string;
  description: string;
  gridWidth: number;
  gridHeight: number;
  cellSize: number;
  budget: number;
  requiredCoverage: number;
  requirePath: boolean;
  entrance: { x: number; y: number };
  exit: { x: number; y: number };
  obstacles: Array<{ x: number; y: number; w: number; h: number; name: string }>;
  reward: string[];
}

export interface GameState {
  currentLevel: number;
  placedComponents: PlacedComponent[];
  history: PlacedComponent[][];
  future: PlacedComponent[][];
  unlockedLevels: number[];
  unlockedComponents: string[];
  showVictory: boolean;
  showLevelSelect: boolean;
}

export interface ValidationResult {
  passed: boolean;
  budgetOk: boolean;
  coverageOk: boolean;
  pathOk: boolean;
  currentSpending: number;
  currentCoverage: number;
  issues: string[];
}

export interface DragState {
  isDragging: boolean;
  componentId: string | null;
  gridX: number;
  gridY: number;
  canPlace: boolean;
}
