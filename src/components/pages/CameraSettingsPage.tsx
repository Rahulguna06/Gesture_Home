import React from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { CameraPanel } from '../camera/CameraPanel';
import { Settings, Camera, ShieldCheck, Activity } from 'lucide-react';

export const CameraSettingsPage: React.FC = () => {
  const {
    cameraSettings,
    updateCameraSettings,
    systemSettings,
    updateSystemSettings,
    systemHealth,
  } = useSmartHome();

  return (
    <div className="space-y-6 pb-12">

      {/* Page Title */}
      <div className="p-6 rounded-2xl glass-panel border border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-100">Camera & System AI Configuration</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Tune webcam resolution, MediaPipe neural tracking confidence, maximum hands limits, and system debounce rules.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left 2 Cols: Live Camera Preview */}
        <div className="lg:col-span-2 space-y-6">
          <CameraPanel />

          {/* System Health Section */}
          <div className="rounded-2xl glass-panel border border-slate-800 p-5 shadow-xl space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
              <Activity className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-100">System Health & Telemetry Status</h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
                <span className="text-[11px] text-slate-400 block font-mono">CAMERA</span>
                <div className="flex items-center justify-center space-x-1.5 mt-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <strong className="text-xs text-slate-100">{systemHealth.camera}</strong>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
                <span className="text-[11px] text-slate-400 block font-mono">GESTURE AI</span>
                <div className="flex items-center justify-center space-x-1.5 mt-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  <strong className="text-xs text-slate-100">{systemHealth.gestureAI}</strong>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
                <span className="text-[11px] text-slate-400 block font-mono">HAND TRACKING</span>
                <div className="flex items-center justify-center space-x-1.5 mt-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <strong className="text-xs text-slate-100">{systemHealth.handTracking}</strong>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
                <span className="text-[11px] text-slate-400 block font-mono">DASHBOARD</span>
                <div className="flex items-center justify-center space-x-1.5 mt-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <strong className="text-xs text-slate-100">{systemHealth.dashboard}</strong>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
                <span className="text-[11px] text-slate-400 block font-mono">SIMULATION ENGINE</span>
                <div className="flex items-center justify-center space-x-1.5 mt-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <strong className="text-xs text-slate-100">{systemHealth.simulationEngine}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Configuration Sliders & Form */}
        <div className="space-y-6">

          {/* Camera Settings Form */}
          <div className="rounded-2xl glass-panel border border-slate-800 p-5 shadow-xl space-y-4 text-xs">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
              <Camera className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-slate-100">Camera Parameters</h3>
            </div>

            {/* Resolution Selector */}
            <div>
              <label className="text-slate-400 block font-medium mb-1">Target Resolution:</label>
              <select
                value={cameraSettings.resolution}
                onChange={(e) => updateCameraSettings({ resolution: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200"
              >
                <option value="640x480">640 x 480 (SD Fast)</option>
                <option value="1280x720">1280 x 720 (HD Standard)</option>
                <option value="1920x1080">1920 x 1080 (Full HD)</option>
              </select>
            </div>

            {/* Target FPS */}
            <div>
              <label className="text-slate-400 block font-medium mb-1">Target FPS:</label>
              <select
                value={cameraSettings.targetFps}
                onChange={(e) => updateCameraSettings({ targetFps: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200"
              >
                <option value={15}>15 FPS (Power Saver)</option>
                <option value={30}>30 FPS (Recommended)</option>
                <option value={60}>60 FPS (Ultra Smooth)</option>
              </select>
            </div>

            {/* Min Detection Confidence */}
            <div>
              <div className="flex justify-between font-mono mb-1 text-[11px]">
                <span className="text-slate-400">Detection Confidence:</span>
                <span className="font-bold text-cyan-400">{Math.round((cameraSettings.minDetectionConfidence || 0.7) * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.50"
                max="0.95"
                step="0.05"
                value={cameraSettings.minDetectionConfidence || 0.7}
                onChange={(e) => updateCameraSettings({ minDetectionConfidence: Number(e.target.value) })}
                className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            {/* Min Tracking Confidence */}
            <div>
              <div className="flex justify-between font-mono mb-1 text-[11px]">
                <span className="text-slate-400">Tracking Confidence:</span>
                <span className="font-bold text-cyan-400">{Math.round((cameraSettings.minTrackingConfidence || 0.7) * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.50"
                max="0.95"
                step="0.05"
                value={cameraSettings.minTrackingConfidence || 0.7}
                onChange={(e) => updateCameraSettings({ minTrackingConfidence: Number(e.target.value) })}
                className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            {/* Max Hands Count */}
            <div>
              <label className="text-slate-400 block font-medium mb-1">Maximum Hands Tracked:</label>
              <div className="flex space-x-2">
                {[1, 2].map(num => (
                  <button
                    key={num}
                    onClick={() => updateCameraSettings({ maxHands: num })}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-bold border transition ${
                      cameraSettings.maxHands === num
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    {num} Hand{num > 1 ? 's' : ''}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* System Debounce & Anti-Accident Protection Rules */}
          <div className="rounded-2xl glass-panel border border-slate-800 p-5 shadow-xl space-y-4 text-xs">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-100">Anti-Accident & Debounce</h3>
            </div>

            {/* Gesture Stability Hold Duration */}
            <div>
              <div className="flex justify-between font-mono mb-1 text-[11px]">
                <span className="text-slate-400">Gesture Stability Hold:</span>
                <span className="font-bold text-emerald-400">{systemSettings.gestureHoldStabilityMs} ms</span>
              </div>
              <input
                type="range"
                min="300"
                max="1500"
                step="100"
                value={systemSettings.gestureHoldStabilityMs}
                onChange={(e) => updateSystemSettings({ gestureHoldStabilityMs: Number(e.target.value) })}
                className="w-full accent-emerald-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
              <span className="text-[10px] text-slate-500 block mt-1">
                Time gesture must remain stable before firing action.
              </span>
            </div>

            {/* Cooldown Window */}
            <div>
              <div className="flex justify-between font-mono mb-1 text-[11px]">
                <span className="text-slate-400">Gesture Cooldown Buffer:</span>
                <span className="font-bold text-emerald-400">{systemSettings.gestureCooldownMs} ms</span>
              </div>
              <input
                type="range"
                min="500"
                max="3000"
                step="250"
                value={systemSettings.gestureCooldownMs}
                onChange={(e) => updateSystemSettings({ gestureCooldownMs: Number(e.target.value) })}
                className="w-full accent-emerald-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
              <span className="text-[10px] text-slate-500 block mt-1">
                Prevents accidental rapid repeat commands.
              </span>
            </div>

            {/* Audio Feedback Checkbox */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <span className="text-slate-300 font-medium">Synthesized Beep Feedback</span>
              <button
                onClick={() => updateSystemSettings({ enableAudioFeedback: !systemSettings.enableAudioFeedback })}
                className={`w-11 h-6 rounded-full transition-colors p-1 relative flex items-center ${
                  systemSettings.enableAudioFeedback ? 'bg-emerald-500' : 'bg-slate-800'
                }`}
              >
                <span className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                  systemSettings.enableAudioFeedback ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
