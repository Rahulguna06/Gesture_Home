import React, { useState } from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import type { GestureMapping, GestureActionType, TargetAppliance, GestureType } from '../../types/gesture';
import { GESTURE_METADATA } from '../../services/gestureClassifier';
import { Hand, Plus, Edit2, X } from 'lucide-react';

export const GestureMappingPage: React.FC = () => {
  const { mappings, updateMapping, addMapping } = useSmartHome();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // New Custom Mapping state
  const [newGesture, setNewGesture] = useState<GestureType>('OPEN_PALM');
  const [newAction, setNewAction] = useState<GestureActionType>('FAN_ON');
  const [newThreshold, setNewThreshold] = useState<number>(0.70);

  const availableActions: { action: GestureActionType; label: string; appliance: TargetAppliance }[] = [
    { action: 'FAN_ON', label: 'Turn Fan ON', appliance: 'FAN' },
    { action: 'FAN_OFF', label: 'Turn Fan OFF', appliance: 'FAN' },
    { action: 'FAN_SPEED_INC', label: 'Increase Fan Speed (+1)', appliance: 'FAN' },
    { action: 'FAN_SPEED_DEC', label: 'Decrease Fan Speed (-1)', appliance: 'FAN' },
    { action: 'AC_ON', label: 'Turn AC ON', appliance: 'AC' },
    { action: 'AC_OFF', label: 'Turn AC OFF', appliance: 'AC' },
    { action: 'AC_TEMP_INC', label: 'Increase AC Temp (+1°C)', appliance: 'AC' },
    { action: 'AC_TEMP_DEC', label: 'Decrease AC Temp (-1°C)', appliance: 'AC' },
    { action: 'AC_MODE_CYCLE', label: 'Cycle AC Operating Mode', appliance: 'AC' },
    { action: 'LIGHT_ON', label: 'Turn Light ON', appliance: 'LIGHT' },
    { action: 'LIGHT_OFF', label: 'Turn Light OFF', appliance: 'LIGHT' },
    { action: 'LIGHT_BRIGHTNESS_INC', label: 'Increase Brightness (+20%)', appliance: 'LIGHT' },
    { action: 'LIGHT_BRIGHTNESS_DEC', label: 'Decrease Brightness (-20%)', appliance: 'LIGHT' },
    { action: 'TV_ON', label: 'Turn Smart TV ON', appliance: 'TV' },
    { action: 'TV_OFF', label: 'Turn Smart TV OFF', appliance: 'TV' },
    { action: 'TV_VOL_INC', label: 'Increase TV Volume (+10)', appliance: 'TV' },
    { action: 'TV_VOL_DEC', label: 'Decrease TV Volume (-10)', appliance: 'TV' },
    { action: 'TV_CHANNEL_NEXT', label: 'Switch TV Channel', appliance: 'TV' },
  ];

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const actionObj = availableActions.find(a => a.action === newAction);
    const newMap: GestureMapping = {
      id: `m-${Date.now()}`,
      gesture: newGesture,
      name: GESTURE_METADATA[newGesture]?.name || newGesture,
      description: GESTURE_METADATA[newGesture]?.description || 'Custom gesture rule',
      targetAppliance: actionObj ? actionObj.appliance : 'FAN',
      action: newAction,
      actionLabel: actionObj ? actionObj.label : newAction,
      confidenceThreshold: newThreshold,
      enabled: true,
    };
    addMapping(newMap);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6 pb-12">

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-2xl glass-panel border border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <Hand className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-100">Gesture Mapping Configuration</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Configure how recognized AI hand gestures map to smart appliance commands. Adjust confidence thresholds, enable/disable triggers, or create custom mappings.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition shadow-lg shadow-cyan-500/20 flex items-center space-x-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Custom Gesture Mapping</span>
        </button>
      </div>

      {/* Mappings Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mappings.map(map => {
          const isEditing = editingId === map.id;
          const meta = GESTURE_METADATA[map.gesture] || GESTURE_METADATA.UNKNOWN;

          return (
            <div
              key={map.id}
              className={`rounded-2xl glass-panel border p-5 shadow-xl transition-all ${
                map.enabled ? 'border-slate-800 bg-slate-900/80' : 'border-slate-900 bg-slate-950/40 opacity-60'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center space-x-2.5">
                  <div className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-300 font-mono font-bold text-xs border border-cyan-500/20">
                    {map.gesture}
                  </div>
                  <h3 className="text-sm font-bold text-slate-100">{map.name}</h3>
                </div>

                {/* Enable/Disable Switch */}
                <button
                  onClick={() => updateMapping(map.id, { enabled: !map.enabled })}
                  className={`w-11 h-6 rounded-full transition-colors p-1 relative flex items-center ${
                    map.enabled ? 'bg-cyan-500' : 'bg-slate-800'
                  }`}
                  title={map.enabled ? 'Disable Mapping' : 'Enable Mapping'}
                >
                  <span className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                    map.enabled ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-400 my-3 min-h-[32px]">
                {meta.description}
              </p>

              {/* Action Assignment */}
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-2 mb-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Assigned Action:</span>
                  <span className="font-semibold text-cyan-300 font-mono">{map.actionLabel}</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Target Appliance:</span>
                  <span className="font-bold text-slate-200">{map.targetAppliance}</span>
                </div>
              </div>

              {/* Confidence Threshold Slider */}
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-slate-400">Min Confidence Threshold:</span>
                  <span className="font-bold text-emerald-400">{Math.round(map.confidenceThreshold * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.50"
                  max="0.95"
                  step="0.05"
                  value={map.confidenceThreshold}
                  onChange={(e) => updateMapping(map.id, { confidenceThreshold: Number(e.target.value) })}
                  className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Edit Action Dropdown */}
              {isEditing ? (
                <div className="mt-4 pt-3 border-t border-slate-800 space-y-2">
                  <label className="text-[11px] font-mono text-slate-400 block">Reassign Action:</label>
                  <select
                    value={map.action}
                    onChange={(e) => {
                      const selectedAct = availableActions.find(a => a.action === e.target.value);
                      if (selectedAct) {
                        updateMapping(map.id, {
                          action: selectedAct.action,
                          actionLabel: selectedAct.label,
                          targetAppliance: selectedAct.appliance,
                        });
                      }
                      setEditingId(null);
                    }}
                    className="w-full bg-slate-950 border border-cyan-500/40 rounded-lg text-xs text-cyan-200 p-2 focus:outline-none"
                  >
                    {availableActions.map(act => (
                      <option key={act.action} value={act.action}>
                        [{act.appliance}] {act.label}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => setEditingId(null)}
                    className="w-full py-1 text-xs text-slate-400 hover:text-slate-200 text-center"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="mt-4 pt-3 border-t border-slate-800 flex justify-end">
                  <button
                    onClick={() => setEditingId(map.id)}
                    className="flex items-center space-x-1.5 text-xs text-cyan-400 hover:text-cyan-300 font-medium transition"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit Mapping</span>
                  </button>
                </div>
              )}

            </div>
          );
        })}
      </div>

      {/* Add Custom Mapping Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="max-w-md w-full bg-slate-900 border border-cyan-500/30 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                <Plus className="w-5 h-5 text-cyan-400" />
                <span>Add Custom Gesture Mapping</span>
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 font-medium block mb-1">Select Gesture:</label>
                <select
                  value={newGesture}
                  onChange={(e) => setNewGesture(e.target.value as GestureType)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200"
                >
                  <option value="OPEN_PALM">Open Palm</option>
                  <option value="CLOSED_FIST">Closed Fist</option>
                  <option value="THUMBS_UP">Thumbs Up</option>
                  <option value="THUMBS_DOWN">Thumbs Down</option>
                  <option value="POINTING">Pointing Finger</option>
                  <option value="VICTORY">Victory / V Sign</option>
                  <option value="THREE_FINGERS">Three Fingers</option>
                  <option value="FOUR_FINGERS">Four Fingers</option>
                  <option value="PINCH">Pinch Gesture</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 font-medium block mb-1">Select Action:</label>
                <select
                  value={newAction}
                  onChange={(e) => setNewAction(e.target.value as GestureActionType)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200"
                >
                  {availableActions.map(a => (
                    <option key={a.action} value={a.action}>
                      [{a.appliance}] {a.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 font-medium block mb-1">
                  Min Confidence ({Math.round(newThreshold * 100)}%):
                </label>
                <input
                  type="range"
                  min="0.50"
                  max="0.95"
                  step="0.05"
                  value={newThreshold}
                  onChange={(e) => setNewThreshold(Number(e.target.value))}
                  className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-400 shadow-md shadow-cyan-500/20"
                >
                  Save Mapping
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
