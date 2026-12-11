export interface CameraSettings {
  deviceId: string;
  resolution: '640x480' | '1280x720' | '1920x1080';
  targetFps: number; // 15, 30, 60
  minDetectionConfidence: number; // 0.5 to 0.95
  minTrackingConfidence: number;  // 0.5 to 0.95
  mirrorCamera: boolean;
  showLandmarks: boolean;
  showGestureOverlay: boolean;
  maxHands: number; // 1 or 2
}

export interface SystemSettings {
  confidenceThreshold: number; // 0.70 default
  gestureCooldownMs: number;  // 1500ms default
  gestureHoldStabilityMs: number; // 600ms default
  enableAudioFeedback: boolean;
  enableNotifications: boolean;
  demoModeSpeedMs: number; // 3000ms
}
