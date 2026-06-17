import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useGameStore } from '@/game/store';
import { LEVELS, COMPONENTS } from '@/game/config';
import { renderInteractionCanvas, LogicCanvas9827 } from '@/game/canvas/canvases';
import { checkCollision, getComponentAt } from '@/game/utils/collision';
import type { DragState } from '@/game/types';

interface GameCanvasProps {
  selectedInstanceId: string | null;
  onSelectInstance: (instanceId: string | null) => void;
}

const INTERACTION_CANVAS_ID = 'interaction-canvas-3827';

export const GameCanvas: React.FC<GameCanvasProps> = ({ selectedInstanceId, onSelectInstance }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logicCanvasRef = useRef<LogicCanvas9827 | null>(null);
  const { currentLevel, placedComponents, placeComponent } = useGameStore();
  const level = LEVELS.find(l => l.id === currentLevel);

  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    componentId: null,
    gridX: -1,
    gridY: -1,
    canPlace: false,
  });

  const [hoveredInstance, setHoveredInstance] = useState<string | null>(null);
  const [draggedComponentId, setDraggedComponentId] = useState<string | null>(null);

  const cellSize = level?.cellSize || 48;
  const canvasWidth = level ? level.gridWidth * cellSize : 0;
  const canvasHeight = level ? level.gridHeight * cellSize : 0;

  useEffect(() => {
    if (!logicCanvasRef.current) {
      logicCanvasRef.current = new LogicCanvas9827();
    }
    if (level && logicCanvasRef.current) {
      logicCanvasRef.current.resize(canvasWidth, canvasHeight);
      logicCanvasRef.current.renderGrid(level, cellSize);
    }
    return () => {
      logicCanvasRef.current?.destroy();
      logicCanvasRef.current = null;
    };
  }, [level, canvasWidth, canvasHeight, cellSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !level) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderInteractionCanvas(
      ctx,
      level,
      cellSize,
      placedComponents,
      dragState.isDragging && dragState.componentId
        ? {
            componentId: dragState.componentId,
            gridX: dragState.gridX,
            gridY: dragState.gridY,
            canPlace: dragState.canPlace,
          }
        : null,
      hoveredInstance,
      selectedInstanceId
    );
  }, [level, cellSize, placedComponents, dragState, hoveredInstance, selectedInstanceId]);

  const getGridPos = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas || !level) return { x: -1, y: -1 };

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const mouseX = (e.clientX - rect.left) * scaleX;
      const mouseY = (e.clientY - rect.top) * scaleY;

      return {
        x: Math.floor(mouseX / cellSize),
        y: Math.floor(mouseY / cellSize),
      };
    },
    [level, cellSize]
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      if (!draggedComponentId || !level) return;

      const comp = COMPONENTS.find(c => c.id === draggedComponentId);
      if (!comp) return;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const mouseX = (e.clientX - rect.left) * scaleX;
      const mouseY = (e.clientY - rect.top) * scaleY;
      const gridX = Math.floor(mouseX / cellSize);
      const gridY = Math.floor(mouseY / cellSize);

      const canPlace = !checkCollision(
        gridX,
        gridY,
        comp.width,
        comp.height,
        level,
        placedComponents
      );

      setDragState({
        isDragging: true,
        componentId: draggedComponentId,
        gridX,
        gridY,
        canPlace,
      });
    },
    [draggedComponentId, level, cellSize, placedComponents]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      if (!draggedComponentId || !level) {
        setDragState({ isDragging: false, componentId: null, gridX: -1, gridY: -1, canPlace: false });
        setDraggedComponentId(null);
        return;
      }

      const comp = COMPONENTS.find(c => c.id === draggedComponentId);
      if (!comp) {
        setDragState({ isDragging: false, componentId: null, gridX: -1, gridY: -1, canPlace: false });
        setDraggedComponentId(null);
        return;
      }

      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const mouseX = (e.clientX - rect.left) * scaleX;
      const mouseY = (e.clientY - rect.top) * scaleY;
      const gridX = Math.floor(mouseX / cellSize);
      const gridY = Math.floor(mouseY / cellSize);

      placeComponent(draggedComponentId, gridX, gridY);

      setDragState({ isDragging: false, componentId: null, gridX: -1, gridY: -1, canPlace: false });
      setDraggedComponentId(null);
    },
    [draggedComponentId, level, cellSize, placeComponent]
  );

  const handleDragLeave = useCallback(() => {
    setDragState({ isDragging: false, componentId: null, gridX: -1, gridY: -1, canPlace: false });
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!level || dragState.isDragging) return;

      const { x, y } = getGridPos(e);
      const placed = getComponentAt(x, y, placedComponents);
      setHoveredInstance(placed?.instanceId || null);
    },
    [level, dragState.isDragging, getGridPos, placedComponents]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!level) return;

      const { x, y } = getGridPos(e);
      const placed = getComponentAt(x, y, placedComponents);
      onSelectInstance(placed?.instanceId || null);
    },
    [level, getGridPos, placedComponents, onSelectInstance]
  );

  useEffect(() => {
    const handleGlobalDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement;
      const componentId = target.closest('[data-component-id]')?.getAttribute('data-component-id');
      if (componentId) {
        setDraggedComponentId(componentId);
      }
    };

    const handleGlobalDragEnd = () => {
      setDraggedComponentId(null);
      setDragState({ isDragging: false, componentId: null, gridX: -1, gridY: -1, canPlace: false });
    };

    document.addEventListener('dragstart', handleGlobalDragStart);
    document.addEventListener('dragend', handleGlobalDragEnd);

    return () => {
      document.removeEventListener('dragstart', handleGlobalDragStart);
      document.removeEventListener('dragend', handleGlobalDragEnd);
    };
  }, []);

  if (!level) return null;

  return (
    <div className="flex-1 h-full flex items-center justify-center p-6 bg-gradient-to-br from-garden-dark via-garden to-garden-light relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 20% 30%, #fff 0%, transparent 50%),
                           radial-gradient(circle at 80% 70%, #fff 0%, transparent 50%)`,
        }} />
      </div>

      <div className="relative">
        <div className="absolute -inset-4 rounded-2xl bg-wood-dark/30 blur-xl" />
        <div className="relative p-3 rounded-2xl bg-gradient-to-br from-wood to-wood-dark shadow-2xl border-4 border-wood-dark">
          <canvas
            ref={canvasRef}
            id={INTERACTION_CANVAS_ID}
            width={canvasWidth}
            height={canvasHeight}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onDragLeave={handleDragLeave}
            onMouseMove={handleMouseMove}
            onClick={handleClick}
            onMouseLeave={() => setHoveredInstance(null)}
            className="rounded-lg cursor-pointer block"
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              imageRendering: 'auto',
            }}
          />
        </div>

        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black/40 text-white/80 text-xs px-3 py-1 rounded-full backdrop-blur-sm">
          🎯 从左侧拖拽素材放置 · 点击已放置组件选中后删除
        </div>
      </div>
    </div>
  );
};
