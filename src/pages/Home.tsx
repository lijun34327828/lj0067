import React, { useState, useCallback, useEffect } from 'react';
import { MaterialPanel } from '@/components/MaterialPanel';
import { StatsPanel } from '@/components/StatsPanel';
import { ControlBar } from '@/components/ControlBar';
import { GameCanvas } from '@/components/GameCanvas';
import { LevelSelect } from '@/components/LevelSelect';
import { VictoryModal } from '@/components/VictoryModal';
import { useGameStore } from '@/game/store';
import { LEVELS } from '@/game/config';

export default function Home() {
  const [selectedInstanceIds, setSelectedInstanceIds] = useState<string[]>([]);
  const { currentLevel, removeComponents, rotateComponents, undo, redo } = useGameStore();
  const level = LEVELS.find(l => l.id === currentLevel);

  const handleDragStart = () => {
    // placeholder for potential future logic
  };

  const handleDeleteSelected = useCallback(() => {
    if (selectedInstanceIds.length > 0) {
      removeComponents(selectedInstanceIds);
      setSelectedInstanceIds([]);
    }
  }, [selectedInstanceIds, removeComponents]);

  const handleRotateSelected = useCallback(() => {
    if (selectedInstanceIds.length > 0) {
      rotateComponents(selectedInstanceIds);
    }
  }, [selectedInstanceIds, rotateComponents]);

  const handleSelectAll = useCallback(() => {
    const { placedComponents } = useGameStore.getState();
    setSelectedInstanceIds(placedComponents.map(p => p.instanceId));
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedInstanceIds([]);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        handleDeleteSelected();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRotateSelected();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        redo();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        e.preventDefault();
        handleSelectAll();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClearSelection();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleDeleteSelected, handleRotateSelected, undo, redo, handleSelectAll, handleClearSelection]);

  return (
    <div className="h-screen w-screen flex flex-col bg-cream overflow-hidden font-sans">
      <header className="h-14 bg-gradient-to-r from-garden-dark via-garden to-garden-dark flex items-center justify-center border-b-4 border-garden-dark shadow-md relative z-10">
        <h1 className="font-serif text-2xl font-black tracking-widest text-cream drop-shadow-lg">
          🏡 庄园景观设计师
        </h1>
        {level && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 px-3 py-1 bg-black/20 text-cream rounded-full text-sm font-medium backdrop-blur-sm">
            {level.name}
          </div>
        )}
      </header>

      <div className="flex-1 flex overflow-hidden">
        <MaterialPanel onDragStart={handleDragStart} />
        <GameCanvas
          selectedInstanceIds={selectedInstanceIds}
          onSelectInstances={setSelectedInstanceIds}
        />
        <StatsPanel />
      </div>

      <ControlBar
        selectedInstanceIds={selectedInstanceIds}
        onDeleteSelected={handleDeleteSelected}
        onRotateSelected={handleRotateSelected}
        onClearSelection={handleClearSelection}
      />

      <LevelSelect />
      <VictoryModal />
    </div>
  );
}
