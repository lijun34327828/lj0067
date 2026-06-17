import React from 'react';
import { useGameStore } from '@/game/store';
import { COMPONENTS } from '@/game/config';
import { Lock, Coins } from 'lucide-react';

interface MaterialPanelProps {
  onDragStart: (componentId: string) => void;
}

export const MaterialPanel: React.FC<MaterialPanelProps> = ({ onDragStart }) => {
  const { unlockedComponents } = useGameStore();

  return (
    <div className="w-56 h-full flex flex-col bg-gradient-to-b from-wood-pale to-cream border-r-4 border-wood-dark shadow-lg">
      <div className="px-4 py-3 bg-gradient-to-r from-wood-dark to-wood text-white">
        <h2 className="font-serif text-lg font-bold tracking-wider">🌿 景观素材</h2>
        <p className="text-xs text-cream-dark mt-0.5">拖拽到庄园中摆放</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {COMPONENTS.map((comp) => {
          const isUnlocked = unlockedComponents.includes(comp.id);
          
          return (
            <div
              key={comp.id}
              data-component-id={comp.id}
              draggable={isUnlocked}
              onDragStart={(e) => {
                if (isUnlocked) {
                  e.dataTransfer.setData('text/plain', comp.id);
                  onDragStart(comp.id);
                }
              }}
              className={`relative rounded-lg p-2 transition-all duration-200 cursor-pointer border-2 ${
                isUnlocked
                  ? 'bg-cream border-wood hover:shadow-wood hover:-translate-y-0.5 active:translate-y-0 active:shadow-none'
                  : 'bg-gray-200 border-gray-400 opacity-60 cursor-not-allowed'
              }`}
              title={isUnlocked ? comp.description : `通关第 ${comp.unlockLevel} 关解锁`}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-10 h-10 rounded-md flex items-center justify-center text-2xl shadow-inner"
                  style={{ backgroundColor: isUnlocked ? comp.color : '#9e9e9e' }}
                >
                  {isUnlocked ? comp.emoji : <Lock className="w-5 h-5 text-gray-600" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`font-semibold text-sm ${isUnlocked ? 'text-wood-dark' : 'text-gray-500'}`}>
                    {comp.name}
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    <Coins className={`w-3 h-3 ${isUnlocked ? 'text-yellow-600' : 'text-gray-400'}`} />
                    <span className={isUnlocked ? 'text-yellow-700 font-medium' : 'text-gray-400'}>
                      {comp.price}
                    </span>
                    <span className={`ml-1 ${isUnlocked ? 'text-gray-500' : 'text-gray-400'}`}>
                      {comp.width}×{comp.height}
                    </span>
                    {comp.isGreen && isUnlocked && (
                      <span className="ml-1 px-1 bg-garden-pale text-garden-dark rounded text-[10px]">
                        绿植
                      </span>
                    )}
                    {comp.isPath && isUnlocked && (
                      <span className="ml-1 px-1 bg-blue-100 text-blue-700 rounded text-[10px]">
                        通路
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {!isUnlocked && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-lg">
                  <span className="text-xs font-bold text-white bg-wood-dark/80 px-2 py-1 rounded">
                    第{comp.unlockLevel}关解锁
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
