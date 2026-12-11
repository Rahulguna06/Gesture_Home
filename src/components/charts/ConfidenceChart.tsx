import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useSmartHome } from '../../context/SmartHomeContext';
import { ShieldCheck } from 'lucide-react';

export const ConfidenceChart: React.FC = () => {
  const { commandLogs } = useSmartHome();

  const data = Array.from({ length: 8 }).map((_, idx) => {
    const log = commandLogs[idx];
    return {
      step: log ? log.timestamp.split(' ')[0] : `#${idx + 1}`,
      confidence: log ? Math.round(log.confidence * 100) : 85 + Math.floor(Math.random() * 12),
      threshold: 70,
    };
  }).reverse();

  return (
    <div className="rounded-2xl glass-panel border border-slate-800 p-5 shadow-xl flex flex-col justify-between h-72">

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-100">AI Confidence Telemetry</h3>
            <p className="text-[11px] text-slate-400">Percentage accuracy per gesture</p>
          </div>
        </div>
        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
          70% MIN THRESHOLD
        </span>
      </div>

      <div className="w-full h-48">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="step" stroke="#64748b" fontSize={10} tickLine={false} />
            <YAxis domain={[50, 100]} stroke="#64748b" fontSize={10} tickLine={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              itemStyle={{ color: '#34d399' }}
            />
            <Line type="monotone" dataKey="confidence" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} />
            <Line type="monotone" dataKey="threshold" stroke="#f59e0b" strokeDasharray="5 5" strokeWidth={1.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
};
