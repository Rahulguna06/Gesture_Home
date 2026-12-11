import React from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { Fan, Power, Plus, Minus, Zap } from 'lucide-react';

export const FanCard: React.FC = () => {
  const { appliances, toggleAppliance, updateFanSpeed } = useSmartHome();
  const fan = appliances.fan;

  const speedClassMap: Record<number, string> = {
    1: 'animate-fan-rotate-1',
    2: 'animate-fan-rotate-2',
    3: 'animate-fan-rotate-3',
    4: 'animate-fan-rotate-4',
    5: 'animate-fan-rotate-5',
  };

  return (
    <div className={`hud-card hud-card-hover p-4 flex flex-col justify-between ${
      fan.isOn ? 'hud-card-active border-cyan-500/40' : 'opacity-90'
    }`}>

      {/* Top Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2.5">
          <div className={`p-2 rounded border transition-all ${
            fan.isOn ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40 glow-cyan' : 'bg-[#070a11] text-slate-500 border-white/[0.08]'
          }`}>
            <Fan className={`w-5 h-5 ${fan.isOn ? speedClassMap[fan.speed] || 'animate-spin' : ''}`} />
          </div>
          <div>
            <h3 className="text-sm font-heading font-bold text-slate-100">Ceiling Fan</h3>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.2 rounded ${
              fan.isOn ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-[#070a11] text-slate-500 border border-white/[0.08]'
            }`}>
              {fan.isOn ? 'STATUS: ON' : 'STATUS: OFF'}
            </span>
          </div>
        </div>

        {/* Power Toggle Button */}
        <button
          onClick={() => toggleAppliance('fan')}
          className={`p-2 rounded border transition-all ${
            fan.isOn
              ? 'bg-cyan-500 text-[#070a11] border-cyan-400 shadow-lg shadow-cyan-500/20 font-bold'
              : 'bg-[#070a11] text-slate-400 border-white/[0.08] hover:text-slate-200'
          }`}
          title="Toggle Fan Power"
        >
          <Power className="w-4 h-4" />
        </button>
      </div>

      {/* Speed & RPM Telemetry Box */}
      <div className="my-2.5 p-3 rounded bg-[#070a11] border border-white/[0.06] flex items-center justify-between font-mono">
        <div className="flex items-center space-x-2">
          <Fan className={`w-8 h-8 text-cyan-400 ${fan.isOn ? speedClassMap[fan.speed] : 'opacity-30'}`} />
          <div>
            <div className="text-[10px] text-slate-400">ROTATION SPEED</div>
            <div className="text-sm font-bold text-cyan-300">
              {fan.isOn ? `${fan.rpm} RPM` : '0 RPM'}
            </div>
          </div>
        </div>

        <div className="text-right space-y-0.5">
          <div className="text-[10px] text-slate-400 flex items-center justify-end space-x-1">
            <Zap className="w-3 h-3 text-amber-400" />
            <span>Power:</span>
          </div>
          <div className="text-xs font-bold text-slate-200">
            {fan.isOn ? `${fan.powerConsumptionWatts} W` : '0 W'}
          </div>
        </div>
      </div>

      {/* Speed Selector Toolbar */}
      <div className="mt-2 pt-2.5 border-t border-white/[0.06] flex items-center justify-between space-x-2">
        <button
          onClick={() => updateFanSpeed(-1)}
          disabled={!fan.isOn || fan.speed <= 1}
          className="p-1.5 rounded bg-[#0c1322] hover:bg-slate-800 text-slate-300 disabled:opacity-30 border border-white/[0.08] transition"
          title="Decrease Speed"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        {/* Level Pills */}
        <div className="flex items-center space-x-1">
          {[1, 2, 3, 4, 5].map(lvl => (
            <button
              key={lvl}
              onClick={() => updateFanSpeed(lvl - fan.speed)}
              disabled={!fan.isOn}
              className={`w-5 h-5 rounded font-mono text-[10px] font-bold transition-all ${
                fan.isOn && fan.speed >= lvl
                  ? 'bg-cyan-500 text-[#070a11] shadow-md shadow-cyan-500/20'
                  : 'bg-[#070a11] text-slate-500 border border-white/[0.06]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <button
          onClick={() => updateFanSpeed(1)}
          disabled={!fan.isOn || fan.speed >= 5}
          className="p-1.5 rounded bg-[#0c1322] hover:bg-slate-800 text-slate-300 disabled:opacity-30 border border-white/[0.08] transition"
          title="Increase Speed"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
};
