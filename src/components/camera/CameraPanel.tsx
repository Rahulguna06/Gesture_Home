import React, { useRef } from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { useCamera } from '../../hooks/useCamera';
import { useGestureEngine } from '../../hooks/useGestureEngine';
import { Camera, CameraOff, Video, Eye, EyeOff, ShieldAlert, Sparkles, RefreshCw } from 'lucide-react';
import { GESTURE_METADATA } from '../../services/gestureClassifier';

export const CameraPanel: React.FC = () => {
  const {
    cameraSettings,
    updateCameraSettings,
    cameraActive,
    setCameraActive,
    currentGesture,
    currentConfidence,
    handCount,
    fps,
    processingStatus,
    handDetected,
    stabilityProgress,
    isDemoMode,
    startDemo,
    stopDemo,
  } = useSmartHome();

  const { videoRef, error, isLoading, startCamera, stopCamera, captureFrame } = useCamera(cameraSettings);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Hook up MediaPipe Gesture Engine loop
  useGestureEngine(videoRef, canvasRef);

  const handleStartCamera = async () => {
    if (isDemoMode) stopDemo();
    setCameraActive(true);
    await startCamera();
  };

  const handleStopCamera = () => {
    stopCamera();
    setCameraActive(false);
    if (isDemoMode) stopDemo();
  };

  const handleCapture = () => {
    const dataUrl = captureFrame();
    if (dataUrl) {
      const link = document.createElement('a');
      link.download = `gesturehome-cv-frame-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    }
  };

  const currentGestureInfo = GESTURE_METADATA[currentGesture] || GESTURE_METADATA.UNKNOWN;

  return (
    <div className="relative hud-card hud-card-active p-4 flex flex-col justify-between overflow-hidden shadow-2xl">

      {/* Top Header Bar */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Camera className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-heading font-bold text-slate-100 flex items-center space-x-2">
              <span>COMPUTER VISION ENGINE</span>
              {isDemoMode && (
                <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  DEMO SIMULATION
                </span>
              )}
            </h2>
            <p className="text-[11px] text-slate-400 font-mono">
              {processingStatus}
            </p>
          </div>
        </div>

        {/* Status Indicators: LIVE, HAND DETECTED, CONFIDENCE, FPS */}
        <div className="flex items-center space-x-2 text-[11px] font-mono">
          {/* LIVE indicator */}
          <span className="px-2 py-0.5 rounded bg-[#070a11] border border-white/[0.08] flex items-center space-x-1.5 text-slate-300">
            <span className={cameraActive || isDemoMode ? 'status-dot-live' : 'w-1.5 h-1.5 rounded-full bg-slate-500'} />
            <span className="font-bold">{cameraActive || isDemoMode ? 'LIVE' : 'STANDBY'}</span>
          </span>

          {/* HAND DETECTED */}
          <span className={`px-2 py-0.5 rounded border flex items-center space-x-1 font-semibold ${
            handDetected
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              : 'bg-[#070a11] text-slate-400 border-white/[0.08]'
          }`}>
            <span>{handDetected ? `HAND DETECTED (${handCount})` : 'NO HAND DETECTED'}</span>
          </span>

          {/* CONFIDENCE */}
          <span className="bg-[#070a11] px-2 py-0.5 rounded text-cyan-400 border border-white/[0.08] font-bold">
            {Math.round(currentConfidence * 100)}% CONFIDENCE
          </span>

          {/* FPS */}
          <span className="bg-[#070a11] px-2 py-0.5 rounded text-slate-300 border border-white/[0.08]">
            {fps} FPS
          </span>
        </div>
      </div>

      {/* Main Camera HUD Container */}
      <div className="relative w-full aspect-video bg-[#070a11] rounded-lg overflow-hidden border border-cyan-500/30 shadow-inner flex items-center justify-center group">

        {/* HUD Target Brackets (4 Corners) */}
        <div className="hud-corner-tl" />
        <div className="hud-corner-tr" />
        <div className="hud-corner-bl" />
        <div className="hud-corner-br" />

        {/* Video Element */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`absolute inset-0 w-full h-full object-cover ${cameraSettings.mirrorCamera ? '-scale-x-100' : ''}`}
        />

        {/* MediaPipe Digital Landmark Wireframe Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover z-10 pointer-events-none"
        />

        {/* Standby Display when Camera is OFF */}
        {(!cameraActive && !isDemoMode) && (
          <div className="flex flex-col items-center justify-center p-6 text-center z-20 space-y-3">
            <div className="p-3.5 rounded-full bg-[#0c1322] border border-white/[0.08] text-slate-400">
              <CameraOff className="w-8 h-8 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-sm font-heading font-semibold text-slate-200">CAMERA STREAM PAUSED</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs font-sans">
                Activate webcam or demo mode for contactless AI computer-vision hand gesture tracking.
              </p>
            </div>
            {error && (
              <div className="flex items-center space-x-2 px-3 py-1.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-mono">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <div className="flex items-center space-x-3 pt-1">
              <button
                onClick={handleStartCamera}
                disabled={isLoading}
                className="px-4 py-2 rounded text-xs font-bold font-mono bg-cyan-500 hover:bg-cyan-400 text-[#070a11] transition shadow-lg shadow-cyan-500/20"
              >
                {isLoading ? 'INITIALIZING...' : 'START CAMERA'}
              </button>
              <button
                onClick={startDemo}
                className="px-4 py-2 rounded text-xs font-bold font-mono bg-[#0c1322] hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 transition"
              >
                TRY DEMO MODE
              </button>
            </div>
          </div>
        )}

        {/* Demo Mode HUD Overlay Tag */}
        {isDemoMode && (
          <div className="absolute top-3 left-3 z-20 flex items-center space-x-2 px-2.5 py-1 rounded bg-[#070a11]/90 border border-cyan-500/40 text-cyan-300 text-xs font-mono backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
            <span>AI SIMULATION PIPELINE ACTIVE</span>
          </div>
        )}

        {/* Live Gesture Detection Overlay Bar */}
        {(cameraActive || isDemoMode) && (
          <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between p-2.5 rounded bg-[#070a11]/90 border border-white/[0.08] backdrop-blur-md">
            <div className="flex items-center space-x-3">
              <div className="px-2.5 py-1 rounded font-mono font-bold text-xs bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                {currentGestureInfo.name.toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs text-slate-200 font-semibold">{currentGestureInfo.defaultAction}</p>
                <p className="text-[10px] text-slate-400">{currentGestureInfo.description}</p>
              </div>
            </div>

            {/* Confidence Bar */}
            <div className="flex items-center space-x-2 font-mono">
              <span className="text-xs font-bold text-emerald-400">
                {Math.round(currentConfidence * 100)}%
              </span>
              <div className="w-16 h-1.5 bg-slate-900 rounded-full overflow-hidden border border-white/[0.08]">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${Math.round(currentConfidence * 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Hold Lock-on Progress Indicator */}
        {stabilityProgress > 0 && stabilityProgress < 100 && (
          <div className="absolute top-3 right-3 z-20 flex items-center space-x-1.5 px-2.5 py-1 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-mono backdrop-blur-sm animate-pulse">
            <RefreshCw className="w-3 h-3 animate-spin" />
            <span>LOCKING {stabilityProgress}%</span>
          </div>
        )}

      </div>

      {/* Camera Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2.5 border-t border-white/[0.06]">
        <div className="flex items-center space-x-2">
          {cameraActive ? (
            <button
              onClick={handleStopCamera}
              className="px-3 py-1.5 rounded text-xs font-mono font-medium flex items-center space-x-1.5 bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30 transition"
            >
              <CameraOff className="w-3.5 h-3.5" />
              <span>STOP CAMERA</span>
            </button>
          ) : (
            <button
              onClick={handleStartCamera}
              disabled={isLoading}
              className="px-3 py-1.5 rounded text-xs font-mono font-bold flex items-center space-x-1.5 bg-cyan-500 text-[#070a11] hover:bg-cyan-400 transition shadow-md shadow-cyan-500/20"
            >
              <Video className="w-3.5 h-3.5" />
              <span>{isLoading ? 'INITIALIZING...' : 'START CAMERA'}</span>
            </button>
          )}

          <button
            onClick={handleCapture}
            disabled={!cameraActive}
            className="px-3 py-1.5 rounded text-xs font-mono bg-[#0c1322] hover:bg-slate-800 text-slate-300 border border-white/[0.08] disabled:opacity-40 transition"
          >
            CAPTURE FRAME
          </button>
        </div>

        {/* Toggle Landmark Overlay & Mirror */}
        <div className="flex items-center space-x-3 text-xs font-mono text-slate-400">
          <button
            onClick={() => updateCameraSettings({ showLandmarks: !cameraSettings.showLandmarks })}
            className={`flex items-center space-x-1 hover:text-slate-200 transition ${
              cameraSettings.showLandmarks ? 'text-cyan-400 font-bold' : ''
            }`}
          >
            {cameraSettings.showLandmarks ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>LANDMARKS</span>
          </button>

          <button
            onClick={() => updateCameraSettings({ mirrorCamera: !cameraSettings.mirrorCamera })}
            className={`flex items-center space-x-1 hover:text-slate-200 transition ${
              cameraSettings.mirrorCamera ? 'text-cyan-400 font-bold' : ''
            }`}
          >
            <span>MIRROR</span>
          </button>
        </div>
      </div>

    </div>
  );
};
