export type GestureType =
  | 'OPEN_PALM'
  | 'CLOSED_FIST'
  | 'THUMBS_UP'
  | 'THUMBS_DOWN'
  | 'POINTING'
  | 'VICTORY'
  | 'THREE_FINGERS'
  | 'FOUR_FINGERS'
  | 'PINCH'
  | 'UNKNOWN';

export type TargetAppliance = 'FAN' | 'AC' | 'LIGHT' | 'TV' | 'ALL' | 'NONE';

export type GestureActionType =
  | 'FAN_ON'
  | 'FAN_OFF'
  | 'FAN_SPEED_INC'
  | 'FAN_SPEED_DEC'
  | 'AC_ON'
  | 'AC_OFF'
  | 'AC_TEMP_INC'
  | 'AC_TEMP_DEC'
  | 'AC_MODE_CYCLE'
  | 'LIGHT_ON'
  | 'LIGHT_OFF'
  | 'LIGHT_BRIGHTNESS_INC'
  | 'LIGHT_BRIGHTNESS_DEC'
  | 'TV_ON'
  | 'TV_OFF'
  | 'TV_VOL_INC'
  | 'TV_VOL_DEC'
  | 'TV_CHANNEL_NEXT'
  | 'SELECT_APPLIANCE'
  | 'NONE';

export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export interface GestureMapping {
  id: string;
  gesture: GestureType;
  name: string;
  description: string;
  targetAppliance: TargetAppliance;
  action: GestureActionType;
  actionLabel: string;
  confidenceThreshold: number; // e.g., 0.70
  enabled: boolean;
}

export interface GestureDetectionResult {
  gesture: GestureType;
  confidence: number;
  handCount: number;
  landmarks?: Landmark[];
  handType?: 'Left' | 'Right';
}

export interface CommandLogEntry {
  id: string;
  timestamp: string;
  gesture: GestureType;
  gestureName: string;
  appliance: TargetAppliance;
  action: string;
  confidence: number;
}
