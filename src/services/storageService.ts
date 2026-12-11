import type { ApplianceStates } from '../types/appliance';
import type { GestureMapping, CommandLogEntry } from '../types/gesture';
import type { CameraSettings, SystemSettings } from '../types/settings';

const STORAGE_KEYS = {
  APPLIANCES: 'gesturehome_appliances_v1',
  MAPPINGS: 'gesturehome_mappings_v1',
  COMMAND_LOGS: 'gesturehome_command_logs_v1',
  CAMERA_SETTINGS: 'gesturehome_camera_settings_v1',
  SYSTEM_SETTINGS: 'gesturehome_system_settings_v1',
};

export const DEFAULT_APPLIANCES: ApplianceStates = {
  fan: {
    isOn: true,
    speed: 3,
    rpm: 900,
    powerConsumptionWatts: 36,
  },
  ac: {
    isOn: false,
    temperature: 24,
    mode: 'Cool',
    fanSpeed: 'Auto',
    powerConsumptionWatts: 0,
  },
  light: {
    isOn: true,
    brightness: 80,
    color: 'Daylight',
    powerConsumptionWatts: 12,
  },
  tv: {
    isOn: false,
    volume: 25,
    channel: 5,
    channelName: 'Discovery HD',
    powerConsumptionWatts: 0,
  },
};

export const DEFAULT_MAPPINGS: GestureMapping[] = [
  {
    id: 'm1',
    gesture: 'OPEN_PALM',
    name: 'Open Palm',
    description: 'Turn selected or active smart appliance ON',
    targetAppliance: 'FAN',
    action: 'FAN_ON',
    actionLabel: 'Turn Fan ON',
    confidenceThreshold: 0.70,
    enabled: true,
  },
  {
    id: 'm2',
    gesture: 'CLOSED_FIST',
    name: 'Closed Fist',
    description: 'Turn selected smart appliance OFF',
    targetAppliance: 'FAN',
    action: 'FAN_OFF',
    actionLabel: 'Turn Fan OFF',
    confidenceThreshold: 0.70,
    enabled: true,
  },
  {
    id: 'm3',
    gesture: 'THUMBS_UP',
    name: 'Thumbs Up',
    description: 'Increase fan speed or AC temperature',
    targetAppliance: 'FAN',
    action: 'FAN_SPEED_INC',
    actionLabel: 'Increase Fan Speed (+1)',
    confidenceThreshold: 0.70,
    enabled: true,
  },
  {
    id: 'm4',
    gesture: 'THUMBS_DOWN',
    name: 'Thumbs Down',
    description: 'Decrease fan speed or AC temperature',
    targetAppliance: 'FAN',
    action: 'FAN_SPEED_DEC',
    actionLabel: 'Decrease Fan Speed (-1)',
    confidenceThreshold: 0.70,
    enabled: true,
  },
  {
    id: 'm5',
    gesture: 'VICTORY',
    name: 'Victory / V Sign',
    description: 'Activate Air Conditioner unit',
    targetAppliance: 'AC',
    action: 'AC_ON',
    actionLabel: 'Turn AC ON',
    confidenceThreshold: 0.70,
    enabled: true,
  },
  {
    id: 'm6',
    gesture: 'PINCH',
    name: 'Pinch Gesture',
    description: 'Adjust AC temperature / Light brightness',
    targetAppliance: 'AC',
    action: 'AC_TEMP_DEC',
    actionLabel: 'Decrease AC Temp (-1°C)',
    confidenceThreshold: 0.70,
    enabled: true,
  },
  {
    id: 'm7',
    gesture: 'POINTING',
    name: 'Pointing Finger',
    description: 'Select / Toggle Smart TV Power',
    targetAppliance: 'TV',
    action: 'TV_ON',
    actionLabel: 'Turn TV ON',
    confidenceThreshold: 0.70,
    enabled: true,
  },
  {
    id: 'm8',
    gesture: 'THREE_FINGERS',
    name: 'Three Fingers',
    description: 'Cycle AC operating mode (Cool/Dry/Fan/Auto)',
    targetAppliance: 'AC',
    action: 'AC_MODE_CYCLE',
    actionLabel: 'Cycle AC Mode',
    confidenceThreshold: 0.70,
    enabled: true,
  },
  {
    id: 'm9',
    gesture: 'FOUR_FINGERS',
    name: 'Four Fingers',
    description: 'Decrease Light Brightness level',
    targetAppliance: 'LIGHT',
    action: 'LIGHT_BRIGHTNESS_DEC',
    actionLabel: 'Decrease Brightness (-20%)',
    confidenceThreshold: 0.70,
    enabled: true,
  },
];

