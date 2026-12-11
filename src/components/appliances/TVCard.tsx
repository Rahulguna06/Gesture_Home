import React from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { Tv, Power, Volume2, VolumeX, ChevronRight, ChevronLeft, Zap } from 'lucide-react';

export const TVCard: React.FC = () => {
  const { appliances, setAppliances, toggleAppliance } = useSmartHome();
  const tv = appliances.tv;

  const channels: { id: number; name: string; category: string }[] = [
    { id: 1, name: 'CNN International', category: 'NEWS' },
    { id: 2, name: 'BBC World News', category: 'NEWS' },
    { id: 3, name: 'ESPN Sports HD', category: 'SPORTS' },
    { id: 4, name: 'Discovery Channel', category: 'DOCS' },
    { id: 5, name: 'National Geographic', category: 'NATURE' },
    { id: 6, name: 'HBO Movies HD', category: 'CINEMA' },
    { id: 7, name: 'MTV Live Hits', category: 'MUSIC' },
    { id: 8, name: 'Tech & AI Today', category: 'SCIENCE' },
  ];

  const currentChannelObj = channels.find(c => c.id === tv.channel) || { id: tv.channel, name: `Channel ${tv.channel}`, category: 'LIVE' };

  const handleChannelStep = (delta: number) => {
    const nextCh = ((tv.channel - 1 + delta + channels.length) % channels.length) + 1;
    const chInfo = channels.find(c => c.id === nextCh);
    setAppliances(prev => ({
      ...prev,
      tv: {
        ...prev.tv,
        channel: nextCh,
        channelName: chInfo ? chInfo.name : `Channel ${nextCh}`,
      }
    }));
  };

  return (
    <div className={`hud-card hud-card-hover p-4 flex flex-col justify-between ${
      tv.isOn ? 'hud-card-active border-cyan-500/40' : 'opacity-90'
    }`}>

      {/* Top Bar */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2.5">
          <div className={`p-2 rounded border transition-all ${
            tv.isOn ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' : 'bg-[#070a11] text-slate-500 border-white/[0.08]'
          }`}>
            <Tv className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-heading font-bold text-slate-100">Smart TV</h3>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.2 rounded ${
              tv.isOn ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-[#070a11] text-slate-500 border border-white/[0.08]'
            }`}>
              {tv.isOn ? `STREAMING • CH 0${tv.channel}` : 'STATUS: STANDBY'}
            </span>
          </div>
        </div>

        {/* Power Toggle */}
        <button
          onClick={() => toggleAppliance('tv')}
          className={`p-2 rounded border transition-all ${
            tv.isOn
              ? 'bg-cyan-500 text-[#070a11] border-cyan-400 shadow-lg shadow-cyan-500/20 font-bold'
              : 'bg-[#070a11] text-slate-400 border-white/[0.08] hover:text-slate-200'
          }`}
          title="Toggle TV Power"
        >
          <Power className="w-4 h-4" />
        </button>
      </div>

      {/* Screen Frame Display */}
      <div className="my-2.5 p-2.5 rounded bg-[#070a11] border border-white/[0.06] flex flex-col space-y-2">
        <div className="w-full h-20 rounded bg-gradient-to-tr from-[#090d16] via-[#0e1626] to-[#090d16] border border-white/[0.08] flex items-center justify-between px-3 relative overflow-hidden">
          {tv.isOn ? (
            <>
              <div className="z-10">
                <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-cyan-500/30 text-cyan-300 border border-cyan-500/40">
                  {currentChannelObj.category}
                </span>
                <h4 className="text-xs font-bold text-white mt-0.5 truncate max-w-[130px]">
                  {currentChannelObj.name}
                </h4>
                <span className="text-[10px] text-cyan-300 font-mono">CH 0{tv.channel} • 1080p 60FPS</span>
              </div>

              <div className="flex items-center space-x-1 font-mono text-xs text-slate-300 z-10">
                {tv.volume === 0 ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
                <span>{tv.volume}%</span>
              </div>
            </>
          ) : (
            <div className="w-full text-center text-slate-600 font-mono text-[11px]">
              [ NO SIGNAL - TV POWERED OFF ]
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>CHANNEL: <strong className="text-slate-200">0{tv.channel}</strong></span>
          <div className="flex items-center space-x-1">
            <Zap className="w-3 h-3 text-amber-400" />
            <span>Power: <strong className="text-slate-200">{tv.isOn ? `${tv.powerConsumptionWatts} W` : '0 W'}</strong></span>
          </div>
        </div>
      </div>

      {/* Channel Stepper & Volume Slider */}
      <div className="mt-2 pt-2.5 border-t border-white/[0.06] space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <button
            onClick={() => handleChannelStep(-1)}
            disabled={!tv.isOn}
            className="px-2 py-1 rounded bg-[#0c1322] hover:bg-slate-800 text-slate-300 disabled:opacity-30 border border-white/[0.08] flex items-center space-x-1 text-[11px]"
          >
            <ChevronLeft className="w-3 h-3" />
            <span>PREV CH</span>
          </button>

          <span className="text-[10px] text-cyan-300 font-bold">CH {tv.channel} / 8</span>

          <button
            onClick={() => handleChannelStep(1)}
            disabled={!tv.isOn}
            className="px-2 py-1 rounded bg-[#0c1322] hover:bg-slate-800 text-slate-300 disabled:opacity-30 border border-white/[0.08] flex items-center space-x-1 text-[11px]"
          >
            <span>NEXT CH</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <Volume2 className="w-3.5 h-3.5 text-slate-400" />
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={tv.volume}
            disabled={!tv.isOn}
            onChange={(e) => {
              const val = Number(e.target.value);
              setAppliances(prev => ({ ...prev, tv: { ...prev.tv, volume: val } }));
            }}
            className="w-full accent-cyan-400 h-1.5 bg-[#070a11] rounded cursor-pointer disabled:opacity-30 border border-white/[0.06]"
          />
        </div>
      </div>

    </div>
  );
};
