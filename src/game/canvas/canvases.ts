import { COMPONENTS } from '../config';
import type { LevelConfig, PlacedComponent } from '../types';
import { isObstacleAt } from '../utils/collision';

const LOGIC_CANVAS_ID = 'logic-canvas-9827';

export interface SelectionBox {
  startPixelX: number;
  startPixelY: number;
  endPixelX: number;
  endPixelY: number;
}

export class LogicCanvas9827 {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor() {
    let canvas = document.getElementById(LOGIC_CANVAS_ID) as HTMLCanvasElement | null;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = LOGIC_CANVAS_ID;
      canvas.style.display = 'none';
      document.body.appendChild(canvas);
    }
    this.canvas = canvas;
    this.ctx = this.canvas.getContext('2d')!;
  }

  resize(width: number, height: number) {
    this.canvas.width = width;
    this.canvas.height = height;
  }

  renderGrid(level: LevelConfig, cellSize: number) {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let x = 0; x < level.gridWidth; x++) {
      for (let y = 0; y < level.gridHeight; y++) {
        const px = x * cellSize;
        const py = y * cellSize;

        if (isObstacleAt(x, y, level)) {
          ctx.fillStyle = '#6d4c41';
        } else if ((x + y) % 2 === 0) {
          ctx.fillStyle = '#7cb342';
        } else {
          ctx.fillStyle = '#8bc34a';
        }
        ctx.fillRect(px, py, cellSize, cellSize);
      }
    }

    ctx.strokeStyle = 'rgba(45, 90, 39, 0.3)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= level.gridWidth; x++) {
      ctx.beginPath();
      ctx.moveTo(x * cellSize, 0);
      ctx.lineTo(x * cellSize, level.gridHeight * cellSize);
      ctx.stroke();
    }
    for (let y = 0; y <= level.gridHeight; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * cellSize);
      ctx.lineTo(level.gridWidth * cellSize, y * cellSize);
      ctx.stroke();
    }
  }

  getPixelAt(x: number, y: number): string {
    const data = this.ctx.getImageData(x, y, 1, 1).data;
    return `rgb(${data[0]}, ${data[1]}, ${data[2]})`;
  }

  destroy() {
    if (this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}

export function renderInteractionCanvas(
  ctx: CanvasRenderingContext2D,
  level: LevelConfig,
  cellSize: number,
  placedComponents: PlacedComponent[],
  dragPreview: { componentId: string; gridX: number; gridY: number; canPlace: boolean } | null,
  hoveredInstance: string | null,
  selectedInstanceIds: string[],
  selectionBox: SelectionBox | null,
  movePreview: Array<{ instanceId: string; gridX: number; gridY: number; canPlace: boolean }> | null
) {
  const width = level.gridWidth * cellSize;
  const height = level.gridHeight * cellSize;

  ctx.clearRect(0, 0, width, height);

  drawGrassBackground(ctx, width, height, cellSize, level);
  drawGrid(ctx, level, cellSize);
  drawObstacles(ctx, level, cellSize);
  drawEntranceExit(ctx, level, cellSize);

  const selectedSet = new Set(selectedInstanceIds);

  for (const placed of placedComponents) {
    const comp = COMPONENTS.find(c => c.id === placed.componentId);
    if (!comp) continue;

    const isInMovePreview = movePreview?.find(m => m.instanceId === placed.instanceId);
    if (isInMovePreview) continue;

    drawComponent(
      ctx,
      comp,
      placed.gridX,
      placed.gridY,
      placed.rotation,
      cellSize,
      hoveredInstance === placed.instanceId,
      selectedSet.has(placed.instanceId)
    );
  }

  if (movePreview && movePreview.length > 0) {
    for (const mp of movePreview) {
      const placed = placedComponents.find(p => p.instanceId === mp.instanceId);
      if (!placed) continue;
      const comp = COMPONENTS.find(c => c.id === placed.componentId);
      if (!comp) continue;
      drawMovePreview(ctx, comp, mp.gridX, mp.gridY, placed.rotation, cellSize, mp.canPlace);
    }
  }

  if (dragPreview) {
    const comp = COMPONENTS.find(c => c.id === dragPreview.componentId);
    if (comp) {
      drawDragPreview(ctx, comp, dragPreview.gridX, dragPreview.gridY, cellSize, dragPreview.canPlace);
    }
  }

  if (selectionBox) {
    drawSelectionBox(ctx, selectionBox);
  }

  if (selectedInstanceIds.length >= 2) {
    drawMultiSelectionOutline(ctx, placedComponents, selectedInstanceIds, cellSize);
  }
}

function drawGrassBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cellSize: number,
  level: LevelConfig
) {
  for (let x = 0; x < level.gridWidth; x++) {
    for (let y = 0; y < level.gridHeight; y++) {
      const isObs = level.obstacles.some(obs =>
        x >= obs.x && x < obs.x + obs.w && y >= obs.y && y < obs.y + obs.h
      );
      if (isObs) continue;

      const px = x * cellSize;
      const py = y * cellSize;
      const shade = (x * 7 + y * 13) % 5;
      const colors = ['#689f38', '#7cb342', '#8bc34a', '#7cb342', '#9ccc65'];
      ctx.fillStyle = colors[shade];
      ctx.fillRect(px, py, cellSize, cellSize);

      if (shade === 2 || shade === 4) {
        ctx.fillStyle = 'rgba(139, 195, 74, 0.3)';
        for (let i = 0; i < 3; i++) {
          const gx = px + Math.random() * cellSize;
          const gy = py + Math.random() * cellSize;
          ctx.beginPath();
          ctx.arc(gx, gy, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
}

function drawGrid(ctx: CanvasRenderingContext2D, level: LevelConfig, cellSize: number) {
  ctx.strokeStyle = 'rgba(45, 90, 39, 0.15)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= level.gridWidth; x++) {
    ctx.beginPath();
    ctx.moveTo(x * cellSize, 0);
    ctx.lineTo(x * cellSize, level.gridHeight * cellSize);
    ctx.stroke();
  }
  for (let y = 0; y <= level.gridHeight; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * cellSize);
    ctx.lineTo(level.gridWidth * cellSize, y * cellSize);
    ctx.stroke();
  }
}

function drawObstacles(ctx: CanvasRenderingContext2D, level: LevelConfig, cellSize: number) {
  for (const obs of level.obstacles) {
    const px = obs.x * cellSize;
    const py = obs.y * cellSize;
    const w = obs.w * cellSize;
    const h = obs.h * cellSize;

    const gradient = ctx.createLinearGradient(px, py, px, py + h);
    gradient.addColorStop(0, '#a1887f');
    gradient.addColorStop(1, '#6d4c41');
    ctx.fillStyle = gradient;
    
    ctx.beginPath();
    const r = cellSize * 0.15;
    ctx.moveTo(px + r, py);
    ctx.lineTo(px + w - r, py);
    ctx.quadraticCurveTo(px + w, py, px + w, py + r);
    ctx.lineTo(px + w, py + h - r);
    ctx.quadraticCurveTo(px + w, py + h, px + w - r, py + h);
    ctx.lineTo(px + r, py + h);
    ctx.quadraticCurveTo(px, py + h, px, py + h - r);
    ctx.lineTo(px, py + r);
    ctx.quadraticCurveTo(px, py, px + r, py);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#4e342e';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#fff8e1';
    ctx.font = `bold ${cellSize * 0.35}px "Noto Serif SC", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(obs.name, px + w / 2, py + h / 2);
  }
}

function drawEntranceExit(ctx: CanvasRenderingContext2D, level: LevelConfig, cellSize: number) {
  const drawMarker = (x: number, y: number, label: string, color: string) => {
    const px = x * cellSize + cellSize / 2;
    const py = y * cellSize + cellSize / 2;
    const r = cellSize * 0.35;

    ctx.beginPath();
    ctx.arc(px, py, r + 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.font = `bold ${cellSize * 0.3}px "Noto Sans SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px, py);
  };

  drawMarker(level.entrance.x, level.entrance.y, '入', '#ef5350');
  drawMarker(level.exit.x, level.exit.y, '出', '#66bb6a');
}

function drawComponent(
  ctx: CanvasRenderingContext2D,
  comp: typeof COMPONENTS[number],
  gridX: number,
  gridY: number,
  rotation: 0 | 90 | 180 | 270,
  cellSize: number,
  hovered: boolean,
  selected: boolean
) {
  const effW = (rotation === 90 || rotation === 270 ? comp.height : comp.width) * cellSize;
  const effH = (rotation === 90 || rotation === 270 ? comp.width : comp.height) * cellSize;
  const px = gridX * cellSize;
  const py = gridY * cellSize;
  const padding = cellSize * 0.08;

  ctx.save();

  if (selected) {
    ctx.shadowColor = 'rgba(66, 165, 245, 1)';
    ctx.shadowBlur = 25;
  } else if (hovered) {
    ctx.shadowColor = 'rgba(255, 215, 0, 0.9)';
    ctx.shadowBlur = 22;
  } else {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
  }

  const cx = px + effW / 2;
  const cy = py + effH / 2;
  ctx.translate(cx, cy);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.translate(-cx, -cy);

  const drawPx = px;
  const drawPy = py;
  const drawW = comp.width * cellSize;
  const drawH = comp.height * cellSize;

  const r = cellSize * 0.12;
  ctx.beginPath();
  ctx.moveTo(drawPx + padding + r, drawPy + padding);
  ctx.lineTo(drawPx + drawW - padding - r, drawPy + padding);
  ctx.quadraticCurveTo(drawPx + drawW - padding, drawPy + padding, drawPx + drawW - padding, drawPy + padding + r);
  ctx.lineTo(drawPx + drawW - padding, drawPy + drawH - padding - r);
  ctx.quadraticCurveTo(drawPx + drawW - padding, drawPy + drawH - padding, drawPx + drawW - padding - r, drawPy + drawH - padding);
  ctx.lineTo(drawPx + padding + r, drawPy + drawH - padding);
  ctx.quadraticCurveTo(drawPx + padding, drawPy + drawH - padding, drawPx + padding, drawPy + drawH - padding - r);
  ctx.lineTo(drawPx + padding, drawPy + padding + r);
  ctx.quadraticCurveTo(drawPx + padding, drawPy + padding, drawPx + padding + r, drawPy + padding);
  ctx.closePath();

  const gradient = ctx.createLinearGradient(drawPx, drawPy, drawPx, drawPy + drawH);
  gradient.addColorStop(0, lightenColor(comp.color, 20));
  gradient.addColorStop(1, comp.color);
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  if (selected) {
    ctx.strokeStyle = '#2196f3';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 4]);
  } else if (hovered) {
    ctx.strokeStyle = '#ffc107';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 3]);
  } else {
    ctx.strokeStyle = darkenColor(comp.color, 25);
    ctx.lineWidth = 2;
  }
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#333';
  const fontSize = Math.min(drawW, drawH) * 0.45;
  ctx.font = `${fontSize}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(comp.emoji, drawPx + drawW / 2, drawPy + drawH / 2);

  if (rotation !== 0) {
    ctx.fillStyle = 'rgba(33, 150, 243, 0.9)';
    ctx.font = `bold ${cellSize * 0.22}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const indicatorX = drawPx + drawW - cellSize * 0.18;
    const indicatorY = drawPy + cellSize * 0.18;
    ctx.beginPath();
    ctx.arc(indicatorX, indicatorY, cellSize * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText('↻', indicatorX, indicatorY);
  }

  ctx.restore();
}

