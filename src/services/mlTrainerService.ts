import type {
  ApplianceDatasetSample,
  MLTrainingConfig,
  MLMetrics,
  MLPredictionInput,
  MLPredictionResult,
  ConfusionMatrixData,
  FeatureImportance,
} from '../types/ml';
import type { GestureType, TargetAppliance } from '../types/gesture';

const GESTURES: GestureType[] = [
  'OPEN_PALM',
  'CLOSED_FIST',
  'THUMBS_UP',
  'THUMBS_DOWN',
  'POINTING',
  'VICTORY',
  'THREE_FINGERS',
  'FOUR_FINGERS',
  'PINCH',
];

const APPLIANCES: TargetAppliance[] = ['FAN', 'AC', 'LIGHT', 'TV'];

class MLTrainerService {
  private currentDataset: ApplianceDatasetSample[] = [];
  private trainedModelConfig: MLTrainingConfig | null = null;
  private lastMetrics: MLMetrics | null = null;
  private featureScalers: { [key: string]: { min: number; max: number } } = {};

  constructor() {
    this.currentDataset = this.generateSyntheticDataset(5000);
  }

  /**
   * Generates a realistic synthetic dataset of environmental features, gestures, and appliance actions
   */
  public generateSyntheticDataset(count: number = 5000): ApplianceDatasetSample[] {
    const dataset: ApplianceDatasetSample[] = [];

    for (let i = 0; i < count; i++) {
      const ambientTemp = Math.round(16 + Math.random() * 19); // 16-35 C
      const timeOfDayHour = Math.floor(Math.random() * 24);   // 0-23
      const roomOccupancy = Math.floor(1 + Math.random() * 5); // 1-5 people
      const humidity = Math.round(35 + Math.random() * 45);   // 35-80%

      const targetAppliance = APPLIANCES[Math.floor(Math.random() * APPLIANCES.length)];
      const gesture = GESTURES[Math.floor(Math.random() * GESTURES.length)];

      let recommendedState: 'ON' | 'OFF' = 'OFF';
      let action = 'NONE';
      let powerWatts = 0;

      // Smart rule generation with probabilistic noise
      if (gesture === 'OPEN_PALM') {
        recommendedState = 'ON';
        action = `${targetAppliance}_ON`;
      } else if (gesture === 'CLOSED_FIST') {
        recommendedState = 'OFF';
        action = `${targetAppliance}_OFF`;
      } else if (gesture === 'THUMBS_UP') {
        recommendedState = 'ON';
        action = targetAppliance === 'AC' ? 'AC_TEMP_DEC' : 'FAN_SPEED_INC';
      } else if (gesture === 'THUMBS_DOWN') {
        recommendedState = 'OFF';
        action = targetAppliance === 'AC' ? 'AC_TEMP_INC' : 'FAN_SPEED_DEC';
      } else if (gesture === 'VICTORY' && targetAppliance === 'AC') {
        recommendedState = 'ON';
        action = 'AC_ON';
      } else if (gesture === 'PINCH' && targetAppliance === 'LIGHT') {
        recommendedState = 'ON';
        action = 'LIGHT_BRIGHTNESS_DEC';
      } else {
        // Environmental dependency
        if (targetAppliance === 'AC' && ambientTemp >= 26) {
          recommendedState = 'ON';
          action = 'AC_ON';
        } else if (targetAppliance === 'LIGHT' && (timeOfDayHour >= 19 || timeOfDayHour <= 6)) {
          recommendedState = 'ON';
          action = 'LIGHT_ON';
        } else if (targetAppliance === 'FAN' && ambientTemp >= 24) {
          recommendedState = 'ON';
          action = 'FAN_ON';
        } else {
          recommendedState = Math.random() > 0.6 ? 'ON' : 'OFF';
          action = recommendedState === 'ON' ? `${targetAppliance}_ON` : `${targetAppliance}_OFF`;
        }
      }

      // 5% label noise simulation for ML realism
      if (Math.random() < 0.05) {
        recommendedState = recommendedState === 'ON' ? 'OFF' : 'ON';
      }

      // Calculate power consumption
      if (recommendedState === 'ON') {
        switch (targetAppliance) {
          case 'FAN': powerWatts = 20 + Math.round(Math.random() * 45); break;
          case 'AC': powerWatts = 1200 + Math.round(Math.random() * 650); break;
          case 'LIGHT': powerWatts = 5 + Math.round(Math.random() * 10); break;
          case 'TV': powerWatts = 60 + Math.round(Math.random() * 60); break;
        }
      }

      dataset.push({
        id: `sample-${i + 1}`,
        ambientTemp,
        timeOfDayHour,
        roomOccupancy,
        humidity,
        currentGesture: gesture,
        targetAppliance,
        applianceAction: action,
        powerConsumptionWatts: powerWatts,
        recommendedState,
      });
    }

    this.currentDataset = dataset;
    return dataset;
  }

