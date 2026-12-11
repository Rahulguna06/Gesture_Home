import React from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { GESTURE_METADATA } from '../../services/gestureClassifier';

export const NotificationToast: React.FC = () => {
  const { notifications, dismissNotification } = useSmartHome();

  if (!notifications || notifications.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-2 max-w-sm w-full pointer-events-none">
      {notifications.map(n => {
        const gestureName = GESTURE_METADATA[n.gesture]?.name || n.gesture;
        return (
          <div
            key={n.id}
            className="pointer-events-auto flex items-start justify-between p-3.5 rounded-xl bg-slate-900/95 border border-cyan-500/30 text-slate-100 shadow-2xl backdrop-blur-md transition-all duration-300 animate-in slide-in-from-bottom-5"
          >
            <div className="flex items-start space-x-3">
              <div className="mt-0.5">
                {n.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                {n.type === 'warning' && <AlertCircle className="w-5 h-5 text-amber-400" />}
                {n.type === 'info' && <Info className="w-5 h-5 text-cyan-400" />}
              </div>
              <div>
                <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider">{n.title}</h4>
                <p className="text-sm font-semibold text-slate-100 mt-0.5">{n.message}</p>
                <div className="flex items-center space-x-2 mt-1 text-[11px] text-slate-400">
                  <span className="bg-slate-800 px-1.5 py-0.5 rounded font-mono text-cyan-400">{gestureName}</span>
                  {n.confidence > 0 && (
                    <span>Conf: <strong className="text-slate-200">{Math.round(n.confidence * 100)}%</strong></span>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={() => dismissNotification(n.id)}
              className="text-slate-400 hover:text-slate-200 transition p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
