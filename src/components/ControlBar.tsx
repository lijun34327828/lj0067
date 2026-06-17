import React, { useState } from 'react';
import { useGameStore } from '@/game/store';
import { Undo2, Redo2, RotateCw, RotateCcw, Flag, Map, Trash2, X } from 'lucide-react';

interface ControlBarProps {
  selectedInstanceIds: string[];
  onDeleteSelected: () => void;
  onRotateSelected: () => void;
  onClearSelection: () => void;
}

export const ControlBar: React.FC<ControlBarProps> = ({
  selectedInstanceIds,
  onDeleteSelected,
  onRotateSelected,
  onClearSelection,
}) => {
  const { history, future, undo, redo, resetLevel, setShowLevelSelect } = useGameStore();
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [msgType, setMsgType] = useState<'success' | 'error'>('success');

  const canUndo = history.length > 0;
  const canRedo = future.length > 0;
  const hasSelection = selectedInstanceIds.length > 0;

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
    <div className="h-16 bg-gradient-to-r from-wood-dark via-wood to-wood-dark border-t-4 border-wood-dark flex items-center justify-center gap-3 px-6 relative">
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

      <div className="w-px h-8 bg-wood-light mx-1" />

      <button
        onClick={undo}
        disabled={!canUndo}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg font-semibold shadow-wood transition-all text-sm ${
          canUndo
            ? 'bg-cream text-wood-dark hover:shadow-wood-hover hover:-translate-y-0.5 active:translate-y-0 active:shadow-none'
            : 'bg-gray-400 text-gray-600 cursor-not-allowed opacity-60'
        }`}
        title="撤销 (Ctrl+Z)"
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
        onClick={redo}
        disabled={!canRedo}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg font-semibold shadow-wood transition-all text-sm ${
          canRedo
            ? 'bg-cream text-wood-dark hover:shadow-wood-hover hover:-translate-y-0.5 active:translate-y-0 active:shadow-none'
            : 'bg-gray-400 text-gray-600 cursor-not-allowed opacity-60'
        }`}
        title="重做 (Ctrl+Y)"
      >
        <Redo2 className="w-4 h-4" />
        重做
        {canRedo && (
          <span className="text-xs bg-garden text-white px-1.5 py-0.5 rounded-full">
            {future.length}
          </span>
        )}
      </button>

      <div className="w-px h-8 bg-wood-light mx-1" />

      <button
        onClick={onRotateSelected}
        disabled={!hasSelection}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg font-semibold shadow-wood transition-all text-sm ${
          hasSelection
            ? 'bg-blue-400 text-white hover:bg-blue-500 hover:shadow-wood-hover hover:-translate-y-0.5 active:translate-y-0 active:shadow-none'
            : 'bg-gray-400 text-gray-600 cursor-not-allowed opacity-60'
        }`}
        title="旋转选中组件 (R)"
      >
        <RotateCw className="w-4 h-4" />
        旋转
        {hasSelection && (
          <span className="text-xs bg-blue-600 text-white px-1.5 py-0.5 rounded-full">
            {selectedInstanceIds.length}
          </span>
        )}
      </button>

      <button
        onClick={onDeleteSelected}
        disabled={!hasSelection}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg font-semibold shadow-wood transition-all text-sm ${
          hasSelection
            ? 'bg-red-400 text-white hover:bg-red-500 hover:shadow-wood-hover hover:-translate-y-0.5 active:translate-y-0 active:shadow-none'
            : 'bg-gray-400 text-gray-600 cursor-not-allowed opacity-60'
        }`}
        title="删除选中组件 (Delete)"
      >
        <Trash2 className="w-4 h-4" />
        删除
        {hasSelection && (
          <span className="text-xs bg-red-600 text-white px-1.5 py-0.5 rounded-full">
            {selectedInstanceIds.length}
          </span>
        )}
      </button>

      {hasSelection && (
        <button
          onClick={onClearSelection}
          className="flex items-center gap-1 px-2 py-2 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300 transition-all text-sm"
          title="取消选择 (Esc)"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      <div className="w-px h-8 bg-wood-light mx-1" />

      <button
        onClick={resetLevel}
        className="flex items-center gap-2 px-3 py-2 bg-orange-400 text-white rounded-lg font-semibold shadow-wood hover:bg-orange-500 hover:shadow-wood-hover hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all text-sm"
        title="重置关卡"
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