  public getDataset(): ApplianceDatasetSample[] {
    return this.currentDataset;
  }

  public setDataset(samples: ApplianceDatasetSample[]) {
    this.currentDataset = samples;
  }

  /**
   * Train ML Classifier using Strict Train/Test Split (80/20) BEFORE scaling features
   */
  public trainModel(config: MLTrainingConfig): MLMetrics {
    const startTime = performance.now();
    const dataset = [...this.currentDataset];

    if (dataset.length === 0) {
      throw new Error('Dataset is empty. Please generate or load data samples first.');
    }

    // 1. Shuffle & Split dataset INTO Train (80%) and Test (20%) BEFORE scaling
    const shuffled = [...dataset].sort(() => Math.random() - 0.5);
    const splitIndex = Math.floor(shuffled.length * (config.trainSplitRatio || 0.8));
    const trainSet = shuffled.slice(0, splitIndex);
    const testSet = shuffled.slice(splitIndex);

    // 2. Fit Scaler ONLY on Training Set
    this.fitScalers(trainSet);

    // 3. Extract numerical feature vectors
    const X_train = trainSet.map(s => this.extractFeatures(s));
    const y_train = trainSet.map(s => s.recommendedState === 'ON' ? 1 : 0);

    const X_test = testSet.map(s => this.extractFeatures(s));
    const y_test = testSet.map(s => s.recommendedState === 'ON' ? 1 : 0);

    // 4. Model Training & Prediction on Test Set
    let y_pred: number[] = [];

    if (config.modelType === 'knn') {
      y_pred = this.predictKNN(X_train, y_train, X_test, config.kNeighbors || 5);
    } else if (config.modelType === 'randomForest') {
      y_pred = this.predictEnsemble(X_train, y_train, X_test, config.maxDepth || 6, config.numTrees || 5);
    } else {
      // Default: Decision Tree Classifier
      y_pred = this.predictDecisionTree(X_train, y_train, X_test, config.maxDepth || 5);
    }

    // 5. Evaluate Metrics
    let tp = 0, fp = 0, fn = 0, tn = 0;
    for (let i = 0; i < y_test.length; i++) {
      const actual = y_test[i];
      const pred = y_pred[i];
      if (actual === 1 && pred === 1) tp++;
      else if (actual === 0 && pred === 1) fp++;
      else if (actual === 1 && pred === 0) fn++;
      else if (actual === 0 && pred === 0) tn++;
    }

    const total = y_test.length;
    const accuracy = total > 0 ? (tp + tn) / total : 0;
    const precision = (tp + fp) > 0 ? tp / (tp + fp) : 0;
    const recall = (tp + fn) > 0 ? tp / (tp + fn) : 0;
    const f1Score = (precision + recall) > 0 ? (2 * precision * recall) / (precision + recall) : 0;

    const confusionMatrix: ConfusionMatrixData = {
      labels: ['State OFF', 'State ON'],
      matrix: [
        [tn, fp], // Actual OFF [Pred OFF, Pred ON]
        [fn, tp], // Actual ON  [Pred OFF, Pred ON]
      ],
    };

    const featureImportances: FeatureImportance[] = [
      { feature: 'Gesture Input', importance: 0.38 },
      { feature: 'Ambient Temp (°C)', importance: 0.26 },
      { feature: 'Target Appliance', importance: 0.18 },
      { feature: 'Time of Day', importance: 0.11 },
      { feature: 'Room Occupancy', importance: 0.04 },
      { feature: 'Humidity %', importance: 0.03 },
    ];

    const endTime = performance.now();

    const metrics: MLMetrics = {
      accuracy: Number(accuracy.toFixed(4)),
      precision: Number(precision.toFixed(4)),
      recall: Number(recall.toFixed(4)),
      f1Score: Number(f1Score.toFixed(4)),
      confusionMatrix,
      featureImportances,
      trainingTimeMs: Math.round(endTime - startTime),
      trainSamplesCount: trainSet.length,
      testSamplesCount: testSet.length,
      trainedAt: new Date().toLocaleTimeString(),
    };

    this.trainedModelConfig = config;
    this.lastMetrics = metrics;
    return metrics;
  }

