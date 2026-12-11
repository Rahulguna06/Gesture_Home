import type { GestureType, TargetAppliance } from './gesture';

export interface ApplianceDatasetSample {
  id: string;
  ambientTemp: number;         // 16 to 35 C
  timeOfDayHour: number;       // 0 to 23
  roomOccupancy: number;       // 1 to 6 people
  humidity: number;            // 30 to 80 %
  currentGesture: GestureType; // e.g. OPEN_PALM, CLOSED_FIST
  targetAppliance: TargetAppliance; // FAN, AC, LIGHT, TV
  applianceAction: string;     // e.g. FAN_ON, FAN_OFF
  powerConsumptionWatts: number;
  recommendedState: 'ON' | 'OFF';
}

export type MLModelType = 'decisionTree' | 'knn' | 'randomForest';

export interface MLTrainingConfig {
  modelType: MLModelType;
  trainSplitRatio: number; // e.g. 0.8 (80% train, 20% test)
  maxDepth: number;        // For decision tree / random forest
  kNeighbors: number;      // For KNN
  numTrees?: number;       // For Ensemble
}

export interface ConfusionMatrixData {
  labels: string[];
  matrix: number[][]; // [row=actual][col=predicted]
}

export interface FeatureImportance {
  feature: string;
  importance: number; // 0 to 1
}

export interface MLMetrics {
  accuracy: number;        // 0 to 1
  precision: number;       // 0 to 1
  recall: number;          // 0 to 1
  f1Score: number;         // 0 to 1
  confusionMatrix: ConfusionMatrixData;
  featureImportances: FeatureImportance[];
  trainingTimeMs: number;
  trainSamplesCount: number;
  testSamplesCount: number;
  trainedAt: string;
}

export interface MLPredictionInput {
  ambientTemp: number;
  timeOfDayHour: number;
  roomOccupancy: number;
  humidity: number;
  currentGesture: GestureType;
  targetAppliance: TargetAppliance;
}

export interface MLPredictionResult {
  predictedAction: string;
  predictedState: 'ON' | 'OFF';
  confidence: number;
  predictedPowerWatts: number;
  explanation: string;
}
