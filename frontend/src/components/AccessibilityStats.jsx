import React from 'react';
import { ShieldAlert, MapPin, Activity, CheckCircle2 } from 'lucide-react';

export default function AccessibilityStats({ 
  poiCount = 142, 
  activeTripsCount = 18, 
  blindspotScore = 84 
}) {
  return (
    <div className="w-80 h-full bg-slate-950/90 backdrop-blur-md border-l border-slate-800/80 p-5 flex flex-col justify-between z-20 shadow-xl overflow-y-auto">
      <div className="space-y-5">
        {/* Section Header */}
        <div>
          <h2 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            Songjeong Analytics
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Real-time infrastructure & transit coverage
          </p>
        </div>

        {/* Coverage Score Card */}
        <div className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 relative">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-slate-400">Barrier-Free Index</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Optimal
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100 font-mono">{blindspotScore}</span>
            <span className="text-xs text-slate-400">/ 100 Coverage</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div 
              className="bg-cyan-500 h-full rounded-full" 
              style={{ width: `${blindspotScore}%` }}
            />
          </div>
        </div>

        {/* Dynamic Metric Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              Total POIs
            </div>
            <div className="text-xl font-bold text-slate-100 font-mono">
              {poiCount}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
              <Activity className="w-3.5 h-3.5 text-orange-400" />
              Replay Trips
            </div>
            <div className="text-xl font-bold text-slate-100 font-mono">
              {activeTripsCount}
            </div>
          </div>
        </div>

        {/* Accessibility Blindspot Alerts */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center justify-between">
            <span>Blindspot Diagnostics</span>
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
          </h3>

          <div className="p-3 rounded-lg bg-slate-900/90 border border-amber-500/20 text-xs text-slate-300 space-y-1">
            <div className="font-semibold text-amber-400 flex items-center gap-1 text-[11px]">
              <span>High Drop-off Density Notice</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Songjeong Beachfront East zone shows high Duribal special transit dropoffs but limited charging stations within 300m radius.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/90 border border-emerald-500/20 text-xs text-slate-300 space-y-1">
            <div className="font-semibold text-emerald-400 flex items-center gap-1 text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Elevator Ramp Verified</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Songjeong Station public transit area barrier-free accessibility confirmed 100%.
            </p>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="border-t border-slate-800/80 pt-3 text-[11px] text-slate-400 flex items-center justify-between">
        <span>Busan Haeundae-gu R&D</span>
        <span className="font-mono text-cyan-400">v1.0.0</span>
      </div>
    </div>
  );
}