function drawMovePreview(
  ctx: CanvasRenderingContext2D,
  comp: typeof COMPONENTS[number],
  gridX: number,
  gridY: number,
  rotation: 0 | 90 | 180 | 270,
  cellSize: number,
  canPlace: boolean
) {
  const effW = (rotation === 90 || rotation === 270 ? comp.height : comp.width) * cellSize;
  const effH = (rotation === 90 || rotation === 270 ? comp.width : comp.height) * cellSize;
  const px = gridX * cellSize;
  const py = gridY * cellSize;

  ctx.save();
  ctx.globalAlpha = 0.5;

  ctx.fillStyle = canPlace ? 'rgba(76, 175, 80, 0.25)' : 'rgba(244, 67, 54, 0.25)';
  ctx.fillRect(px, py, effW, effH);

  ctx.strokeStyle = canPlace ? '#4caf50' : '#f44336';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 4]);
  ctx.strokeRect(px + 1, py + 1, effW - 2, effH - 2);
  ctx.setLineDash([]);

  const cx = px + effW / 2;
  const cy = py + effH / 2;
  ctx.translate(cx, cy);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.translate(-cx, -cy);

  const drawW = comp.width * cellSize;
  const drawH = comp.height * cellSize;
  const drawPx = px;
  const drawPy = py;

  ctx.globalAlpha = 0.75;
  const fontSize = Math.min(drawW, drawH) * 0.45;
  ctx.font = `${fontSize}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = canPlace ? '#2e7d32' : '#c62828';
  ctx.fillText(comp.emoji, drawPx + drawW / 2, drawPy + drawH / 2);

  ctx.restore();
}

function drawDragPreview(
  ctx: CanvasRenderingContext2D,
  comp: typeof COMPONENTS[number],
  gridX: number,
  gridY: number,
  cellSize: number,
  canPlace: boolean
) {
  const px = gridX * cellSize;
  const py = gridY * cellSize;
  const w = comp.width * cellSize;
  const h = comp.height * cellSize;

  ctx.save();
  ctx.globalAlpha = 0.6;

  ctx.fillStyle = canPlace ? 'rgba(76, 175, 80, 0.3)' : 'rgba(244, 67, 54, 0.3)';
  ctx.fillRect(px, py, w, h);

  ctx.strokeStyle = canPlace ? '#4caf50' : '#f44336';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 4]);
  ctx.strokeRect(px + 1, py + 1, w - 2, h - 2);
  ctx.setLineDash([]);

  ctx.globalAlpha = 0.8;
  const fontSize = Math.min(w, h) * 0.45;
  ctx.font = `${fontSize}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(comp.emoji, px + w / 2, py + h / 2);

  ctx.restore();
}

