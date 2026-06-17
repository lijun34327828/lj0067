import type { LevelConfig, PlacedComponent, LandscapeComponent } from '../types';
import { COMPONENTS } from '../config';

export function checkCollision(
  gridX: number,
  gridY: number,
  width: number,
  height: number,
  level: LevelConfig,
  placedComponents: PlacedComponent[],
  excludeInstanceId?: string
): boolean {
  if (gridX < 0 || gridY < 0 || gridX + width > level.gridWidth || gridY + height > level.gridHeight) {
    return true;
  }

  for (const obs of level.obstacles) {
    if (
      gridX < obs.x + obs.w &&
      gridX + width > obs.x &&
      gridY < obs.y + obs.h &&
      gridY + height > obs.y
    ) {
      return true;
    }
  }

  for (const placed of placedComponents) {
    if (excludeInstanceId && placed.instanceId === excludeInstanceId) continue;
    const comp = COMPONENTS.find(c => c.id === placed.componentId);
    if (!comp) continue;
    if (
      gridX < placed.gridX + comp.width &&
      gridX + width > placed.gridX &&
      gridY < placed.gridY + comp.height &&
      gridY + height > placed.gridY
    ) {
      return true;
    }
  }

  return false;
}

export function getComponentAt(gridX: number, gridY: number, placedComponents: PlacedComponent[]): PlacedComponent | null {
  for (const placed of placedComponents) {
    const comp = COMPONENTS.find(c => c.id === placed.componentId);
    if (!comp) continue;
    if (
      gridX >= placed.gridX &&
      gridX < placed.gridX + comp.width &&
      gridY >= placed.gridY &&
      gridY < placed.gridY + comp.height
    ) {
      return placed;
    }
  }
  return null;
}

export function isObstacleAt(gridX: number, gridY: number, level: LevelConfig): boolean {
  for (const obs of level.obstacles) {
    if (
      gridX >= obs.x &&
      gridX < obs.x + obs.w &&
      gridY >= obs.y &&
      gridY < obs.y + obs.h
    ) {
      return true;
    }
  }
  return false;
}
