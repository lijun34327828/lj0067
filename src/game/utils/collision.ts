import type { LevelConfig, PlacedComponent, LandscapeComponent } from '../types';
import { COMPONENTS } from '../config';

export function getRotatedSize(comp: LandscapeComponent, rotation: 0 | 90 | 180 | 270): { width: number; height: number } {
  if (rotation === 90 || rotation === 270) {
    return { width: comp.height, height: comp.width };
  }
  return { width: comp.width, height: comp.height };
}

export function getComponentEffectiveSize(placed: PlacedComponent): { width: number; height: number } {
  const comp = COMPONENTS.find(c => c.id === placed.componentId);
  if (!comp) return { width: 0, height: 0 };
  return getRotatedSize(comp, placed.rotation);
}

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
    const size = getComponentEffectiveSize(placed);
    if (
      gridX < placed.gridX + size.width &&
      gridX + width > placed.gridX &&
      gridY < placed.gridY + size.height &&
      gridY + height > placed.gridY
    ) {
      return true;
    }
  }

  return false;
}

export function getComponentAt(gridX: number, gridY: number, placedComponents: PlacedComponent[]): PlacedComponent | null {
  for (const placed of placedComponents) {
    const size = getComponentEffectiveSize(placed);
    if (
      gridX >= placed.gridX &&
      gridX < placed.gridX + size.width &&
      gridY >= placed.gridY &&
      gridY < placed.gridY + size.height
    ) {
      return placed;
    }
  }
  return null;
}

export function getComponentsInRect(
  startGridX: number,
  startGridY: number,
  endGridX: number,
  endGridY: number,
  placedComponents: PlacedComponent[]
): string[] {
  const minX = Math.min(startGridX, endGridX);
  const maxX = Math.max(startGridX, endGridX);
  const minY = Math.min(startGridY, endGridY);
  const maxY = Math.max(startGridY, endGridY);
  const result: string[] = [];

  for (const placed of placedComponents) {
    const size = getComponentEffectiveSize(placed);
    const compRight = placed.gridX + size.width;
    const compBottom = placed.gridY + size.height;
    if (
      placed.gridX <= maxX + 1 &&
      compRight >= minX &&
      placed.gridY <= maxY + 1 &&
      compBottom >= minY
    ) {
      result.push(placed.instanceId);
    }
  }
  return result;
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
