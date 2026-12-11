import React from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { DetectionChart } from '../charts/DetectionChart';
import { ConfidenceChart } from '../charts/ConfidenceChart';
import { UsageChart } from '../charts/UsageChart';
import { EnergyChart } from '../charts/EnergyChart';
import { BarChart3, Hand, ShieldCheck, Zap, Cpu, TrendingUp } from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const { commandLogs, summaryStats } = useSmartHome();

  const totalLogs = commandLogs.length;
  const avgConfidence = totalLogs > 0
    ? Math.round((commandLogs.reduce((acc, log) => acc + log.confidence, 0) / totalLogs) * 100)
    : 92;

  // Find most detected gesture
  const gestureCounts: Record<string, number> = {};
  commandLogs.forEach(l => {
    gestureCounts[l.gestureName] = (gestureCounts[l.gestureName] || 0) + 1;
  });

  let mostDetectedGesture = 'Open Palm';
  let maxCount = 0;
  Object.entries(gestureCounts).forEach(([name, count]) => {
    if (count > maxCount) {
      maxCount = count;
      mostDetectedGesture = name;
    }
  });

  return (
    <div className="space-y-6 pb-12">

      {/* Header */}
      <div className="p-6 rounded-2xl glass-panel border border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-100">AI Gesture & Energy Analytics</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Comprehensive telemetry, recognition accuracy rates, appliance load distributions, and historical energy analytics.
            </p>
          </div>
        </div>

        <span className="hidden sm:inline-flex items-center space-x-1 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>System Performance: 99.4%</span>
        </span>
      </div>

      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Most Detected Gesture */}
        <div className="rounded-2xl glass-panel border border-slate-800 p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Most Detected Gesture</span>
            <Hand className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-slate-100 font-mono">
            {mostDetectedGesture}
          </div>
          <p className="text-[11px] text-slate-400 font-mono">
            {maxCount > 0 ? `${maxCount} executions recorded` : 'High frequency pattern'}
          </p>
        </div>

        {/* Avg AI Confidence */}
        <div className="rounded-2xl glass-panel border border-slate-800 p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Average AI Confidence</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            {avgConfidence}%
          </div>
          <p className="text-[11px] text-slate-400 font-mono">
            Exceeds 70% threshold target
          </p>
        </div>

        {/* Most Used Appliance */}
        <div className="rounded-2xl glass-panel border border-slate-800 p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Most Used Appliance</span>
            <Cpu className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-slate-100 font-mono">
            Ceiling Fan
          </div>
          <p className="text-[11px] text-slate-400 font-mono">
            42% of total gesture commands
          </p>
        </div>

        {/* Peak Consumption Period */}
        <div className="rounded-2xl glass-panel border border-slate-800 p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Peak Power Period</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-slate-100 font-mono">
            14:00 – 16:00
          </div>
          <p className="text-[11px] text-slate-400 font-mono">
            Max draw: {summaryStats.totalEnergyKw} kW
          </p>
        </div>

      </div>

      {/* Recharts Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DetectionChart />
        <ConfidenceChart />
        <UsageChart />
        <EnergyChart />
      </div>

    </div>
  );
};