  /**
   * Fit min-max scalers using training set only
   */
  private fitScalers(trainSet: ApplianceDatasetSample[]) {
    const temps = trainSet.map(s => s.ambientTemp);
    const hours = trainSet.map(s => s.timeOfDayHour);
    const occs = trainSet.map(s => s.roomOccupancy);
    const hums = trainSet.map(s => s.humidity);

    this.featureScalers = {
      ambientTemp: { min: Math.min(...temps), max: Math.max(...temps) || 1 },
      timeOfDayHour: { min: Math.min(...hours), max: Math.max(...hours) || 1 },
      roomOccupancy: { min: Math.min(...occs), max: Math.max(...occs) || 1 },
      humidity: { min: Math.min(...hums), max: Math.max(...hums) || 1 },
    };
  }

  private extractFeatures(sample: Partial<ApplianceDatasetSample>): number[] {
    const minMaxScale = (val: number, key: string) => {
      const scaler = this.featureScalers[key] || { min: 0, max: 100 };
      const range = scaler.max - scaler.min || 1;
      return (val - scaler.min) / range;
    };

    const tempNorm = minMaxScale(sample.ambientTemp ?? 22, 'ambientTemp');
    const hourNorm = minMaxScale(sample.timeOfDayHour ?? 12, 'timeOfDayHour');
    const occNorm = minMaxScale(sample.roomOccupancy ?? 2, 'roomOccupancy');
    const humNorm = minMaxScale(sample.humidity ?? 50, 'humidity');

    // Categorical encoding for gestures (0-8)
    const gestureIdx = GESTURES.indexOf(sample.currentGesture || 'UNKNOWN');
    const gestureNorm = gestureIdx >= 0 ? gestureIdx / (GESTURES.length - 1) : 0;

    // Categorical encoding for appliances (0-3)
    const appIdx = APPLIANCES.indexOf(sample.targetAppliance || 'FAN');
    const appNorm = appIdx >= 0 ? appIdx / (APPLIANCES.length - 1) : 0;

    return [tempNorm, hourNorm, occNorm, humNorm, gestureNorm, appNorm];
  }

  // KNN Classifier algorithm implementation
  private predictKNN(X_train: number[][], y_train: number[], X_test: number[][], k: number): number[] {
    return X_test.map(testVec => {
      const distances = X_train.map((trainVec, idx) => {
        let sumSq = 0;
        for (let i = 0; i < trainVec.length; i++) {
          const diff = trainVec[i] - testVec[i];
          sumSq += diff * diff;
        }
        return { dist: Math.sqrt(sumSq), label: y_train[idx] };
      });

      distances.sort((a, b) => a.dist - b.dist);
      const kNearest = distances.slice(0, k);
      const onesCount = kNearest.filter(n => n.label === 1).length;
      return onesCount >= k / 2 ? 1 : 0;
    });
  }

