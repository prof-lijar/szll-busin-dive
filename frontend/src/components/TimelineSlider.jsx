import React from 'react';
import { Play, Pause, RotateCcw, Clock, Calendar, Accessibility, Zap, User } from 'lucide-react';

const WHEELCHAIR_TYPES = [
  { id: 'all', label: 'All Equipment', icon: Accessibility, color: 'text-slate-400' },
  { id: 'manual', label: 'Manual ♿', icon: Accessibility, color: 'text-cyan-400' },
  { id: 'electric', label: 'Electric ⚡', icon: Zap, color: 'text-emerald-400' },
  { id: 'none', label: 'Standard 🚶', icon: User, color: 'text-amber-400' }
];

export default function TimelineSlider({ 
  currentDate = '2025-03-01',
  currentTime = '08:00 AM', 
  isPlaying, 
  onTogglePlay, 
  onReset, 
  speed, 
  onSpeedChange,
  progress = 0,
  onProgressChange,
  activeCount = 0,
  availableDates = [],
  selectedDateFilter = 'all',
  onDateFilterChange,
  wheelchairTypeFilter = 'all',
  onWheelchairTypeChange
}) {
  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 w-[94%] max-w-2xl bg-slate-950/90 backdrop-blur-md p-4 rounded-xl shadow-xl border border-slate-800/80 flex flex-col gap-3">
      {/* Time Header & Replay Controls */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          {/* Play/Pause Button */}
          <button
            onClick={onTogglePlay}
            className={`w-9 h-9 rounded-md flex items-center justify-center font-bold transition-colors ${
              isPlaying
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                : 'bg-slate-100 text-slate-950 hover:bg-slate-200'
            }`}
            title={isPlaying ? 'Pause Traffic Replay' : 'Play Traffic Replay'}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
          </button>

          {/* Reset Button */}
          <button
            onClick={onReset}
            className="w-9 h-9 rounded-md bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors"
            title="Reset Simulation Time"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Speed Acceleration Buttons */}
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-md">
            {[1, 2, 5, 10].map((s) => (
              <button
                key={s}
                onClick={() => onSpeedChange(s)}
                className={`px-2 py-0.5 rounded text-xs font-mono font-medium transition-colors ${
                  speed === s
                    ? 'bg-slate-800 text-slate-100 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Current Replay Date & Time Badge + Date Filter Dropdown */}
        <div className="flex items-center gap-2">
          {/* Date Picker Dropdown */}
          {availableDates.length > 0 && (
            <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 px-2 py-1 rounded-md text-xs">
              <Calendar className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <select
                value={selectedDateFilter}
                onChange={(e) => onDateFilterChange(e.target.value)}
                className="bg-transparent text-slate-200 font-mono text-xs focus:outline-none cursor-pointer font-medium"
              >
                <option value="all" className="bg-slate-900 text-slate-200">All Dates ({availableDates.length} Days)</option>
                {availableDates.map((d) => (
                  <option key={d} value={d} className="bg-slate-900 text-slate-200">{d}</option>
                ))}
              </select>
            </div>
          )}

          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-orange-500/10 border border-orange-500/30 text-xs font-mono text-orange-400 font-medium">
            <span>{activeCount} Drops</span>
          </div>

          <div className="flex items-center gap-2 bg-slate-900 px-3 py-1 rounded-md border border-slate-800">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-mono text-xs sm:text-sm font-semibold text-slate-100">
              {currentTime}
            </span>
          </div>
        </div>
      </div>

      {/* Wheelchair Equipment Type Filter Buttons inside Controller */}
      <div className="flex items-center justify-between gap-1.5 border-t border-slate-800/60 pt-2">
        <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider hidden sm:inline">
          Equipment:
        </span>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto justify-start sm:justify-end">
          {WHEELCHAIR_TYPES.map((type) => {
            const Icon = type.icon;
            const isActive = wheelchairTypeFilter === type.id;
            return (
              <button
                key={type.id}
                onClick={() => onWheelchairTypeChange(type.id)}
                className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-colors whitespace-nowrap border ${
                  isActive
                    ? 'bg-slate-100 text-slate-950 border-slate-100 font-semibold'
                    : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border-slate-800'
                }`}
              >
                <Icon className={`w-3 h-3 ${isActive ? 'text-slate-950' : type.color}`} />
                {type.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Timeline Progress Slider */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] font-mono text-slate-400">
          <span>12:00 AM</span>
          <span className="text-slate-300 font-medium">
            Playhead ({Math.round(progress)}%) - Date: <span className="text-white font-semibold">{currentDate}</span>
          </span>
          <span>11:59 PM</span>
        </div>

        {/* Interactive Scrub Range Input */}
        <div className="relative w-full flex items-center">
          <input
            type="range"
            min="0"
            max="100"
            step="0.5"
            value={progress}
            onChange={(e) => onProgressChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-cyan-400 border border-slate-800 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
