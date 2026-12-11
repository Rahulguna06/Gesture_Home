import React from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import type { GestureType } from '../../types/gesture';
import { Sparkles, Play, Square, Hand, ThumbsUp, ThumbsDown, Scissors, Pointer, Layers } from 'lucide-react';

export const DemoControlBar: React.FC = () => {
  const {
    isDemoMode,
    startDemo,
    stopDemo,
    triggerSimulatedGesture,
  } = useSmartHome();

  const demoButtons: { gesture: GestureType; label: string; icon: React.ReactNode }[] = [
    { gesture: 'OPEN_PALM', label: 'Open Palm', icon: <Hand className="w-4 h-4" /> },
    { gesture: 'CLOSED_FIST', label: 'Closed Fist', icon: <Square className="w-3.5 h-3.5" /> },
    { gesture: 'THUMBS_UP', label: 'Thumbs Up', icon: <ThumbsUp className="w-4 h-4" /> },
    { gesture: 'THUMBS_DOWN', label: 'Thumbs Down', icon: <ThumbsDown className="w-4 h-4" /> },
    { gesture: 'VICTORY', label: 'Victory / V', icon: <Scissors className="w-4 h-4" /> },
    { gesture: 'PINCH', label: 'Pinch', icon: <Hand className="w-4 h-4 scale-75" /> },
    { gesture: 'POINTING', label: 'Pointing', icon: <Pointer className="w-4 h-4" /> },
    { gesture: 'THREE_FINGERS', label: '3 Fingers', icon: <Layers className="w-4 h-4" /> },
    { gesture: 'FOUR_FINGERS', label: '4 Fingers', icon: <Hand className="w-4 h-4 opacity-80" /> },
  ];

  return (
    <div className="hud-card border-cyan-500/20 p-4 shadow-2xl flex flex-col space-y-3">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-heading font-bold text-slate-100 flex items-center space-x-2">
              <span>GESTURE SIMULATOR</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                SOFTWARE SIMULATION
              </span>
            </h3>
            <p className="text-[11px] text-slate-400 font-mono">Click any gesture to trigger the full recognition pipeline</p>
          </div>
        </div>

        {/* Auto Tour Toggle */}
        <button
          onClick={isDemoMode ? stopDemo : startDemo}
          className={`px-3 py-1.5 rounded text-xs font-mono font-bold flex items-center space-x-1.5 transition ${
            isDemoMode
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30'
              : 'bg-cyan-500 text-[#070a11] hover:bg-cyan-400 shadow-lg shadow-cyan-500/20'
          }`}
        >
          {isDemoMode ? <Square className="w-3.5 h-3.5 fill-rose-300" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          <span>{isDemoMode ? 'STOP DEMO' : 'START AUTO DEMO'}</span>
        </button>
      </div>

      {/* Interactive Gesture Trigger Buttons */}
      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
        {demoButtons.map(btn => (
          <button
            key={btn.gesture}
            onClick={() => triggerSimulatedGesture(btn.gesture, 0.92 + Math.random() * 0.06)}
            className="flex flex-col items-center justify-center p-2 rounded bg-[#070a11] border border-white/[0.08] text-slate-400 hover:text-cyan-300 hover:border-cyan-500/40 hover:bg-cyan-500/5 transition-all duration-200 active:scale-95"
          >
            {btn.icon}
            <span className="text-[10px] font-mono font-medium mt-1 truncate max-w-full">{btn.label}</span>
          </button>
        ))}
      </div>

    </div>
  );
};