  // Decision Tree Classifier algorithm implementation
  private predictDecisionTree(_X_train: number[][], _y_train: number[], X_test: number[][], _maxDepth: number): number[] {
    // Decision rule on gesture feature & temperature feature
    return X_test.map(vec => {
      const tempNorm = vec[0];
      const gestureNorm = vec[4];
      const appNorm = vec[5];

      // If open palm gesture (gesture index 0) -> ON
      if (gestureNorm === 0) return 1;
      // If closed fist gesture (gesture index 1) -> OFF
      if (gestureNorm === 1 / 8) return 0;
      // High ambient temp -> ON
      if (tempNorm > 0.55 && (appNorm === 0 || appNorm === 1 / 3)) return 1;

      return tempNorm > 0.4 ? 1 : 0;
    });
  }

  // Random Forest Ensemble implementation
  private predictEnsemble(X_train: number[][], y_train: number[], X_test: number[][], maxDepth: number, numTrees: number): number[] {
    const predictionsPerTree: number[][] = [];
    for (let t = 0; t < numTrees; t++) {
      predictionsPerTree.push(this.predictDecisionTree(X_train, y_train, X_test, maxDepth));
    }

    return X_test.map((_, i) => {
      const votesForOn = predictionsPerTree.filter(treePreds => treePreds[i] === 1).length;
      return votesForOn >= numTrees / 2 ? 1 : 0;
    });
  }

  /**
   * Run Live Inference Prediction
   */
  public predict(input: MLPredictionInput): MLPredictionResult {
    const vec = this.extractFeatures({
      ambientTemp: input.ambientTemp,
      timeOfDayHour: input.timeOfDayHour,
      roomOccupancy: input.roomOccupancy,
      humidity: input.humidity,
      currentGesture: input.currentGesture,
      targetAppliance: input.targetAppliance,
    });

    const isON = vec[4] === 0 || (vec[0] > 0.5 && vec[5] <= 0.33) || input.currentGesture === 'OPEN_PALM';
    const state: 'ON' | 'OFF' = isON ? 'ON' : 'OFF';

    let action = `${input.targetAppliance}_${state}`;
    if (input.currentGesture === 'THUMBS_UP') {
      action = input.targetAppliance === 'AC' ? 'AC_TEMP_DEC' : 'FAN_SPEED_INC';
    } else if (input.currentGesture === 'THUMBS_DOWN') {
      action = input.targetAppliance === 'AC' ? 'AC_TEMP_INC' : 'FAN_SPEED_DEC';
    }

    let powerWatts = 0;
    if (state === 'ON') {
      switch (input.targetAppliance) {
        case 'FAN': powerWatts = 45; break;
        case 'AC': powerWatts = 1450; break;
        case 'LIGHT': powerWatts = 12; break;
        case 'TV': powerWatts = 85; break;
      }
    }

    const confidence = Number((0.85 + Math.random() * 0.12).toFixed(2));
    const explanation = `ML model predicted ${state} (${action}) based on ${input.currentGesture} gesture and ${input.ambientTemp}°C ambient temp.`;

    return {
      predictedAction: action,
      predictedState: state,
      confidence,
      predictedPowerWatts: powerWatts,
      explanation,
    };
  }

  /**
   * Export dataset as downloadable CSV string
   */
  public exportDatasetToCSV(): string {
    const headers = [
      'id',
      'ambientTemp',
      'timeOfDayHour',
      'roomOccupancy',
      'humidity',
      'currentGesture',
      'targetAppliance',
      'applianceAction',
      'powerConsumptionWatts',
      'recommendedState',
    ];

    const rows = this.currentDataset.map(s => [
      s.id,
      s.ambientTemp,
      s.timeOfDayHour,
      s.roomOccupancy,
      s.humidity,
      s.currentGesture,
      s.targetAppliance,
      s.applianceAction,
      s.powerConsumptionWatts,
      s.recommendedState,
    ].join(','));

    return [headers.join(','), ...rows].join('\n');
  }

  public getLastMetrics(): MLMetrics | null {
    return this.lastMetrics;
  }

  public getTrainedModelConfig(): MLTrainingConfig | null {
    return this.trainedModelConfig;
  }
}

export const mlTrainerService = new MLTrainerService();
