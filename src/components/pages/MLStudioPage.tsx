import React, { useState, useEffect } from 'react';
import { mlTrainerService } from '../../services/mlTrainerService';
import type {
  ApplianceDatasetSample,
  MLTrainingConfig,
  MLMetrics,
  MLPredictionInput,
  MLPredictionResult,
} from '../../types/ml';
import type { GestureType, TargetAppliance } from '../../types/gesture';
import {
  Brain,
  Database,
  Cpu,
  Download,
  Play,
  CheckCircle2,
  RefreshCw,
  Sliders,
  Layers,
  Sparkles,
  BarChart,
  Zap,
} from 'lucide-react';

export const MLStudioPage: React.FC = () => {
  const [dataset, setDataset] = useState<ApplianceDatasetSample[]>([]);
  const [datasetCount, setDatasetCount] = useState<number>(5000);
  const [config, setConfig] = useState<MLTrainingConfig>({
    modelType: 'decisionTree',
    trainSplitRatio: 0.8,
    maxDepth: 5,
    kNeighbors: 5,
    numTrees: 5,
  });

  const [metrics, setMetrics] = useState<MLMetrics | null>(null);
  const [isTraining, setIsTraining] = useState<boolean>(false);

  // Live Inference Bench state
  const [testInput, setTestInput] = useState<MLPredictionInput>({
    ambientTemp: 27,
    timeOfDayHour: 14,
    roomOccupancy: 3,
    humidity: 55,
    currentGesture: 'OPEN_PALM',
    targetAppliance: 'AC',
  });

  const [prediction, setPrediction] = useState<MLPredictionResult | null>(null);

  useEffect(() => {
    const data = mlTrainerService.getDataset();
    setDataset(data);
    // Initial training run
    try {
      const initialMetrics = mlTrainerService.trainModel(config);
      setMetrics(initialMetrics);
      setPrediction(mlTrainerService.predict(testInput));
    } catch {
      // Ignored
    }
  }, []);

  const handleGenerateDataset = () => {
    const newDataset = mlTrainerService.generateSyntheticDataset(datasetCount);
    setDataset([...newDataset]);
    if (config) {
      const m = mlTrainerService.trainModel(config);
      setMetrics(m);
    }
  };

  const handleTrainModel = () => {
    setIsTraining(true);
    setTimeout(() => {
      try {
        const m = mlTrainerService.trainModel(config);
        setMetrics(m);
        const p = mlTrainerService.predict(testInput);
        setPrediction(p);
      } catch (err: any) {
        alert(err.message || 'Failed to train model');
      } finally {
        setIsTraining(false);
      }
    }, 400);
  };

  const handleDownloadCSV = () => {
    const csvContent = mlTrainerService.exportDatasetToCSV();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `appliance_ml_dataset_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRunInference = () => {
    const res = mlTrainerService.predict(testInput);
    setPrediction(res);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="relative rounded-2xl glass-panel border border-slate-800 p-6 shadow-2xl overflow-hidden bg-gradient-to-r from-slate-900 via-slate-950 to-cyan-950">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Brain className="w-64 h-64 text-cyan-400" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                <Brain className="w-6 h-6 animate-pulse" />
              </span>
              <h1 className="text-2xl font-extrabold text-white tracking-tight">
                Appliance Machine Learning Studio
              </h1>
            </div>
            <p className="text-sm text-slate-400 mt-2 max-w-2xl">
              Generate training datasets, train classification & regression models (Decision Trees, KNN, Random Forests), evaluate performance metrics, and trigger automated smart appliance control.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleGenerateDataset}
              className="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition shadow-md"
            >
              <RefreshCw className="w-4 h-4 text-cyan-400" />
              <span>Regenerate Dataset</span>
            </button>

            <button
              onClick={handleDownloadCSV}
              className="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition shadow-lg shadow-cyan-500/20"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top 4 Metric Overview Cards */}
      {metrics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel p-4 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs font-mono text-slate-400">Model Accuracy</p>
              <h3 className="text-2xl font-extrabold text-emerald-400 mt-1">
                {(metrics.accuracy * 100).toFixed(1)}%
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Test dataset split</p>
            </div>
            <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>

          <div className="glass-panel p-4 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs font-mono text-slate-400">F1 Score</p>
              <h3 className="text-2xl font-extrabold text-cyan-400 mt-1">
                {(metrics.f1Score * 100).toFixed(1)}%
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Precision/Recall harmonic mean</p>
            </div>
            <div className="p-3 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <BarChart className="w-6 h-6" />
            </div>
          </div>

          <div className="glass-panel p-4 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs font-mono text-slate-400">Dataset Split</p>
              <h3 className="text-2xl font-extrabold text-slate-200 mt-1">
                {metrics.trainSamplesCount} / {metrics.testSamplesCount}
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Train / Test Samples</p>
            </div>
            <div className="p-3 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Database className="w-6 h-6" />
            </div>
          </div>

          <div className="glass-panel p-4 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs font-mono text-slate-400">Training Latency</p>
              <h3 className="text-2xl font-extrabold text-purple-400 mt-1">
                {metrics.trainingTimeMs} ms
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">In-browser training execution</p>
            </div>
            <div className="p-3 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Cpu className="w-6 h-6" />
            </div>
          </div>
        </div>
      )}

      {/* Main Grid Section: Model Configuration + Inference Test Bench */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Model Training Controls & Hyperparameters */}
        <div className="glass-panel border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold text-slate-100">ML Model Parameters</h2>
          </div>

          {/* Dataset Size Selector */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">Dataset Size Samples</label>
            <select
              value={datasetCount}
              onChange={e => setDatasetCount(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
            >
              <option value={2500}>2,500 Samples</option>
              <option value={5000}>5,000 Samples (High Accuracy)</option>
              <option value={10000}>10,000 Samples (Deep Precision)</option>
              <option value={20000}>20,000 Samples (Ultra Scale)</option>
            </select>
          </div>

          {/* Model Type Selector */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">Classifier Algorithm</label>
            <select
              value={config.modelType}
              onChange={e => setConfig({ ...config, modelType: e.target.value as any })}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="decisionTree">Decision Tree Classifier (CART)</option>
              <option value="knn">K-Nearest Neighbors (KNN)</option>
              <option value="randomForest">Random Forest / Bagged Ensemble</option>
            </select>
          </div>

          {/* Train/Test Split Slider */}
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Train/Test Ratio</span>
              <span className="font-mono text-cyan-400">{Math.round(config.trainSplitRatio * 100)}% Train / {Math.round((1 - config.trainSplitRatio) * 100)}% Test</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="0.9"
              step="0.05"
              value={config.trainSplitRatio}
              onChange={e => setConfig({ ...config, trainSplitRatio: parseFloat(e.target.value) })}
              className="w-full accent-cyan-400"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Strict splitting occurs <strong>before</strong> feature scaling to prevent data leakage.
            </p>
          </div>

          {/* Tree Depth or KNN Slider */}
          {config.modelType === 'knn' ? (
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>K Neighbors</span>
                <span className="font-mono text-cyan-400">{config.kNeighbors}</span>
              </div>
              <input
                type="range"
                min="1"
                max="15"
                step="2"
                value={config.kNeighbors}
                onChange={e => setConfig({ ...config, kNeighbors: parseInt(e.target.value) })}
                className="w-full accent-cyan-400"
              />
            </div>
          ) : (
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Max Tree Depth</span>
                <span className="font-mono text-cyan-400">{config.maxDepth}</span>
              </div>
              <input
                type="range"
                min="2"
                max="12"
                step="1"
                value={config.maxDepth}
                onChange={e => setConfig({ ...config, maxDepth: parseInt(e.target.value) })}
                className="w-full accent-cyan-400"
              />
            </div>
          )}

          {/* Train Model Trigger */}
          <button
            onClick={handleTrainModel}
            disabled={isTraining}
            className="w-full py-3 rounded-xl text-xs font-extrabold flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20 transition disabled:opacity-50"
          >
            {isTraining ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Training Machine Learning Model...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Train ML Model</span>
              </>
            )}
          </button>
        </div>

        {/* Live ML Inference Test Bench */}
        <div className="glass-panel border border-slate-800 rounded-2xl p-5 space-y-4 lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Zap className="w-5 h-5 text-amber-400" />
                <h2 className="text-base font-bold text-slate-100">Live ML Inference Predictor</h2>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                ACTIVE MODEL INFERENCE
              </span>
            </div>

            {/* Input Controls Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Ambient Temp (°C)</label>
                <input
                  type="number"
                  min="16"
                  max="35"
                  value={testInput.ambientTemp}
                  onChange={e => setTestInput({ ...testInput, ambientTemp: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Time of Day (0-23h)</label>
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={testInput.timeOfDayHour}
                  onChange={e => setTestInput({ ...testInput, timeOfDayHour: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Room Occupancy</label>
                <input
                  type="number"
                  min="1"
                  max="6"
                  value={testInput.roomOccupancy}
                  onChange={e => setTestInput({ ...testInput, roomOccupancy: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Target Appliance</label>
                <select
                  value={testInput.targetAppliance}
                  onChange={e => setTestInput({ ...testInput, targetAppliance: e.target.value as TargetAppliance })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                >
                  <option value="AC">Air Conditioner (AC)</option>
                  <option value="FAN">Ceiling Fan</option>
                  <option value="LIGHT">Smart Lighting</option>
                  <option value="TV">Smart TV</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Gesture Input</label>
                <select
                  value={testInput.currentGesture}
                  onChange={e => setTestInput({ ...testInput, currentGesture: e.target.value as GestureType })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                >
                  <option value="OPEN_PALM">Open Palm</option>
                  <option value="CLOSED_FIST">Closed Fist</option>
                  <option value="THUMBS_UP">Thumbs Up</option>
                  <option value="THUMBS_DOWN">Thumbs Down</option>
                  <option value="VICTORY">Victory / V</option>
                  <option value="PINCH">Pinch</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleRunInference}
                  className="w-full py-2 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition shadow-md shadow-amber-500/20"
                >
                  Run Prediction
                </button>
              </div>
            </div>
          </div>

          {/* Prediction Result Display Box */}
          {prediction && (
            <div className="mt-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className={`px-2.5 py-1 rounded text-xs font-extrabold font-mono ${
                    prediction.predictedState === 'ON'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }`}>
                    PREDICTED STATE: {prediction.predictedState}
                  </span>
                  <span className="text-xs font-mono text-slate-300 font-semibold">
                    Action: {prediction.predictedAction}
                  </span>
                </div>
                <div className="text-xs font-mono text-cyan-400">
                  ML Confidence: <strong>{Math.round(prediction.confidence * 100)}%</strong>
                </div>
              </div>

              <p className="text-xs text-slate-400 font-mono">
                {prediction.explanation}
              </p>
              <div className="text-[11px] text-slate-500 font-mono flex items-center justify-between pt-1 border-t border-slate-900">
                <span>Estimated Power Consumption: {prediction.predictedPowerWatts} Watts</span>
                <span>Algorithm: {config.modelType.toUpperCase()}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Metrics Section: Confusion Matrix & Feature Importance Bar Charts */}
      {metrics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Confusion Matrix Card */}
          <div className="glass-panel border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
              <Layers className="w-5 h-5 text-cyan-400" />
              <h2 className="text-base font-bold text-slate-100">Test Set Confusion Matrix</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs">
                <thead>
                  <tr>
                    <th className="p-2 text-slate-500 font-mono">Actual \ Predicted</th>
                    {metrics.confusionMatrix.labels.map(l => (
                      <th key={l} className="p-2 font-mono text-cyan-400 border-b border-slate-800">{l}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {metrics.confusionMatrix.matrix.map((row, rIdx) => (
                    <tr key={rIdx} className="border-b border-slate-800/50">
                      <td className="p-3 font-mono text-slate-400 font-semibold text-left">
                        {metrics.confusionMatrix.labels[rIdx]}
                      </td>
                      {row.map((val, cIdx) => (
                        <td key={cIdx} className="p-3 font-mono font-bold text-slate-100">
                          <span className={`inline-block px-3 py-1.5 rounded-lg w-16 ${
                            rIdx === cIdx
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                          }`}>
                            {val}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 font-mono pt-2">
              <span>Precision: <strong>{(metrics.precision * 100).toFixed(1)}%</strong></span>
              <span>Recall: <strong>{(metrics.recall * 100).toFixed(1)}%</strong></span>
              <span>Accuracy: <strong>{(metrics.accuracy * 100).toFixed(1)}%</strong></span>
            </div>
          </div>

          {/* Feature Importance Bar Charts */}
          <div className="glass-panel border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <h2 className="text-base font-bold text-slate-100">Feature Importance Ranking</h2>
            </div>

            <div className="space-y-3">
              {metrics.featureImportances.map(item => (
                <div key={item.feature} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-300">{item.feature}</span>
                    <span className="text-cyan-400 font-bold">{Math.round(item.importance * 100)}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 rounded-full"
                      style={{ width: `${Math.round(item.importance * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Dataset Preview Table */}
      <div className="glass-panel border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-bold text-slate-100">Dataset Sample Preview ({dataset.length} Total Records)</h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">Showing first 10 samples</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-2.5">Sample ID</th>
                <th className="p-2.5">Ambient Temp</th>
                <th className="p-2.5">Hour</th>
                <th className="p-2.5">Occupancy</th>
                <th className="p-2.5">Humidity</th>
                <th className="p-2.5">Gesture</th>
                <th className="p-2.5">Target Appliance</th>
                <th className="p-2.5">Watts</th>
                <th className="p-2.5">State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {dataset.slice(0, 10).map(s => (
                <tr key={s.id} className="hover:bg-slate-900/50">
                  <td className="p-2.5 text-slate-300 font-semibold">{s.id}</td>
                  <td className="p-2.5 text-cyan-300">{s.ambientTemp}°C</td>
                  <td className="p-2.5 text-slate-300">{s.timeOfDayHour}:00</td>
                  <td className="p-2.5 text-slate-300">{s.roomOccupancy} pers</td>
                  <td className="p-2.5 text-slate-400">{s.humidity}%</td>
                  <td className="p-2.5 text-emerald-400">{s.currentGesture}</td>
                  <td className="p-2.5 text-slate-200">{s.targetAppliance}</td>
                  <td className="p-2.5 text-amber-300">{s.powerConsumptionWatts} W</td>
                  <td className="p-2.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      s.recommendedState === 'ON'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    }`}>
                      {s.recommendedState}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