function drawSelectionBox(ctx: CanvasRenderingContext2D, box: SelectionBox) {
  const minX = Math.min(box.startPixelX, box.endPixelX);
  const minY = Math.min(box.startPixelY, box.endPixelY);
  const w = Math.abs(box.endPixelX - box.startPixelX);
  const h = Math.abs(box.endPixelY - box.startPixelY);

  ctx.save();
  ctx.fillStyle = 'rgba(33, 150, 243, 0.12)';
  ctx.fillRect(minX, minY, w, h);

  ctx.strokeStyle = '#2196f3';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(minX, minY, w, h);
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(33, 150, 243, 0.8)';
  const handleSize = 6;
  const corners = [
    [minX, minY],
    [minX + w, minY],
    [minX, minY + h],
    [minX + w, minY + h],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillRect(cx - handleSize / 2, cy - handleSize / 2, handleSize, handleSize);
  }

  ctx.restore();
}

function drawMultiSelectionOutline(
  ctx: CanvasRenderingContext2D,
  placedComponents: PlacedComponent[],
  selectedInstanceIds: string[],
  cellSize: number
) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const selectedSet = new Set(selectedInstanceIds);

  for (const placed of placedComponents) {
    if (!selectedSet.has(placed.instanceId)) continue;
    const comp = COMPONENTS.find(c => c.id === placed.componentId);
    if (!comp) continue;
    const effW = (placed.rotation === 90 || placed.rotation === 270 ? comp.height : comp.width);
    const effH = (placed.rotation === 90 || placed.rotation === 270 ? comp.width : comp.height);
    minX = Math.min(minX, placed.gridX);
    minY = Math.min(minY, placed.gridY);
    maxX = Math.max(maxX, placed.gridX + effW);
    maxY = Math.max(maxY, placed.gridY + effH);
  }

  if (minX === Infinity) return;

  const padding = cellSize * 0.1;
  const px = minX * cellSize - padding;
  const py = minY * cellSize - padding;
  const w = (maxX - minX) * cellSize + padding * 2;
  const h = (maxY - minY) * cellSize + padding * 2;

  ctx.save();
  ctx.strokeStyle = '#ff9800';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 5]);
  ctx.strokeRect(px, py, w, h);
  ctx.setLineDash([]);

  ctx.fillStyle = '#ff9800';
  ctx.font = `bold ${cellSize * 0.28}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  const label = `已选 ${selectedInstanceIds.length} 个`;
  const labelW = ctx.measureText(label).width + cellSize * 0.3;
  const labelH = cellSize * 0.4;
  ctx.fillStyle = 'rgba(255, 152, 0, 0.95)';
  ctx.beginPath();
  ctx.roundRect(px, py - labelH, labelW, labelH, [4, 4, 0, 0]);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText(label, px + cellSize * 0.15, py - cellSize * 0.05);

  ctx.restore();
}

function lightenColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, (num >> 16) + amt);
  const G = Math.min(255, ((num >> 8) & 0x00ff) + amt);
  const B = Math.min(255, (num & 0x0000ff) + amt);
  return `rgb(${R}, ${G}, ${B})`;
}

function darkenColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, (num >> 16) - amt);
  const G = Math.max(0, ((num >> 8) & 0x00ff) - amt);
  const B = Math.max(0, (num & 0x0000ff) - amt);
  return `rgb(${R}, ${G}, ${B})`;
}
