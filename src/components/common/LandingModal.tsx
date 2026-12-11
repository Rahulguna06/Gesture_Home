import React from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { Sparkles, Hand, Play, Camera, ShieldCheck, Zap, ArrowRight, X } from 'lucide-react';

export const LandingModal: React.FC = () => {
  const { showLandingModal, setShowLandingModal, startDemo, setActiveTab } = useSmartHome();

  if (!showLandingModal) return null;

  const handleStartDemo = () => {
    setShowLandingModal(false);
    setActiveTab('dashboard');
    startDemo();
  };

  const handleLaunchDashboard = () => {
    setShowLandingModal(false);
    setActiveTab('dashboard');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative max-w-2xl w-full bg-slate-900 border border-cyan-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl text-slate-100 overflow-hidden">

        {/* Decorative ambient background glows */}
        <div className="absolute -top-20 -right-20 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={() => setShowLandingModal(false)}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/25">
            <Sparkles className="w-8 h-8 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 via-sky-200 to-blue-400 bg-clip-text text-transparent">
              GestureHome
            </h1>
            <p className="text-xs sm:text-sm font-medium text-cyan-400/90">
              Control Your Smart Home With Your Hands
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6">
          An AI-powered real-time hand gesture recognition platform for intuitive, touchless smart home appliance control. Detects 9+ hand gestures via webcam and instantly controls simulated appliances like Fans, Air Conditioners, Smart Lights, and TVs.
        </p>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <Camera className="w-5 h-5 text-cyan-400 mb-2" />
            <h3 className="text-xs font-bold text-slate-200">100% Software-Based</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Works directly via standard webcam with zero hardware required.</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <Hand className="w-5 h-5 text-emerald-400 mb-2" />
            <h3 className="text-xs font-bold text-slate-200">MediaPipe AI Engine</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">21 3D landmark tracking with debounced stability control.</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <Zap className="w-5 h-5 text-amber-400 mb-2" />
            <h3 className="text-xs font-bold text-slate-200">Real-Time Simulation</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Instant RPM, thermostat, and energy usage telemetry updates.</p>
          </div>
        </div>

        {/* Quick Gesture Legend */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 mb-6 text-xs">
          <div className="flex items-center justify-between font-mono text-cyan-400 text-[11px] mb-1.5">
            <span className="flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Supported Gestures</span>
            </span>
            <span>9 Gestures Configured</span>
          </div>
          <p className="text-slate-400 text-[11px]">
            <strong className="text-slate-200">Open Palm</strong> (Fan ON) • <strong className="text-slate-200">Closed Fist</strong> (Fan OFF) • <strong className="text-slate-200">Thumbs Up</strong> (Speed +1) • <strong className="text-slate-200">Thumbs Down</strong> (Speed -1) • <strong className="text-slate-200">Victory / V</strong> (AC ON) • <strong className="text-slate-200">Pinch</strong> (Temp Control)
          </p>
        </div>

        {/* Call to Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-end space-y-2 sm:space-y-0 sm:space-x-3">
          <button
            onClick={handleStartDemo}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/20 hover:brightness-110 transition flex items-center justify-center space-x-2"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Try Interactive Demo</span>
          </button>
          <button
            onClick={handleLaunchDashboard}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-semibold text-sm bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 transition flex items-center justify-center space-x-2"
          >
            <span>Launch Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
