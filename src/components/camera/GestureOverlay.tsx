import React from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { GESTURE_METADATA } from '../../services/gestureClassifier';
import { Activity, Zap, Hand, CheckCircle2, ArrowDown } from 'lucide-react';

export const GestureOverlay: React.FC = () => {
  const {
    currentGesture,
    currentConfidence,
    handDetected,
    stabilityProgress,
    lastExecutedAction,
    mappings,
  } = useSmartHome();

  const gestureInfo = GESTURE_METADATA[currentGesture] || GESTURE_METADATA.UNKNOWN;
  const matchedMapping = mappings.find(m => m.gesture === currentGesture && m.enabled);

  const confidencePercent = Math.round(currentConfidence * 100);

  return (
    <div className="hud-card hud-card-active p-5 shadow-2xl flex flex-col justify-between space-y-4">

      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Activity className="w-4 h-4" />
          </div>
          <h3 className="text-xs font-heading font-bold text-slate-100 tracking-wider">LIVE TELEMETRY</h3>
        </div>
        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
          handDetected ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 font-bold' : 'bg-[#070a11] text-slate-400 border-white/[0.08]'
        }`}>
          {handDetected ? 'DETECTING' : 'IDLE'}
        </span>
      </div>

      {/* CURRENT GESTURE DISPLAY CARD */}
      <div className="p-4 rounded-lg bg-[#070a11] border border-cyan-500/20 text-center relative overflow-hidden">

        {/* Ambient Glow */}
        <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-2xl pointer-events-none ${
          handDetected ? 'bg-cyan-500/15' : 'bg-slate-800/10'
        }`} />

        <div className="text-[10px] font-mono uppercase text-slate-400 tracking-widest mb-2 flex items-center justify-center space-x-1.5">
          <Hand className="w-3.5 h-3.5 text-cyan-400" />
          <span>CURRENT GESTURE</span>
        </div>

        {/* Large Gesture Icon / Symbol */}
        <div className="my-2 flex justify-center">
          <div className="w-16 h-16 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-inner group">
            <Hand className="w-8 h-8 animate-pulse text-cyan-400" />
          </div>
        </div>

        {/* Prominent Gesture Name */}
        <div className="text-lg font-heading font-bold text-white tracking-tight my-1">
          {gestureInfo.name.toUpperCase()}
        </div>

        {/* Confidence Percentage Badge */}
        <div className="inline-block px-2.5 py-0.5 rounded font-mono font-bold text-xs bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 my-1">
          {confidencePercent}% CONFIDENCE
        </div>

        {/* Directional Down Arrow */}
        <div className="my-2 flex justify-center">
          <ArrowDown className="w-4 h-4 text-cyan-400/80 animate-bounce" />
        </div>

        {/* COMMAND MAPPING DISPLAY */}
        <div className="p-2.5 rounded bg-[#0c1322] border border-cyan-500/30 text-xs font-mono">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">COMMAND</span>
          <strong className="text-cyan-300 font-bold text-xs mt-0.5 block">
            {matchedMapping ? `${matchedMapping.targetAppliance} → ${matchedMapping.actionLabel}` : 'NO COMMAND ASSIGNED'}
          </strong>
        </div>

      </div>

      {/* Target Action Details */}
      <div className="p-3 rounded-lg bg-[#0c1322] border border-white/[0.07] space-y-2 text-xs font-mono">
        <div className="flex items-center justify-between">
          <span className="text-slate-400 flex items-center space-x-1">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Target Appliance:</span>
          </span>
          <span className="font-bold text-slate-100">
            {matchedMapping ? matchedMapping.targetAppliance : 'NONE'}
          </span>
        </div>

        {/* Stability Progress */}
        {stabilityProgress > 0 && (
          <div className="pt-2 border-t border-white/[0.06]">
            <div className="flex items-center justify-between text-[10px] font-mono text-amber-300 mb-1">
              <span>HOLD STABILITY:</span>
              <span>{stabilityProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#070a11] rounded-full overflow-hidden border border-white/[0.08]">
              <div
                className="h-full bg-amber-400 transition-all duration-150"
                style={{ width: `${stabilityProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Last Executed Action Notification Badge */}
      {lastExecutedAction && (
        <div className="flex items-center space-x-2 p-2.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <div className="overflow-hidden">
            <span className="text-[10px] text-emerald-400/80 uppercase block">LAST ACTION TRIGGERED</span>
            <strong className="text-slate-100 font-semibold truncate block">{lastExecutedAction}</strong>
          </div>
        </div>
      )}

    </div>
  );
};
