import React, { useState, useEffect } from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import type { PageView } from '../../context/SmartHomeContext';
import {
  LayoutDashboard,
  Hand,
  Sliders,
  BarChart3,
  Settings,
  Brain,
  Cpu,
  Clock,
  Play,
  Square,
  HelpCircle,
  ShieldCheck,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    summaryStats,
    isDemoMode,
    startDemo,
    stopDemo,
    setShowLandingModal,
  } = useSmartHome();

  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const navItems: { id: PageView; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'gestureControl', label: 'Gesture Mapping', icon: <Hand className="w-3.5 h-3.5" /> },
    { id: 'appliances', label: 'Appliances', icon: <Sliders className="w-3.5 h-3.5" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'mlStudio', label: 'ML Studio', icon: <Brain className="w-3.5 h-3.5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-3.5 h-3.5" /> },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0c1322]/90 backdrop-blur-md border-b border-white/[0.07] text-slate-100 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">

          {/* Left Brand Title & Tagline */}
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => setShowLandingModal(true)}>
            <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-heading font-bold text-lg tracking-tight text-white">
                  GestureHome
                </span>
                <span className="text-[10px] px-1.5 py-0.2 rounded font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  AI VISION
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
                AI Smart Home Control Center
              </p>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav className="hidden md:flex space-x-1 p-0.5 rounded-lg bg-[#090d16]/80 border border-white/[0.06]">
            {navItems.map(item => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Status Indicators & System Info */}
          <div className="flex items-center space-x-3">

            {/* Quick Demo Toggle */}
            {isDemoMode ? (
              <button
                onClick={stopDemo}
                className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30 transition"
              >
                <Square className="w-3 h-3 fill-rose-300" />
                <span>STOP DEMO</span>
              </button>
            ) : (
              <button
                onClick={startDemo}
                className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 transition"
              >
                <Play className="w-3 h-3 fill-emerald-400" />
                <span>START DEMO</span>
              </button>
            )}

            {/* Status Indicators Pill */}
            <div className="hidden lg:flex items-center space-x-3 px-3 py-1 rounded-md bg-[#090d16] border border-white/[0.06] text-[11px] font-mono">
              {/* Camera Connected */}
              <div className="flex items-center space-x-1.5" title="Camera Status">
                <span className={summaryStats.cameraStatus === 'Active' || summaryStats.cameraStatus === 'Demo Mode' ? 'status-dot-active' : 'w-1.5 h-1.5 rounded-full bg-slate-500'} />
                <span className="text-slate-300">Camera Connected</span>
              </div>

              <span className="text-slate-700">|</span>

              {/* AI Detection Active */}
              <div className="flex items-center space-x-1.5" title="AI Recognition Engine">
                <span className="status-dot-cyan" />
                <span className="text-slate-300">AI Detection Active</span>
              </div>

              <span className="text-slate-700">|</span>

              {/* System Online */}
              <div className="flex items-center space-x-1.5" title="System Status">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span className="text-slate-300">System Online</span>
              </div>

              <span className="text-slate-700">|</span>

              {/* Live Clock */}
              <div className="flex items-center space-x-1 text-slate-400">
                <Clock className="w-3 h-3 text-slate-500" />
                <span>{timeStr}</span>
              </div>
            </div>

            {/* Help Trigger */}
            <button
              onClick={() => setShowLandingModal(true)}
              className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
              title="Guide & Information"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

          </div>

        </div>
      </div>

      {/* Mobile Nav Bar */}
      <div className="flex md:hidden border-t border-white/[0.06] bg-[#090d16] px-2 py-1 justify-around">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center py-1 px-2 text-[10px] font-medium ${
              activeTab === item.id ? 'text-cyan-400 font-semibold' : 'text-slate-400'
            }`}
          >
            {item.icon}
            <span className="mt-0.5">{item.label}</span>
          </button>
        ))}
      </div>
    </header>
  );
};
