import React from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { Snowflake, Power, Plus, Minus, Thermometer, Zap } from 'lucide-react';
import type { ACMode } from '../../types/appliance';

export const ACCard: React.FC = () => {
  const { appliances, toggleAppliance, updateACTemp, cycleACMode } = useSmartHome();
  const ac = appliances.ac;

  const modes: ACMode[] = ['Cool', 'Dry', 'Fan', 'Auto'];

  return (
    <div className={`hud-card hud-card-hover p-4 flex flex-col justify-between ${
      ac.isOn ? 'hud-card-active border-cyan-500/40' : 'opacity-90'
    }`}>

      {/* Top Bar */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2.5">
          <div className={`p-2 rounded border transition-all ${
            ac.isOn ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40 glow-cyan' : 'bg-[#070a11] text-slate-500 border-white/[0.08]'
          }`}>
            <Snowflake className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-heading font-bold text-slate-100">Air Conditioner</h3>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.2 rounded ${
              ac.isOn ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-[#070a11] text-slate-500 border border-white/[0.08]'
            }`}>
              {ac.isOn ? `COOLING • ${ac.mode.toUpperCase()}` : 'STATUS: OFF'}
            </span>
          </div>
        </div>

        {/* Power Toggle */}
        <button
          onClick={() => toggleAppliance('ac')}
          className={`p-2 rounded border transition-all ${
            ac.isOn
              ? 'bg-cyan-500 text-[#070a11] border-cyan-400 shadow-lg shadow-cyan-500/20 font-bold'
              : 'bg-[#070a11] text-slate-400 border-white/[0.08] hover:text-slate-200'
          }`}
          title="Toggle AC Power"
        >
          <Power className="w-4 h-4" />
        </button>
      </div>

      {/* Thermostat Telemetry Display */}
      <div className="my-2.5 p-3 rounded bg-[#070a11] border border-white/[0.06] flex items-center justify-between font-mono">
        <div className="flex items-center space-x-2">
          <div className="w-12 h-12 rounded-full border-2 border-cyan-500/40 flex items-center justify-center bg-[#0c1322]">
            <span className="text-lg font-bold text-cyan-300">{ac.temperature}°</span>
          </div>
          <div>
            <div className="text-[10px] text-slate-400 flex items-center space-x-1">
              <Thermometer className="w-3 h-3 text-cyan-400" />
              <span>TARGET TEMP</span>
            </div>
            <div className="text-xs font-bold text-slate-200">{ac.temperature}°C CELSIUS</div>
          </div>
        </div>

        <div className="text-right space-y-0.5">
          <div className="text-[10px] text-slate-400 flex items-center justify-end space-x-1">
            <Zap className="w-3 h-3 text-amber-400" />
            <span>Power:</span>
          </div>
          <div className="text-xs font-bold text-slate-200">
            {ac.isOn ? `${ac.powerConsumptionWatts} W` : '0 W'}
          </div>
        </div>
      </div>

      {/* Temp Controls & Mode Options */}
      <div className="mt-2 pt-2.5 border-t border-white/[0.06] space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <button
            onClick={() => updateACTemp(-1)}
            disabled={!ac.isOn || ac.temperature <= 16}
            className="px-2.5 py-1 rounded bg-[#0c1322] hover:bg-slate-800 text-slate-300 disabled:opacity-30 border border-white/[0.08] flex items-center space-x-1"
          >
            <Minus className="w-3 h-3" />
            <span>COOLER</span>
          </button>

          <span className="text-[10px] text-slate-400">16°C – 30°C</span>

          <button
            onClick={() => updateACTemp(1)}
            disabled={!ac.isOn || ac.temperature >= 30}
            className="px-2.5 py-1 rounded bg-[#0c1322] hover:bg-slate-800 text-slate-300 disabled:opacity-30 border border-white/[0.08] flex items-center space-x-1"
          >
            <span>WARMER</span>
            <Plus className="w-3 h-3" />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center justify-between gap-1 font-mono">
          {modes.map(m => (
            <button
              key={m}
              onClick={() => { if (ac.mode !== m) cycleACMode(); }}
              disabled={!ac.isOn}
              className={`flex-1 py-1 rounded text-[10px] font-bold transition ${
                ac.isOn && ac.mode === m
                  ? 'bg-cyan-500 text-[#070a11] shadow-sm'
                  : 'bg-[#070a11] text-slate-400 hover:bg-slate-800 border border-white/[0.06]'
              }`}
            >
              {m.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};
