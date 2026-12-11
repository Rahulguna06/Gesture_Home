export interface FanState {
  isOn: boolean;
  speed: number; // 1 to 5
  rpm: number;   // 0 to 1500
  powerConsumptionWatts: number; // e.g. 0 to 65W
}

export type ACMode = 'Cool' | 'Dry' | 'Fan' | 'Auto';

export interface ACState {
  isOn: boolean;
  temperature: number; // 16 to 30 C
  mode: ACMode;
  fanSpeed: 'Low' | 'Med' | 'High' | 'Auto';
  powerConsumptionWatts: number; // 0 to 1800W
}

export type LightColor = 'Warm' | 'Daylight' | 'Cool White' | 'Ambient RGB';

export interface LightState {
  isOn: boolean;
  brightness: number; // 0 to 100%
  color: LightColor;
  powerConsumptionWatts: number; // 0 to 15W
}

export interface TVState {
  isOn: boolean;
  volume: number; // 0 to 100
  channel: number; // 1 to 99
  channelName: string;
  powerConsumptionWatts: number; // 0 to 120W
}

export interface ApplianceStates {
  fan: FanState;
  ac: ACState;
  light: LightState;
  tv: TVState;
}

export interface ApplianceSummaryStats {
  totalAppliances: number;
  activeAppliances: number;
  totalEnergyKw: number;
  totalGestureCommands: number;
  cameraStatus: 'Active' | 'Stopped' | 'Permission Denied' | 'Demo Mode';
}

export interface SystemHealth {
  camera: 'Connected' | 'Disconnected' | 'Warning';
  gestureAI: 'Running' | 'Idle' | 'Error';
  handTracking: 'Active' | 'Searching' | 'Inactive';
  dashboard: 'Online';
  simulationEngine: 'Running' | 'Paused';
}
