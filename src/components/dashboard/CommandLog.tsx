import React, { useState } from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import type { TargetAppliance } from '../../types/gesture';
import { History, Search, Trash2 } from 'lucide-react';

export const CommandLog: React.FC = () => {
  const { commandLogs, clearCommandLogs } = useSmartHome();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [applianceFilter, setApplianceFilter] = useState<TargetAppliance | 'ALL'>('ALL');

  const filteredLogs = commandLogs.filter(log => {
    const matchesSearch =
      log.gestureName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.appliance.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAppliance = applianceFilter === 'ALL' || log.appliance === applianceFilter;
    return matchesSearch && matchesAppliance;
  });

  return (
    <div className="hud-card p-5 shadow-2xl flex flex-col justify-between">

      {/* Table Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-heading font-bold text-slate-100 flex items-center space-x-2">
              <span>LIVE COMMAND AUDIT LOG</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#070a11] text-slate-400 border border-white/[0.08]">
                {filteredLogs.length} Entries
              </span>
            </h3>
            <p className="text-[11px] text-slate-400 font-mono">Real-time audit log of recognized gesture commands</p>
          </div>
        </div>

        {/* Search & Filter Inputs */}
        <div className="flex items-center space-x-2 w-full sm:w-auto font-mono text-xs">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-44">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search history..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-[#070a11] border border-white/[0.08] rounded text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
            />
          </div>

          {/* Appliance Filter */}
          <div className="relative">
            <select
              value={applianceFilter}
              onChange={(e) => setApplianceFilter(e.target.value as TargetAppliance | 'ALL')}
              className="bg-[#070a11] border border-white/[0.08] rounded text-xs text-slate-300 px-3 py-1.5 focus:outline-none focus:border-cyan-500/50"
            >
              <option value="ALL">All Appliances</option>
              <option value="FAN">Fan</option>
              <option value="AC">AC</option>
              <option value="LIGHT">Light</option>
              <option value="TV">TV</option>
            </select>
          </div>

          {/* Clear Button */}
          <button
            onClick={clearCommandLogs}
            className="p-1.5 rounded bg-[#070a11] hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-white/[0.08] transition"
            title="Clear Log History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Log Table */}
      <div className="w-full overflow-x-auto max-h-72 overflow-y-auto rounded border border-white/[0.08] bg-[#070a11]">
        <table className="w-full text-left text-xs text-slate-300 border-collapse">
          <thead className="bg-[#0c1322] text-slate-400 uppercase text-[10px] font-mono sticky top-0 border-b border-white/[0.08]">
            <tr>
              <th className="py-2.5 px-3">Time</th>
              <th className="py-2.5 px-3">Gesture</th>
              <th className="py-2.5 px-3">Appliance</th>
              <th className="py-2.5 px-3">Action</th>
              <th className="py-2.5 px-3 text-right">Confidence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {filteredLogs.length > 0 ? (
              filteredLogs.map(entry => (
                <tr key={entry.id} className="hover:bg-slate-900/40 transition-colors font-mono">
                  <td className="py-2 px-3 text-slate-400 text-[11px] whitespace-nowrap">
                    {entry.timestamp}
                  </td>
                  <td className="py-2 px-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded font-bold text-[10px] bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                      {entry.gestureName}
                    </span>
                  </td>
                  <td className="py-2 px-3 font-bold text-slate-200">
                    {entry.appliance}
                  </td>
                  <td className="py-2 px-3 text-slate-300">
                    {entry.action}
                  </td>
                  <td className="py-2 px-3 text-right font-bold text-emerald-400">
                    {Math.round(entry.confidence * 100)}%
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500 font-mono text-xs">
                  No gesture command logs match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};
