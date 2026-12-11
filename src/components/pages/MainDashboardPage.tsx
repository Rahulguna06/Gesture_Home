import React from 'react';
import { StatusOverview } from '../dashboard/StatusOverview';
import { DemoControlBar } from '../dashboard/DemoControlBar';
import { CameraPanel } from '../camera/CameraPanel';
import { GestureOverlay } from '../camera/GestureOverlay';
import { FanCard } from '../appliances/FanCard';
import { ACCard } from '../appliances/ACCard';
import { LightCard } from '../appliances/LightCard';
import { TVCard } from '../appliances/TVCard';
import { CommandLog } from '../dashboard/CommandLog';
import { DetectionChart } from '../charts/DetectionChart';
import { EnergyChart } from '../charts/EnergyChart';

export const MainDashboardPage: React.FC = () => {
  return (
    <div className="space-y-6 pb-12 relative">

      {/* Subtle Background Digital Hand Wireframe Pattern Overlay */}
      <div className="bg-hand-wireframe-pattern" />

      {/* Top Appliance Status Summary */}
      <StatusOverview />

      {/* Demo Mode Quick Control Bar */}
      <DemoControlBar />

      {/* Main Grid: Left Camera Panel | Right Gesture Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2">
          <CameraPanel />
        </div>
        <div className="lg:col-span-1">
          <GestureOverlay />
        </div>
      </div>

      {/* Appliances Cards Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-heading font-bold text-slate-100 flex items-center space-x-2">
            <span>SMART APPLIANCE CONTROL</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              REAL-TIME SYNC
            </span>
          </h2>
          <span className="text-xs text-slate-400 font-mono">Contactless AI Gesture Controlled</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <FanCard />
          <ACCard />
          <LightCard />
          <TVCard />
        </div>
      </div>

      {/* Real-time Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DetectionChart />
        <EnergyChart />
      </div>

      {/* Live Command History Table */}
      <CommandLog />

    </div>
  );
};
