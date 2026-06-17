import React, { useState } from 'react';
import { MaterialPanel } from '@/components/MaterialPanel';
import { StatsPanel } from '@/components/StatsPanel';
import { ControlBar } from '@/components/ControlBar';
import { GameCanvas } from '@/components/GameCanvas';
import { LevelSelect } from '@/components/LevelSelect';
import { VictoryModal } from '@/components/VictoryModal';
import { useGameStore } from '@/game/store';
import { LEVELS } from '@/game/config';

export default function Home() {
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const { currentLevel, removeComponent } = useGameStore();
  const level = LEVELS.find(l => l.id === currentLevel);

  const handleDragStart = () => {
    // placeholder for potential future logic
  };

  const handleDeleteSelected = () => {
    if (selectedInstanceId) {
      removeComponent(selectedInstanceId);
      setSelectedInstanceId(null);
    }
  };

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
          selectedInstanceId={selectedInstanceId}
          onSelectInstance={setSelectedInstanceId}
        />
        <StatsPanel />
      </div>

      <ControlBar
        selectedInstanceId={selectedInstanceId}
        onDeleteSelected={handleDeleteSelected}
      />

      <LevelSelect />
      <VictoryModal />
    </div>
  );
}
