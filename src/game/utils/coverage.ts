import type { LevelConfig, PlacedComponent } from '../types';
import { COMPONENTS } from '../config';
import { getComponentEffectiveSize } from './collision';

export function calculateCoverage(
  level: LevelConfig,
  placedComponents: PlacedComponent[]
): { greenCells: number; totalUsableCells: number; coverage: number } {
  let obstacleCells = 0;
  for (const obs of level.obstacles) {
    obstacleCells += obs.w * obs.h;
  }
  
  const totalCells = level.gridWidth * level.gridHeight;
  const totalUsableCells = totalCells - obstacleCells;
  
  const greenCovered = new Set<string>();
  
  for (const placed of placedComponents) {
    const comp = COMPONENTS.find(c => c.id === placed.componentId);
    if (!comp || !comp.isGreen) continue;
    
    const size = getComponentEffectiveSize(placed);
    for (let x = placed.gridX; x < placed.gridX + size.width; x++) {
      for (let y = placed.gridY; y < placed.gridY + size.height; y++) {
        greenCovered.add(`${x},${y}`);
      }
    }
  }
  
  const greenCells = greenCovered.size;
  const coverage = totalUsableCells > 0 ? greenCells / totalUsableCells : 0;
  
  return { greenCells, totalUsableCells, coverage };
}

export function calculateSpending(placedComponents: PlacedComponent[]): number {
  let total = 0;
  for (const placed of placedComponents) {
    const comp = COMPONENTS.find(c => c.id === placed.componentId);
    if (comp) {
      total += comp.price;
    }
  }
  return total;
}