export const DEFAULT_CAMERA_SETTINGS: CameraSettings = {
  deviceId: '',
  resolution: '1280x720',
  targetFps: 30,
  minDetectionConfidence: 0.70,
  minTrackingConfidence: 0.70,
  mirrorCamera: true,
  showLandmarks: true,
  showGestureOverlay: true,
  maxHands: 1,
};

export const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  confidenceThreshold: 0.70,
  gestureCooldownMs: 1500,
  gestureHoldStabilityMs: 600,
  enableAudioFeedback: true,
  enableNotifications: true,
  demoModeSpeedMs: 3000,
};

export const DEFAULT_INITIAL_LOGS: CommandLogEntry[] = [
  {
    id: 'log-1',
    timestamp: new Date(Date.now() - 360000).toLocaleTimeString(),
    gesture: 'OPEN_PALM',
    gestureName: 'Open Palm',
    appliance: 'FAN',
    action: 'Turn Fan ON',
    confidence: 0.94,
  },
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 240000).toLocaleTimeString(),
    gesture: 'THUMBS_UP',
    gestureName: 'Thumbs Up',
    appliance: 'FAN',
    action: 'Speed +1 (Speed 3)',
    confidence: 0.91,
  },
  {
    id: 'log-3',
    timestamp: new Date(Date.now() - 120000).toLocaleTimeString(),
    gesture: 'VICTORY',
    gestureName: 'Victory / V Sign',
    appliance: 'AC',
    action: 'Turn AC ON (24°C)',
    confidence: 0.88,
  },
];

export const storageService = {
  getAppliances(): ApplianceStates {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.APPLIANCES);
      return data ? JSON.parse(data) : DEFAULT_APPLIANCES;
    } catch {
      return DEFAULT_APPLIANCES;
    }
  },

  saveAppliances(appliances: ApplianceStates): void {
    try {
      localStorage.setItem(STORAGE_KEYS.APPLIANCES, JSON.stringify(appliances));
    } catch (e) {
      console.error('Failed to save appliances:', e);
    }
  },

  getMappings(): GestureMapping[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MAPPINGS);
      return data ? JSON.parse(data) : DEFAULT_MAPPINGS;
    } catch {
      return DEFAULT_MAPPINGS;
    }
  },

  saveMappings(mappings: GestureMapping[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.MAPPINGS, JSON.stringify(mappings));
    } catch (e) {
      console.error('Failed to save mappings:', e);
    }
  },

  getCommandLogs(): CommandLogEntry[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.COMMAND_LOGS);
      return data ? JSON.parse(data) : DEFAULT_INITIAL_LOGS;
    } catch {
      return DEFAULT_INITIAL_LOGS;
    }
  },

  saveCommandLogs(logs: CommandLogEntry[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.COMMAND_LOGS, JSON.stringify(logs.slice(0, 100)));
    } catch (e) {
      console.error('Failed to save command logs:', e);
    }
  },

  getCameraSettings(): CameraSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CAMERA_SETTINGS);
      return data ? JSON.parse(data) : DEFAULT_CAMERA_SETTINGS;
    } catch {
      return DEFAULT_CAMERA_SETTINGS;
    }
  },

  saveCameraSettings(settings: CameraSettings): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CAMERA_SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save camera settings:', e);
    }
  },

  getSystemSettings(): SystemSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SYSTEM_SETTINGS);
      return data ? JSON.parse(data) : DEFAULT_SYSTEM_SETTINGS;
    } catch {
      return DEFAULT_SYSTEM_SETTINGS;
    }
  },

  saveSystemSettings(settings: SystemSettings): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SYSTEM_SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save system settings:', e);
    }
  },
};
