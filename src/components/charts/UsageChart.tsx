import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useSmartHome } from '../../context/SmartHomeContext';
import { Cpu } from 'lucide-react';

export const UsageChart: React.FC = () => {
  const { appliances } = useSmartHome();

  const data = [
    { name: 'Fan', power: appliances.fan.isOn ? appliances.fan.powerConsumptionWatts : 0, status: appliances.fan.isOn ? 'ON' : 'OFF' },
    { name: 'AC', power: appliances.ac.isOn ? appliances.ac.powerConsumptionWatts : 0, status: appliances.ac.isOn ? 'ON' : 'OFF' },
    { name: 'Light', power: appliances.light.isOn ? appliances.light.powerConsumptionWatts : 0, status: appliances.light.isOn ? 'ON' : 'OFF' },
    { name: 'TV', power: appliances.tv.isOn ? appliances.tv.powerConsumptionWatts : 0, status: appliances.tv.isOn ? 'ON' : 'OFF' },
  ];

  return (
    <div className="rounded-2xl glass-panel border border-slate-800 p-5 shadow-xl flex flex-col justify-between h-72">

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-100">Appliance Power Load (Watts)</h3>
            <p className="text-[11px] text-slate-400 font-mono">Individual device wattage draw</p>
          </div>
        </div>
      </div>

      <div className="w-full h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
            <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              itemStyle={{ color: '#c084fc' }}
            />
            <Bar dataKey="power" fill="#a855f7" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
};
