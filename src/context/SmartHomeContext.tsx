import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { ApplianceStates, ApplianceSummaryStats, SystemHealth } from '../types/appliance';
import type { GestureType, GestureMapping, CommandLogEntry, TargetAppliance, GestureActionType } from '../types/gesture';
import type { CameraSettings, SystemSettings } from '../types/settings';
import { storageService } from '../services/storageService';
import { GESTURE_METADATA } from '../services/gestureClassifier';
import { audioService } from '../services/audioService';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  gesture: GestureType;
  confidence: number;
  type: 'success' | 'info' | 'warning';
  timestamp: number;
}

export type PageView = 'dashboard' | 'gestureControl' | 'appliances' | 'analytics' | 'settings' | 'mlStudio';

interface SmartHomeContextType {
  // Navigation
  activeTab: PageView;
  setActiveTab: (tab: PageView) => void;
  showLandingModal: boolean;
  setShowLandingModal: (show: boolean) => void;

  // Appliances
  appliances: ApplianceStates;
  setAppliances: React.Dispatch<React.SetStateAction<ApplianceStates>>;
  updateFanSpeed: (delta: number) => void;
  updateACTemp: (delta: number) => void;
  cycleACMode: () => void;
  toggleAppliance: (target: 'fan' | 'ac' | 'light' | 'tv', forcedState?: boolean) => void;

  // Mappings & Logs
  mappings: GestureMapping[];
  updateMapping: (id: string, updated: Partial<GestureMapping>) => void;
  addMapping: (mapping: GestureMapping) => void;
  commandLogs: CommandLogEntry[];
  clearCommandLogs: () => void;

  // Settings
  cameraSettings: CameraSettings;
  updateCameraSettings: (settings: Partial<CameraSettings>) => void;
  systemSettings: SystemSettings;
  updateSystemSettings: (settings: Partial<SystemSettings>) => void;

  // Detection & Camera Live State
  cameraActive: boolean;
  setCameraActive: (active: boolean) => void;
  currentGesture: GestureType;
  currentConfidence: number;
  handCount: number;
  fps: number;
  setFps: (fps: number) => void;
  processingStatus: string;
  handDetected: boolean;
  stabilityProgress: number;

  // Demo Mode
  isDemoMode: boolean;
  startDemo: () => void;
  stopDemo: () => void;
  triggerSimulatedGesture: (gesture: GestureType, customConfidence?: number) => void;

  // Manual Frame Capture / Action Trigger
  lastExecutedAction: string | null;

  // Notifications
  notifications: NotificationItem[];
  dismissNotification: (id: string) => void;

  // Overview & Health
  summaryStats: ApplianceSummaryStats;
  systemHealth: SystemHealth;

  // Gesture Processing Entry Point
  processGestureDetection: (gesture: GestureType, confidence: number, landmarksAvailable?: boolean) => void;
}

const SmartHomeContext = createContext<SmartHomeContextType | undefined>(undefined);

