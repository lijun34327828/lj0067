import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { useGameStore } from '@/game/store';
import { LEVELS, COMPONENTS } from '@/game/config';
import { renderInteractionCanvas, LogicCanvas9827, SelectionBox } from '@/game/canvas/canvases';
import { checkCollision, getComponentAt, getComponentsInRect, getComponentEffectiveSize } from '@/game/utils/collision';
import type { DragState } from '@/game/types';

interface GameCanvasProps {
  selectedInstanceIds: string[];
  onSelectInstances: (ids: string[]) => void;
}

const INTERACTION_CANVAS_ID = 'interaction-canvas-3827';

type InteractionMode = 'none' | 'placing' | 'selecting' | 'moving';

interface MoveState {
  isMoving: boolean;
  startMouseX: number;
  startMouseY: number;
  startGridX: number;
  startGridY: number;
  offsetX: number;
  offsetY: number;
  instanceIds: string[];
  previewPositions: Array<{ instanceId: string; gridX: number; gridY: number; canPlace: boolean }>;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ selectedInstanceIds, onSelectInstances }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logicCanvasRef = useRef<LogicCanvas9827 | null>(null);
  const { currentLevel, placedComponents, placeComponent, moveComponents } = useGameStore();
  const level = LEVELS.find(l => l.id === currentLevel);

  const [interactionMode, setInteractionMode] = useState<InteractionMode>('none');
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    componentId: null,
    gridX: -1,
    gridY: -1,
    canPlace: false,
  });
  const [draggedComponentId, setDraggedComponentId] = useState<string | null>(null);
  const [hoveredInstance, setHoveredInstance] = useState<string | null>(null);
  const [selectionBox, setSelectionBox] = useState<SelectionBox | null>(null);
  const [selectionStart, setSelectionStart] = useState<{ x: number; y: number } | null>(null);
  const [moveState, setMoveState] = useState<MoveState>({
    isMoving: false,
    startMouseX: 0,
    startMouseY: 0,
    startGridX: 0,
    startGridY: 0,
    offsetX: 0,
    offsetY: 0,
    instanceIds: [],
    previewPositions: [],
  });

  const cellSize = level?.cellSize || 48;
  const canvasWidth = level ? level.gridWidth * cellSize : 0;
  const canvasHeight = level ? level.gridHeight * cellSize : 0;

  const selectedSet = useMemo(() => new Set(selectedInstanceIds), [selectedInstanceIds]);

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
      selectedInstanceIds,
      selectionBox,
      moveState.isMoving ? moveState.previewPositions : null
    );
  }, [level, cellSize, placedComponents, dragState, hoveredInstance, selectedInstanceIds, selectionBox, moveState]);

  const getMousePos = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement> | MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas || !level) return { pixelX: 0, pixelY: 0, gridX: -1, gridY: -1 };

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const mouseX = (e.clientX - rect.left) * scaleX;
      const mouseY = (e.clientY - rect.top) * scaleY;

      return {
        pixelX: mouseX,
        pixelY: mouseY,
        gridX: Math.floor(mouseX / cellSize),
        gridY: Math.floor(mouseY / cellSize),
      };
    },
    [level, cellSize]
  );

  const checkMoveCollision = useCallback(
    (instanceIds: string[], deltaX: number, deltaY: number): boolean => {
      if (!level) return false;
      const movingSet = new Set(instanceIds);
      const movingComponents = placedComponents.filter(p => movingSet.has(p.instanceId));
      const otherComponents = placedComponents.filter(p => !movingSet.has(p.instanceId));

      for (const placed of movingComponents) {
        const size = getComponentEffectiveSize(placed);
        const newX = placed.gridX + deltaX;
        const newY = placed.gridY + deltaY;
        if (checkCollision(newX, newY, size.width, size.height, level, otherComponents)) {
          return true;
        }
      }

      for (let i = 0; i < movingComponents.length; i++) {
        for (let j = i + 1; j < movingComponents.length; j++) {
          const a = movingComponents[i];
          const b = movingComponents[j];
          const sizeA = getComponentEffectiveSize(a);
          const sizeB = getComponentEffectiveSize(b);
          const ax = a.gridX + deltaX;
          const ay = a.gridY + deltaY;
          const bx = b.gridX + deltaX;
          const by = b.gridY + deltaY;
          if (
            ax < bx + sizeB.width &&
            ax + sizeA.width > bx &&
            ay < by + sizeB.height &&
            ay + sizeA.height > by
          ) {
            return true;
          }
        }
      }

      return false;
    },
    [level, placedComponents]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!level) return;
      if (interactionMode === 'placing') return;

      const { pixelX, pixelY, gridX, gridY } = getMousePos(e);
      const clickedComponent = getComponentAt(gridX, gridY, placedComponents);

      if (e.button === 2) {
        e.preventDefault();
        if (clickedComponent) {
          if (!selectedSet.has(clickedComponent.instanceId)) {
            onSelectInstances([clickedComponent.instanceId]);
          }
        }
        return;
      }

      if (clickedComponent) {
        if (e.shiftKey || e.ctrlKey || e.metaKey) {
          if (selectedSet.has(clickedComponent.instanceId)) {
            onSelectInstances(selectedInstanceIds.filter(id => id !== clickedComponent.instanceId));
          } else {
            onSelectInstances([...selectedInstanceIds, clickedComponent.instanceId]);
          }
        } else if (!selectedSet.has(clickedComponent.instanceId)) {
          onSelectInstances([clickedComponent.instanceId]);
        }

        const idsToMove = selectedSet.has(clickedComponent.instanceId)
          ? selectedInstanceIds
          : [clickedComponent.instanceId];

        const comp = COMPONENTS.find(c => c.id === clickedComponent.componentId);
        if (comp) {
          const offsetX = pixelX - clickedComponent.gridX * cellSize;
          const offsetY = pixelY - clickedComponent.gridY * cellSize;

          setMoveState({
            isMoving: true,
            startMouseX: pixelX,
            startMouseY: pixelY,
            startGridX: clickedComponent.gridX,
            startGridY: clickedComponent.gridY,
            offsetX,
            offsetY,
            instanceIds: idsToMove,
            previewPositions: idsToMove.map(id => {
              const p = placedComponents.find(pp => pp.instanceId === id);
              return p
                ? { instanceId: id, gridX: p.gridX, gridY: p.gridY, canPlace: true }
                : { instanceId: id, gridX: 0, gridY: 0, canPlace: false };
            }),
          });
          setInteractionMode('moving');
        }
      } else {
        if (!e.shiftKey && !e.ctrlKey && !e.metaKey) {
          onSelectInstances([]);
        }

        setSelectionStart({ x: pixelX, y: pixelY });
        setSelectionBox({
          startPixelX: pixelX,
          startPixelY: pixelY,
          endPixelX: pixelX,
          endPixelY: pixelY,
        });
        setInteractionMode('selecting');
      }
    },
    [level, interactionMode, getMousePos, placedComponents, selectedSet, selectedInstanceIds, onSelectInstances, cellSize]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!level) return;

      const { pixelX, pixelY, gridX, gridY } = getMousePos(e);

      if (interactionMode === 'moving' && moveState.isMoving) {
        const deltaX = Math.round((pixelX - moveState.startMouseX) / cellSize);
        const deltaY = Math.round((pixelY - moveState.startMouseY) / cellSize);

        const hasCollision = checkMoveCollision(moveState.instanceIds, deltaX, deltaY);

        const newPreviewPositions = moveState.instanceIds.map(id => {
          const p = placedComponents.find(pp => pp.instanceId === id);
          if (!p) return { instanceId: id, gridX: 0, gridY: 0, canPlace: false };
          return {
            instanceId: id,
            gridX: p.gridX + deltaX,
            gridY: p.gridY + deltaY,
            canPlace: !hasCollision,
          };
        });

        setMoveState(prev => ({ ...prev, previewPositions: newPreviewPositions }));
        return;
      }

      if (interactionMode === 'selecting' && selectionStart) {
        setSelectionBox({
          startPixelX: selectionStart.x,
          startPixelY: selectionStart.y,
          endPixelX: pixelX,
          endPixelY: pixelY,
        });

        const startGridX = Math.floor(selectionStart.x / cellSize);
        const startGridY = Math.floor(selectionStart.y / cellSize);
        const endGridX = Math.floor(pixelX / cellSize);
        const endGridY = Math.floor(pixelY / cellSize);
        const inRectIds = getComponentsInRect(startGridX, startGridY, endGridX, endGridY, placedComponents);

        if (e.shiftKey || e.ctrlKey || e.metaKey) {
          const existingSet = new Set(selectedInstanceIds);
          const merged = new Set([...selectedInstanceIds]);
          for (const id of inRectIds) {
            if (existingSet.has(id)) {
              merged.delete(id);
            } else {
              merged.add(id);
            }
          }
          onSelectInstances(Array.from(merged));
        } else {
          onSelectInstances(inRectIds);
        }
        return;
      }

      if (interactionMode === 'none' || interactionMode === 'placing') {
        const placed = getComponentAt(gridX, gridY, placedComponents);
        setHoveredInstance(placed?.instanceId || null);
      }
    },
    [level, interactionMode, moveState, selectionStart, getMousePos, cellSize, checkMoveCollision, placedComponents, selectedInstanceIds, onSelectInstances]
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      void e;
      if (!level) return;

      if (interactionMode === 'moving' && moveState.isMoving) {
        const canPlaceAll = moveState.previewPositions.every(p => p.canPlace);
        if (canPlaceAll) {
          const moves = moveState.previewPositions.map(p => ({
            instanceId: p.instanceId,
            newGridX: p.gridX,
            newGridY: p.gridY,
          }));
          moveComponents(moves);
        }

        setMoveState({
          isMoving: false,
          startMouseX: 0,
          startMouseY: 0,
          startGridX: 0,
          startGridY: 0,
          offsetX: 0,
          offsetY: 0,
          instanceIds: [],
          previewPositions: [],
        });
        setInteractionMode('none');
        return;
      }

      if (interactionMode === 'selecting') {
        setSelectionBox(null);
        setSelectionStart(null);
        setInteractionMode('none');
        return;
      }
    },
    [level, interactionMode, moveState, moveComponents]
  );

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!level) return;
      const { gridX, gridY } = getMousePos(e);
      const clickedComponent = getComponentAt(gridX, gridY, placedComponents);
      if (clickedComponent) {
        const { rotateComponent } = useGameStore.getState();
        rotateComponent(clickedComponent.instanceId);
      }
    },
    [level, getMousePos, placedComponents]
  );

  const handleContextMenu = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
  }, []);

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      if (!draggedComponentId || !level) return;

      const comp = COMPONENTS.find(c => c.id === draggedComponentId);
      if (!comp) return;

      const { gridX, gridY } = getMousePos(e as unknown as React.MouseEvent<HTMLCanvasElement>);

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
      setInteractionMode('placing');
    },
    [draggedComponentId, level, getMousePos, placedComponents]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      if (!draggedComponentId || !level) {
        setDragState({ isDragging: false, componentId: null, gridX: -1, gridY: -1, canPlace: false });
        setDraggedComponentId(null);
        setInteractionMode('none');
        return;
      }

      const comp = COMPONENTS.find(c => c.id === draggedComponentId);
      if (!comp) {
        setDragState({ isDragging: false, componentId: null, gridX: -1, gridY: -1, canPlace: false });
        setDraggedComponentId(null);
        setInteractionMode('none');
        return;
      }

      const { gridX, gridY } = getMousePos(e as unknown as React.MouseEvent<HTMLCanvasElement>);

      placeComponent(draggedComponentId, gridX, gridY);

      setDragState({ isDragging: false, componentId: null, gridX: -1, gridY: -1, canPlace: false });
      setDraggedComponentId(null);
      setInteractionMode('none');
    },
    [draggedComponentId, level, getMousePos, placeComponent]
  );

  const handleDragLeave = useCallback(() => {
    setDragState({ isDragging: false, componentId: null, gridX: -1, gridY: -1, canPlace: false });
    if (interactionMode === 'placing') {
      setInteractionMode('none');
    }
  }, [interactionMode]);

  const handleMouseLeave = useCallback(() => {
    setHoveredInstance(null);
  }, []);

  useEffect(() => {
    const handleGlobalDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement;
      const componentId = target.closest('[data-component-id]')?.getAttribute('data-component-id');
      if (componentId) {
        setDraggedComponentId(componentId);
        setInteractionMode('placing');
      }
    };

    const handleGlobalDragEnd = () => {
      setDraggedComponentId(null);
      setDragState({ isDragging: false, componentId: null, gridX: -1, gridY: -1, canPlace: false });
      setInteractionMode('none');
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
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
            onDoubleClick={handleDoubleClick}
            onContextMenu={handleContextMenu}
            className="rounded-lg cursor-pointer block select-none"
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              imageRendering: 'auto',
              cursor: moveState.isMoving ? 'grabbing' : interactionMode === 'selecting' ? 'crosshair' : 'default',
            }}
          />
        </div>

        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black/40 text-white/80 text-xs px-3 py-1 rounded-full backdrop-blur-sm whitespace-nowrap">
          🎯 拖拽素材放置 · 点击选中 · 拖动移动 · 双击旋转 · 框选多选 · Delete 删除
        </div>
      </div>
    </div>
  );
};
