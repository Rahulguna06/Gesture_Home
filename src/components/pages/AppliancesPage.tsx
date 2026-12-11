import React from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { FanCard } from '../appliances/FanCard';
import { ACCard } from '../appliances/ACCard';
import { LightCard } from '../appliances/LightCard';
import { TVCard } from '../appliances/TVCard';
import { Sliders, Zap, Power } from 'lucide-react';

export const AppliancesPage: React.FC = () => {
  const { summaryStats } = useSmartHome();

  return (
    <div className="space-y-6 pb-12">

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-2xl glass-panel border border-slate-800">
        <div>
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <Sliders className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-100">Smart Appliance Control Room</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time interactive control center for simulated home devices. States update instantly when recognized hand gestures are processed.
          </p>
        </div>

        <div className="flex items-center space-x-3 font-mono text-xs">
          <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center space-x-2">
            <Power className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-300">Active: <strong>{summaryStats.activeAppliances} / 4</strong></span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center space-x-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-slate-300">Draw: <strong>{summaryStats.totalEnergyKw} kW</strong></span>
          </div>
        </div>
      </div>

      {/* Expanded Appliance Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FanCard />
        <ACCard />
        <LightCard />
        <TVCard />
      </div>

    </div>
  );
};
