import { COMPONENTS } from '../config';
import type { LevelConfig, PlacedComponent } from '../types';
import { isObstacleAt } from '../utils/collision';

const LOGIC_CANVAS_ID = 'logic-canvas-9827';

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
  selectedInstance: string | null
) {
  const width = level.gridWidth * cellSize;
  const height = level.gridHeight * cellSize;

  ctx.clearRect(0, 0, width, height);

  drawGrassBackground(ctx, width, height, cellSize, level);
  drawGrid(ctx, level, cellSize);
  drawObstacles(ctx, level, cellSize);
  drawEntranceExit(ctx, level, cellSize);

  for (const placed of placedComponents) {
    const comp = COMPONENTS.find(c => c.id === placed.componentId);
    if (!comp) continue;
    drawComponent(
      ctx,
      comp,
      placed.gridX,
      placed.gridY,
      cellSize,
      hoveredInstance === placed.instanceId,
      selectedInstance === placed.instanceId
    );
  }

  if (dragPreview) {
    const comp = COMPONENTS.find(c => c.id === dragPreview.componentId);
    if (comp) {
      drawDragPreview(ctx, comp, dragPreview.gridX, dragPreview.gridY, cellSize, dragPreview.canPlace);
    }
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
  cellSize: number,
  hovered: boolean,
  selected: boolean
) {
  const px = gridX * cellSize;
  const py = gridY * cellSize;
  const w = comp.width * cellSize;
  const h = comp.height * cellSize;
  const padding = cellSize * 0.08;

  ctx.save();
  
  if (selected) {
    ctx.shadowColor = 'rgba(66, 165, 245, 1)';
    ctx.shadowBlur = 25;
  } else if (hovered) {
    ctx.shadowColor = 'rgba(255, 215, 0, 0.8)';
    ctx.shadowBlur = 20;
  } else {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
  }

  const r = cellSize * 0.12;
  ctx.beginPath();
  ctx.moveTo(px + padding + r, py + padding);
  ctx.lineTo(px + w - padding - r, py + padding);
  ctx.quadraticCurveTo(px + w - padding, py + padding, px + w - padding, py + padding + r);
  ctx.lineTo(px + w - padding, py + h - padding - r);
  ctx.quadraticCurveTo(px + w - padding, py + h - padding, px + w - padding - r, py + h - padding);
  ctx.lineTo(px + padding + r, py + h - padding);
  ctx.quadraticCurveTo(px + padding, py + h - padding, px + padding, py + h - padding - r);
  ctx.lineTo(px + padding, py + padding + r);
  ctx.quadraticCurveTo(px + padding, py + padding, px + padding + r, py + padding);
  ctx.closePath();

  const gradient = ctx.createLinearGradient(px, py, px, py + h);
  gradient.addColorStop(0, lightenColor(comp.color, 20));
  gradient.addColorStop(1, comp.color);
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  if (selected) {
    ctx.strokeStyle = '#2196f3';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 4]);
  } else {
    ctx.strokeStyle = darkenColor(comp.color, 25);
    ctx.lineWidth = 2;
  }
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#333';
  const fontSize = Math.min(w, h) * 0.45;
  ctx.font = `${fontSize}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(comp.emoji, px + w / 2, py + h / 2);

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
