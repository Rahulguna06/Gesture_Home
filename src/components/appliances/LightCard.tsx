import React from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { Lightbulb, Power, Sun, Zap, Wifi } from 'lucide-react';
import type { LightColor } from '../../types/appliance';

export const LightCard: React.FC = () => {
  const { appliances, setAppliances, toggleAppliance } = useSmartHome();
  const light = appliances.light;

  const colorPresets: LightColor[] = ['Warm', 'Daylight', 'Cool White', 'Ambient RGB'];

  return (
    <div className={`hud-card hud-card-hover p-4 flex flex-col justify-between ${
      light.isOn ? 'hud-card-active border-amber-500/40' : 'opacity-90'
    }`}>

      {/* Top Bar */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2.5">
          <div className={`p-2 rounded border transition-all ${
            light.isOn ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-[#070a11] text-slate-500 border-white/[0.08]'
          }`}>
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-heading font-bold text-slate-100">Smart Lighting</h3>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.2 rounded ${
              light.isOn ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-[#070a11] text-slate-500 border border-white/[0.08]'
            }`}>
              {light.isOn ? `${light.brightness}% BRIGHTNESS` : 'STATUS: OFF'}
            </span>
          </div>
        </div>

        {/* Power Toggle */}
        <button
          onClick={() => toggleAppliance('light')}
          className={`p-2 rounded border transition-all ${
            light.isOn
              ? 'bg-amber-400 text-[#070a11] border-amber-400 shadow-lg shadow-amber-400/20 font-bold'
              : 'bg-[#070a11] text-slate-400 border-white/[0.08] hover:text-slate-200'
          }`}
          title="Toggle Light Power"
        >
          <Power className="w-4 h-4" />
        </button>
      </div>

      {/* Brightness Preview */}
      <div className="my-2.5 p-3 rounded bg-[#070a11] border border-white/[0.06] flex items-center justify-between font-mono">
        <div className="flex items-center space-x-2">
          <div className="w-12 h-12 rounded-full border border-white/[0.08] flex items-center justify-center bg-[#0c1322]">
            <Sun className={`w-6 h-6 ${light.isOn ? 'text-amber-300 animate-pulse' : 'text-slate-600'}`} />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 flex items-center space-x-1">
              <Wifi className="w-3 h-3 text-cyan-400" />
              <span>COLOR MODE</span>
            </div>
            <div className="text-xs font-bold text-slate-200">{light.color.toUpperCase()}</div>
          </div>
        </div>

        <div className="text-right space-y-0.5">
          <div className="text-[10px] text-slate-400 flex items-center justify-end space-x-1">
            <Zap className="w-3 h-3 text-amber-400" />
            <span>Power:</span>
          </div>
          <div className="text-xs font-bold text-slate-200">
            {light.isOn ? `${light.powerConsumptionWatts} W` : '0 W'}
          </div>
        </div>
      </div>

      {/* Brightness Slider & Color Presets */}
      <div className="mt-2 pt-2.5 border-t border-white/[0.06] space-y-2">
        <div className="flex items-center space-x-2">
          <Sun className="w-3.5 h-3.5 text-slate-400" />
          <input
            type="range"
            min="10"
            max="100"
            step="5"
            value={light.brightness}
            disabled={!light.isOn}
            onChange={(e) => {
              const val = Number(e.target.value);
              setAppliances(prev => ({
                ...prev,
                light: {
                  ...prev.light,
                  brightness: val,
                  powerConsumptionWatts: Math.round((val / 100) * 15),
                }
              }));
            }}
            className="w-full accent-amber-400 h-1.5 bg-[#070a11] rounded cursor-pointer disabled:opacity-30 border border-white/[0.06]"
          />
        </div>

        <div className="flex items-center justify-between gap-1 font-mono">
          {colorPresets.map(c => (
            <button
              key={c}
              onClick={() => setAppliances(prev => ({ ...prev, light: { ...prev.light, color: c } }))}
              disabled={!light.isOn}
              className={`flex-1 py-1 rounded text-[9px] font-bold transition ${
                light.isOn && light.color === c
                  ? 'bg-amber-400 text-[#070a11] shadow-sm'
                  : 'bg-[#070a11] text-slate-400 hover:bg-slate-800 border border-white/[0.06]'
              }`}
            >
              {c.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};
