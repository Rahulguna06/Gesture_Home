import React from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { Cpu, Power, Zap, Hand, Camera } from 'lucide-react';

export const StatusOverview: React.FC = () => {
  const { summaryStats } = useSmartHome();

  const cards = [
    {
      title: 'TOTAL APPLIANCES',
      value: summaryStats.totalAppliances.toString(),
      subtext: 'Fan, AC, Light, TV',
      icon: <Cpu className="w-4 h-4 text-cyan-400" />,
      accentColor: 'text-cyan-300',
      borderColor: 'border-cyan-500/20',
      dotColor: 'bg-cyan-400',
    },
    {
      title: 'ACTIVE DEVICES',
      value: `${summaryStats.activeAppliances} / ${summaryStats.totalAppliances}`,
      subtext: summaryStats.activeAppliances > 0 ? `${summaryStats.activeAppliances} devices online` : 'All devices off',
      icon: <Power className="w-4 h-4 text-emerald-400" />,
      accentColor: 'text-emerald-400',
      borderColor: 'border-emerald-500/20',
      dotColor: 'bg-emerald-400',
    },
    {
      title: 'ENERGY DRAW',
      value: `${summaryStats.totalEnergyKw} kW`,
      subtext: 'Real-time total draw',
      icon: <Zap className="w-4 h-4 text-amber-400" />,
      accentColor: 'text-amber-300',
      borderColor: 'border-amber-500/20',
      dotColor: 'bg-amber-400',
    },
    {
      title: 'GESTURE COMMANDS',
      value: summaryStats.totalGestureCommands.toString(),
      subtext: 'Executed this session',
      icon: <Hand className="w-4 h-4 text-blue-400" />,
      accentColor: 'text-blue-300',
      borderColor: 'border-blue-500/20',
      dotColor: 'bg-blue-400',
    },
    {
      title: 'CAMERA AI ENGINE',
      value: summaryStats.cameraStatus,
      subtext: 'Webcam AI Engine',
      icon: <Camera className="w-4 h-4 text-cyan-400" />,
      accentColor: 'text-cyan-300',
      borderColor: 'border-cyan-500/20',
      dotColor: 'bg-cyan-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map((card, i) => (
        <div
          key={i}
          className={`hud-card hud-card-hover p-3.5 flex flex-col justify-between ${card.borderColor}`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono font-bold text-slate-400 tracking-wider">{card.title}</span>
            <div className="p-1.5 rounded bg-[#070a11] border border-white/[0.06]">
              {card.icon}
            </div>
          </div>

          <div>
            <div className={`text-xl font-bold ${card.accentColor} font-mono tracking-tight`}>
              {card.value}
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5 truncate font-mono">
              {card.subtext}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