export const SmartHomeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation
  const [activeTab, setActiveTab] = useState<PageView>('dashboard');
  const [showLandingModal, setShowLandingModal] = useState<boolean>(true);

  // States
  const [appliances, setAppliances] = useState<ApplianceStates>(() => storageService.getAppliances());
  const [mappings, setMappings] = useState<GestureMapping[]>(() => storageService.getMappings());
  const [commandLogs, setCommandLogs] = useState<CommandLogEntry[]>(() => storageService.getCommandLogs());
  const [cameraSettings, setCameraSettings] = useState<CameraSettings>(() => storageService.getCameraSettings());
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(() => storageService.getSystemSettings());

  // Real-time Detection
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [currentGesture, setCurrentGesture] = useState<GestureType>('UNKNOWN');
  const [currentConfidence, setCurrentConfidence] = useState<number>(0);
  const [handCount, setHandCount] = useState<number>(0);
  const [fps, setFps] = useState<number>(0);
  const [processingStatus, setProcessingStatus] = useState<string>('System Ready');
  const [handDetected, setHandDetected] = useState<boolean>(false);
  const [stabilityProgress, setStabilityProgress] = useState<number>(0);
  const [lastExecutedAction, setLastExecutedAction] = useState<string | null>(null);

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Demo Mode
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const demoIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Debounce & Cooldown tracking refs
  const gestureHoldStartRef = useRef<{ gesture: GestureType; startTime: number } | null>(null);
  const lastActionExecutionTimeRef = useRef<number>(0);

  // Save changes to local storage
  useEffect(() => { storageService.saveAppliances(appliances); }, [appliances]);
  useEffect(() => { storageService.saveMappings(mappings); }, [mappings]);
  useEffect(() => { storageService.saveCommandLogs(commandLogs); }, [commandLogs]);
  useEffect(() => { storageService.saveCameraSettings(cameraSettings); }, [cameraSettings]);
  useEffect(() => { storageService.saveSystemSettings(systemSettings); }, [systemSettings]);

  // Notifications auto-dismiss
  useEffect(() => {
    if (notifications.length === 0) return;
    const timer = setTimeout(() => {
      setNotifications(prev => prev.filter(n => Date.now() - n.timestamp < 4000));
    }, 1000);
    return () => clearTimeout(timer);
  }, [notifications]);

  // Helper notification pusher
  const pushNotification = useCallback((title: string, message: string, gesture: GestureType, confidence: number, type: 'success' | 'info' | 'warning' = 'success') => {
    if (!systemSettings.enableNotifications) return;
    const newItem: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      title,
      message,
      gesture,
      confidence,
      type,
      timestamp: Date.now(),
    };
    setNotifications(prev => [newItem, ...prev].slice(0, 5));
  }, [systemSettings.enableNotifications]);

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Appliance Control Handlers
  const updateFanSpeed = useCallback((delta: number) => {
    setAppliances(prev => {
      const newSpeed = Math.min(5, Math.max(1, prev.fan.speed + delta));
      const isOn = true;
      const rpm = isOn ? newSpeed * 300 : 0;
      const power = isOn ? 10 + newSpeed * 11 : 0;
      return {
        ...prev,
        fan: { isOn, speed: newSpeed, rpm, powerConsumptionWatts: power }
      };
    });
  }, []);

  const updateACTemp = useCallback((delta: number) => {
    setAppliances(prev => {
      const newTemp = Math.min(30, Math.max(16, prev.ac.temperature + delta));
      const isOn = true;
      return {
        ...prev,
        ac: {
          ...prev.ac,
          isOn,
          temperature: newTemp,
          powerConsumptionWatts: isOn ? 1450 : 0,
        }
      };
    });
  }, []);

  const cycleACMode = useCallback(() => {
    const modes: ('Cool' | 'Dry' | 'Fan' | 'Auto')[] = ['Cool', 'Dry', 'Fan', 'Auto'];
    setAppliances(prev => {
      const idx = modes.indexOf(prev.ac.mode);
      const nextMode = modes[(idx + 1) % modes.length];
      return {
        ...prev,
        ac: { ...prev.ac, mode: nextMode }
      };
    });
  }, []);

  const toggleAppliance = useCallback((target: 'fan' | 'ac' | 'light' | 'tv', forcedState?: boolean) => {
    setAppliances(prev => {
      switch (target) {
        case 'fan': {
          const isOn = forcedState !== undefined ? forcedState : !prev.fan.isOn;
          return {
            ...prev,
            fan: {
              ...prev.fan,
              isOn,
              rpm: isOn ? prev.fan.speed * 300 : 0,
              powerConsumptionWatts: isOn ? 10 + prev.fan.speed * 11 : 0,
            }
          };
        }
        case 'ac': {
          const isOn = forcedState !== undefined ? forcedState : !prev.ac.isOn;
          return {
            ...prev,
            ac: {
              ...prev.ac,
              isOn,
              powerConsumptionWatts: isOn ? 1450 : 0,
            }
          };
        }
        case 'light': {
          const isOn = forcedState !== undefined ? forcedState : !prev.light.isOn;
          return {
            ...prev,
            light: {
              ...prev.light,
              isOn,
              powerConsumptionWatts: isOn ? Math.round((prev.light.brightness / 100) * 15) : 0,
            }
          };
        }
        case 'tv': {
          const isOn = forcedState !== undefined ? forcedState : !prev.tv.isOn;
          return {
            ...prev,
            tv: {
              ...prev.tv,
              isOn,
              powerConsumptionWatts: isOn ? 85 : 0,
            }
          };
        }
        default:
          return prev;
      }
    });
  }, []);

  // Execute Action helper
  const executeGestureAction = useCallback((action: GestureActionType, gesture: GestureType, confidence: number) => {
    let actionDesc = 'Action executed';
    let targetApp: TargetAppliance = 'FAN';

    switch (action) {
      case 'FAN_ON':
        toggleAppliance('fan', true);
        actionDesc = 'Turn Fan ON';
        targetApp = 'FAN';
        break;
      case 'FAN_OFF':
        toggleAppliance('fan', false);
        actionDesc = 'Turn Fan OFF';
        targetApp = 'FAN';
        break;
      case 'FAN_SPEED_INC':
        updateFanSpeed(1);
        actionDesc = 'Increase Fan Speed (+1)';
        targetApp = 'FAN';
        break;
      case 'FAN_SPEED_DEC':
        updateFanSpeed(-1);
        actionDesc = 'Decrease Fan Speed (-1)';
        targetApp = 'FAN';
        break;
      case 'AC_ON':
        toggleAppliance('ac', true);
        actionDesc = 'Turn Air Conditioner ON';
        targetApp = 'AC';
        break;
      case 'AC_OFF':
        toggleAppliance('ac', false);
        actionDesc = 'Turn Air Conditioner OFF';
        targetApp = 'AC';
        break;
      case 'AC_TEMP_INC':
        updateACTemp(1);
        actionDesc = 'Increase AC Temp (+1°C)';
        targetApp = 'AC';
        break;
      case 'AC_TEMP_DEC':
        updateACTemp(-1);
        actionDesc = 'Decrease AC Temp (-1°C)';
        targetApp = 'AC';
        break;
      case 'AC_MODE_CYCLE':
        cycleACMode();
        actionDesc = 'Cycle AC Mode';
        targetApp = 'AC';
        break;
      case 'LIGHT_ON':
        toggleAppliance('light', true);
        actionDesc = 'Turn Smart Light ON';
        targetApp = 'LIGHT';
        break;
      case 'LIGHT_OFF':
        toggleAppliance('light', false);
        actionDesc = 'Turn Smart Light OFF';
        targetApp = 'LIGHT';
        break;
      case 'LIGHT_BRIGHTNESS_INC':
        setAppliances(prev => ({
          ...prev,
          light: { ...prev.light, brightness: Math.min(100, prev.light.brightness + 20), isOn: true }
        }));
        actionDesc = 'Increase Brightness (+20%)';
        targetApp = 'LIGHT';
        break;
      case 'LIGHT_BRIGHTNESS_DEC':
        setAppliances(prev => ({
          ...prev,
          light: { ...prev.light, brightness: Math.max(10, prev.light.brightness - 20) }
        }));
        actionDesc = 'Decrease Brightness (-20%)';
        targetApp = 'LIGHT';
        break;
      case 'TV_ON':
        toggleAppliance('tv', true);
        actionDesc = 'Turn Smart TV ON';
        targetApp = 'TV';
        break;
      case 'TV_OFF':
        toggleAppliance('tv', false);
        actionDesc = 'Turn Smart TV OFF';
        targetApp = 'TV';
        break;
      case 'TV_VOL_INC':
        setAppliances(prev => ({
          ...prev,
          tv: { ...prev.tv, volume: Math.min(100, prev.tv.volume + 10) }
        }));
        actionDesc = 'Increase TV Volume (+10)';
        targetApp = 'TV';
        break;
      case 'TV_VOL_DEC':
        setAppliances(prev => ({
          ...prev,
          tv: { ...prev.tv, volume: Math.max(0, prev.tv.volume - 10) }
        }));
        actionDesc = 'Decrease TV Volume (-10)';
        targetApp = 'TV';
        break;
      case 'TV_CHANNEL_NEXT':
        setAppliances(prev => ({
          ...prev,
          tv: { ...prev.tv, channel: (prev.tv.channel % 20) + 1 }
        }));
        actionDesc = 'Switch TV Channel';
        targetApp = 'TV';
        break;
      default:
        actionDesc = 'Gesture Recognized';
        break;
    }

    setLastExecutedAction(actionDesc);

    // Audio & Toast Feedback
    if (systemSettings.enableAudioFeedback) {
      audioService.playSuccessBeep();
    }
    pushNotification(
      'Gesture Command Recognized',
      `${actionDesc} (Conf: ${Math.round(confidence * 100)}%)`,
      gesture,
      confidence,
      'success'
    );

    // Append to Command Log
    const newLog: CommandLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      gesture,
      gestureName: GESTURE_METADATA[gesture]?.name || gesture,
      appliance: targetApp,
      action: actionDesc,
      confidence: Math.round(confidence * 100) / 100,
    };

    setCommandLogs(prev => [newLog, ...prev].slice(0, 100));
  }, [cycleACMode, pushNotification, systemSettings.enableAudioFeedback, toggleAppliance, updateACTemp, updateFanSpeed]);

  // Core Processing Pipeline
  const processGestureDetection = useCallback((gesture: GestureType, confidence: number, landmarksAvailable: boolean = true) => {
    setCurrentGesture(gesture);
    setCurrentConfidence(confidence);
    setHandDetected(landmarksAvailable && gesture !== 'UNKNOWN');
    setHandCount(landmarksAvailable && gesture !== 'UNKNOWN' ? 1 : 0);

    if (gesture === 'UNKNOWN' || !landmarksAvailable) {
      setProcessingStatus('Searching for Hand Gestures...');
      setStabilityProgress(0);
      gestureHoldStartRef.current = null;
      return;
    }

    // Find configured mapping for this gesture
    const matchedMapping = mappings.find(m => m.gesture === gesture && m.enabled);
    if (!matchedMapping) {
      setProcessingStatus(`Detected: ${GESTURE_METADATA[gesture]?.name || gesture} (Unmapped)`);
      setStabilityProgress(0);
      return;
    }

    if (confidence < matchedMapping.confidenceThreshold) {
      setProcessingStatus(`Low Confidence (${Math.round(confidence * 100)}% < ${Math.round(matchedMapping.confidenceThreshold * 100)}%)`);
      setStabilityProgress(0);
      return;
    }

    // Cooldown check
    const now = Date.now();
    if (now - lastActionExecutionTimeRef.current < systemSettings.gestureCooldownMs) {
      const remainingSec = ((systemSettings.gestureCooldownMs - (now - lastActionExecutionTimeRef.current)) / 1000).toFixed(1);
      setProcessingStatus(`Cooldown active (${remainingSec}s)...`);
      return;
    }

    // Stability hold progress check
    if (!gestureHoldStartRef.current || gestureHoldStartRef.current.gesture !== gesture) {
      gestureHoldStartRef.current = { gesture, startTime: now };
      setStabilityProgress(10);
      setProcessingStatus(`Hold ${GESTURE_METADATA[gesture]?.name}...`);
      return;
    }

    const elapsed = now - gestureHoldStartRef.current.startTime;
    const progress = Math.min(100, Math.round((elapsed / systemSettings.gestureHoldStabilityMs) * 100));
    setStabilityProgress(progress);
    setProcessingStatus(`Holding ${GESTURE_METADATA[gesture]?.name} (${progress}%)`);

    if (elapsed >= systemSettings.gestureHoldStabilityMs) {
      // Execute command!
      lastActionExecutionTimeRef.current = now;
      gestureHoldStartRef.current = null;
      setStabilityProgress(100);
      executeGestureAction(matchedMapping.action, gesture, confidence);
    }
  }, [executeGestureAction, mappings, systemSettings.gestureCooldownMs, systemSettings.gestureHoldStabilityMs]);

  // Demo Trigger Button
  const triggerSimulatedGesture = useCallback((gesture: GestureType, customConfidence: number = 0.94) => {
    setHandDetected(true);
    setHandCount(1);
    setCurrentGesture(gesture);
    setCurrentConfidence(customConfidence);
    setProcessingStatus(`Demo Trigger: ${GESTURE_METADATA[gesture]?.name}`);

    // Instantly execute command for demo buttons
    const matchedMapping = mappings.find(m => m.gesture === gesture && m.enabled);
    if (matchedMapping) {
      executeGestureAction(matchedMapping.action, gesture, customConfidence);
    } else {
      if (systemSettings.enableAudioFeedback) audioService.playWarningBeep();
      pushNotification('Unmapped Gesture', `${GESTURE_METADATA[gesture]?.name} has no assigned action`, gesture, customConfidence, 'warning');
    }
  }, [executeGestureAction, mappings, pushNotification, systemSettings.enableAudioFeedback]);

  // Demo Mode Auto-Runner
  const startDemo = useCallback(() => {
    setIsDemoMode(true);
    setCameraActive(true);
    pushNotification('Demo Mode Activated', 'Auto-simulating hand gestures for demonstration', 'OPEN_PALM', 0.95, 'info');

    const demoSequence: GestureType[] = ['OPEN_PALM', 'THUMBS_UP', 'THUMBS_UP', 'VICTORY', 'PINCH', 'THREE_FINGERS', 'FOUR_FINGERS', 'POINTING', 'CLOSED_FIST'];
    let seqIdx = 0;

    if (demoIntervalRef.current) clearInterval(demoIntervalRef.current);

    demoIntervalRef.current = setInterval(() => {
      const g = demoSequence[seqIdx % demoSequence.length];
      seqIdx++;
      triggerSimulatedGesture(g, 0.90 + Math.random() * 0.08);
    }, systemSettings.demoModeSpeedMs);
  }, [pushNotification, systemSettings.demoModeSpeedMs, triggerSimulatedGesture]);

  const stopDemo = useCallback(() => {
    setIsDemoMode(false);
    if (demoIntervalRef.current) {
      clearInterval(demoIntervalRef.current);
      demoIntervalRef.current = null;
    }
    setProcessingStatus('Demo Stopped');
    pushNotification('Demo Mode Stopped', 'Switched back to manual/webcam mode', 'CLOSED_FIST', 0, 'info');
  }, [pushNotification]);

  // Update Mappings
  const updateMapping = (id: string, updated: Partial<GestureMapping>) => {
    setMappings(prev => prev.map(m => m.id === id ? { ...m, ...updated } : m));
  };

  const addMapping = (newMap: GestureMapping) => {
    setMappings(prev => [...prev, newMap]);
  };

  const clearCommandLogs = () => {
    setCommandLogs([]);
  };

  const updateCameraSettings = (newSet: Partial<CameraSettings>) => {
    setCameraSettings(prev => ({ ...prev, ...newSet }));
  };

  const updateSystemSettings = (newSet: Partial<SystemSettings>) => {
    setSystemSettings(prev => ({ ...prev, ...newSet }));
  };

  // Compute Summary Statistics
  const activeCount = [appliances.fan.isOn, appliances.ac.isOn, appliances.light.isOn, appliances.tv.isOn].filter(Boolean).length;
  const totalWatts = (appliances.fan.isOn ? appliances.fan.powerConsumptionWatts : 0) +
                     (appliances.ac.isOn ? appliances.ac.powerConsumptionWatts : 0) +
                     (appliances.light.isOn ? appliances.light.powerConsumptionWatts : 0) +
                     (appliances.tv.isOn ? appliances.tv.powerConsumptionWatts : 0);
  const totalKw = Number((totalWatts / 1000).toFixed(2));

  const summaryStats: ApplianceSummaryStats = {
    totalAppliances: 4,
    activeAppliances: activeCount,
    totalEnergyKw: totalKw,
    totalGestureCommands: commandLogs.length,
    cameraStatus: isDemoMode ? 'Demo Mode' : cameraActive ? 'Active' : 'Stopped',
  };

  const systemHealth: SystemHealth = {
    camera: isDemoMode ? 'Connected' : cameraActive ? 'Connected' : 'Disconnected',
    gestureAI: isDemoMode ? 'Running' : cameraActive ? 'Running' : 'Idle',
    handTracking: handDetected ? 'Active' : cameraActive ? 'Searching' : 'Inactive',
    dashboard: 'Online',
    simulationEngine: 'Running',
  };

  return (
    <SmartHomeContext.Provider
      value={{
        activeTab,
        setActiveTab,
        showLandingModal,
        setShowLandingModal,
        appliances,
        setAppliances,
        updateFanSpeed,
        updateACTemp,
        cycleACMode,
        toggleAppliance,
        mappings,
        updateMapping,
        addMapping,
        commandLogs,
        clearCommandLogs,
        cameraSettings,
        updateCameraSettings,
        systemSettings,
        updateSystemSettings,
        cameraActive,
        setCameraActive,
        currentGesture,
        currentConfidence,
        handCount,
        fps,
        setFps,
        processingStatus,
        handDetected,
        stabilityProgress,
        isDemoMode,
        startDemo,
        stopDemo,
        triggerSimulatedGesture,
        lastExecutedAction,
        notifications,
        dismissNotification,
        summaryStats,
        systemHealth,
        processGestureDetection,
      }}
    >
      {children}
    </SmartHomeContext.Provider>
  );
};

export const useSmartHome = () => {
  const ctx = useContext(SmartHomeContext);
  if (!ctx) {
    throw new Error('useSmartHome must be used within a SmartHomeProvider');
  }
  return ctx;
};
