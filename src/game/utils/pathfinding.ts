import type { LevelConfig, PlacedComponent } from '../types';
import { COMPONENTS } from '../config';
import { getComponentEffectiveSize } from './collision';

export function checkPathExists(
  level: LevelConfig,
  placedComponents: PlacedComponent[]
): boolean {
  const { entrance, exit, gridWidth, gridHeight } = level;
  
  const blocked = new Set<string>();
  
  for (const obs of level.obstacles) {
    for (let x = obs.x; x < obs.x + obs.w; x++) {
      for (let y = obs.y; y < obs.y + obs.h; y++) {
        blocked.add(`${x},${y}`);
      }
    }
  }
  
  for (const placed of placedComponents) {
    const comp = COMPONENTS.find(c => c.id === placed.componentId);
    if (!comp) continue;
    if (comp.isPath) continue;
    const size = getComponentEffectiveSize(placed);
    for (let x = placed.gridX; x < placed.gridX + size.width; x++) {
      for (let y = placed.gridY; y < placed.gridY + size.height; y++) {
        blocked.add(`${x},${y}`);
      }
    }
  }
  
  const queue: Array<{ x: number; y: number }> = [{ x: entrance.x, y: entrance.y }];
  const visited = new Set<string>();
  visited.add(`${entrance.x},${entrance.y}`);
  
  const directions = [
    { dx: 0, dy: -1 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
    { dx: 1, dy: 0 },
  ];
  
  while (queue.length > 0) {
    const current = queue.shift()!;
    
    if (current.x === exit.x && current.y === exit.y) {
      return true;
    }
    
    for (const dir of directions) {
      const nx = current.x + dir.dx;
      const ny = current.y + dir.dy;
      const key = `${nx},${ny}`;
      
      if (
        nx >= 0 && nx < gridWidth &&
        ny >= 0 && ny < gridHeight &&
        !visited.has(key) &&
        !blocked.has(key)
      ) {
        visited.add(key);
        queue.push({ x: nx, y: ny });
      }
    }
  }
  
  return false;
}
