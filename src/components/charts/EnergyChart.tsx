import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useSmartHome } from '../../context/SmartHomeContext';
import { Zap } from 'lucide-react';

export const EnergyChart: React.FC = () => {
  const { summaryStats } = useSmartHome();

  const baseKw = summaryStats.totalEnergyKw;
  const data = [
    { time: '08:00', totalKw: Math.max(0.2, Number((baseKw * 0.4).toFixed(2))) },
    { time: '10:00', totalKw: Math.max(0.5, Number((baseKw * 0.7).toFixed(2))) },
    { time: '12:00', totalKw: Math.max(0.8, Number((baseKw * 0.9).toFixed(2))) },
    { time: '14:00', totalKw: Math.max(1.1, Number((baseKw * 1.1).toFixed(2))) },
    { time: '16:00', totalKw: Math.max(0.6, Number((baseKw * 0.8).toFixed(2))) },
    { time: 'NOW', totalKw: baseKw },
  ];

  return (
    <div className="hud-card p-5 shadow-2xl flex flex-col justify-between h-72">

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-heading font-bold text-slate-100">SIMULATED ENERGY DRAW (kW)</h3>
            <p className="text-[11px] text-slate-400 font-mono">Power consumption timeline</p>
          </div>
        </div>
        <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30 font-bold">
          {summaryStats.totalEnergyKw} kW CURRENT
        </span>
      </div>

      <div className="w-full h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="amberGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
            <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} fontFamily="JetBrains Mono" />
            <YAxis stroke="#475569" fontSize={10} tickLine={false} fontFamily="JetBrains Mono" />
            <Tooltip
              contentStyle={{ backgroundColor: '#070a11', borderColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '6px', fontSize: '11px', fontFamily: 'JetBrains Mono' }}
              itemStyle={{ color: '#fbbf24' }}
            />
            <Area type="monotone" dataKey="totalKw" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#amberGradient)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
};
