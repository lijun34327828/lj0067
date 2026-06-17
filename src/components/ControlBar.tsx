import React, { useState } from 'react';
import { useGameStore } from '@/game/store';
import { Undo2, RotateCcw, Flag, Map, Trash2 } from 'lucide-react';

interface ControlBarProps {
  selectedInstanceId: string | null;
  onDeleteSelected: () => void;
}

export const ControlBar: React.FC<ControlBarProps> = ({ selectedInstanceId, onDeleteSelected }) => {
  const { history, undo, resetLevel, validateLevel, setShowLevelSelect } = useGameStore();
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [msgType, setMsgType] = useState<'success' | 'error'>('success');

  const canUndo = history.length > 0;

  const handleValidate = () => {
    const result = useGameStore.getState().validateLevel();
    if (result.passed) {
      setMsgType('success');
      setValidationMsg('🎉 恭喜！所有条件已满足，可以通关！');
      useGameStore.getState().completeLevel();
    } else {
      setMsgType('error');
      setValidationMsg(result.issues[0] || '关卡条件未达成');
    }
    setTimeout(() => setValidationMsg(null), 4000);
  };

  return (
    <div className="h-16 bg-gradient-to-r from-wood-dark via-wood to-wood-dark border-t-4 border-wood-dark flex items-center justify-center gap-4 px-6 relative">
      {validationMsg && (
        <div
          className={`absolute -top-12 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg shadow-lg font-medium text-sm whitespace-nowrap animate-bounce-in ${
            msgType === 'success'
              ? 'bg-garden text-white'
              : 'bg-red-500 text-white'
          }`}
        >
          {validationMsg}
        </div>
      )}

      <button
        onClick={() => setShowLevelSelect(true)}
        className="flex items-center gap-2 px-4 py-2 bg-cream text-wood-dark rounded-lg font-semibold shadow-wood hover:shadow-wood-hover hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all text-sm"
      >
        <Map className="w-4 h-4" />
        关卡选择
      </button>

      <button
        onClick={undo}
        disabled={!canUndo}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold shadow-wood transition-all text-sm ${
          canUndo
            ? 'bg-cream text-wood-dark hover:shadow-wood-hover hover:-translate-y-0.5 active:translate-y-0 active:shadow-none'
            : 'bg-gray-400 text-gray-600 cursor-not-allowed opacity-60'
        }`}
      >
        <Undo2 className="w-4 h-4" />
        撤销
        {canUndo && (
          <span className="text-xs bg-wood text-white px-1.5 py-0.5 rounded-full">
            {history.length}
          </span>
        )}
      </button>

      <button
        onClick={onDeleteSelected}
        disabled={!selectedInstanceId}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold shadow-wood transition-all text-sm ${
          selectedInstanceId
            ? 'bg-red-400 text-white hover:bg-red-500 hover:shadow-wood-hover hover:-translate-y-0.5 active:translate-y-0 active:shadow-none'
            : 'bg-gray-400 text-gray-600 cursor-not-allowed opacity-60'
        }`}
      >
        <Trash2 className="w-4 h-4" />
        删除
      </button>

      <button
        onClick={resetLevel}
        className="flex items-center gap-2 px-4 py-2 bg-orange-400 text-white rounded-lg font-semibold shadow-wood hover:bg-orange-500 hover:shadow-wood-hover hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all text-sm"
      >
        <RotateCcw className="w-4 h-4" />
        重置
      </button>

      <div className="w-px h-8 bg-wood-light mx-2" />

      <button
        onClick={handleValidate}
        className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-garden to-garden-dark text-white rounded-lg font-bold shadow-wood hover:shadow-wood-hover hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all text-base animate-pulse-glow"
      >
        <Flag className="w-5 h-5" />
        提交通关
      </button>
    </div>
  );
};
