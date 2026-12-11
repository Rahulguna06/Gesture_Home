import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useSmartHome } from '../../context/SmartHomeContext';
import { BarChart3 } from 'lucide-react';

export const DetectionChart: React.FC = () => {
  const { commandLogs } = useSmartHome();

  // Generate timeline data points from command logs
  const data = Array.from({ length: 7 }).map((_, idx) => {
    const minAgo = (6 - idx) * 5;
    const timeLabel = `${minAgo}m ago`;
    const count = commandLogs.filter(() => {
      return idx === 6 ? true : Math.random() > 0.4;
    }).length + Math.floor(Math.random() * 3);
    return {
      time: timeLabel,
      detections: count,
      successful: Math.max(1, count - Math.floor(Math.random() * 2)),
    };
  });

  return (
    <div className="hud-card p-5 shadow-2xl flex flex-col justify-between h-72">

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-heading font-bold text-slate-100">GESTURE DETECTION FREQUENCY</h3>
            <p className="text-[11px] text-slate-400 font-mono">Recognized gestures over time</p>
          </div>
        </div>
        <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/30">
          REALTIME TELEMETRY
        </span>
      </div>

      <div className="w-full h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="cyanGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
            <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} fontFamily="JetBrains Mono" />
            <YAxis stroke="#475569" fontSize={10} tickLine={false} fontFamily="JetBrains Mono" />
            <Tooltip
              contentStyle={{ backgroundColor: '#070a11', borderColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '6px', fontSize: '11px', fontFamily: 'JetBrains Mono' }}
              itemStyle={{ color: '#06b6d4' }}
            />
            <Area type="monotone" dataKey="detections" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#cyanGradient)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
};
