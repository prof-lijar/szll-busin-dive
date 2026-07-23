import React from 'react';
import { 
  Navigation, 
  Bath, 
  Car, 
  Zap, 
  Store, 
  Utensils,
  Building2,
  Download, 
  ShieldCheck, 
  Sliders,
  Activity,
  UserCheck,
  Eye,
  EyeOff
} from 'lucide-react';

const CATEGORIES = [
  { id: 'all', label: 'All POIs', icon: Sliders, color: 'text-slate-400' },
  { id: 'toilet', label: 'Toilets', icon: Bath, color: 'text-rose-400' },
  { id: 'parking', label: 'Parking', icon: Car, color: 'text-blue-400' },
  { id: 'elevator', label: 'Elevators', icon: Building2, color: 'text-purple-400' },
  { id: 'charging_station', label: 'Chargers', icon: Zap, color: 'text-emerald-400' },
  { id: 'store', label: 'Stores', icon: Store, color: 'text-amber-400' },
  { id: 'restaurant', label: 'Restaurants', icon: Utensils, color: 'text-orange-400' }
];

export default function Header({ 
  selectedCategory, 
  onSelectCategory,
  showPois,
  onTogglePois,
  showTrips,
  onToggleTrips,
  wheelchairOnly,
  onToggleWheelchairOnly,
  isPwaInstallable, 
  onInstallPwa 
}) {
  return (
    <header className="min-h-[4rem] py-2.5 px-4 sm:px-6 bg-slate-950/90 backdrop-blur-md flex flex-col lg:flex-row items-center justify-between gap-2.5 z-30 relative border-b border-slate-800/80 shrink-0">
      {/* Top Bar / Left Brand Section */}
      <div className="flex items-center justify-between w-full lg:w-auto shrink-0 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400 shrink-0">
            <Navigation className="w-4 h-4 font-bold" />
          </div>
          <div>
            <h1 className="font-semibold text-base text-slate-100 tracking-tight flex items-center gap-2 leading-tight">
              DIVE BUSAN x SZLL Way
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 text-cyan-400 border border-slate-800 font-mono">
                Songjeong Live
              </span>
            </h1>
            <p className="text-[11px] text-slate-400 hidden xl:block leading-none mt-0.5">
              Urban Accessibility & Dynamic Special Transit (Duribal) Traffic Replay
            </p>
          </div>
        </div>

        {/* Mobile Status Badge */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 border border-slate-800 text-[10px] text-slate-400 font-mono">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>Live</span>
          </div>
        </div>
      </div>

      {/* Center Category Quick Filter Pills (Shadcn-UI Flat Style) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 px-1 max-w-full w-full lg:w-auto shrink-0 justify-start lg:justify-center">
        {CATEGORIES.map((cat) => {
          const Icon = cat.id === 'all' ? (showPois ? Eye : EyeOff) : cat.icon;
          const isActive = cat.id === 'all' ? showPois : (showPois && selectedCategory === cat.id);
          
          const handleClick = () => {
            if (cat.id === 'all') {
              onTogglePois();
            } else {
              onSelectCategory(cat.id);
            }
          };

          return (
            <button
              key={cat.id}
              onClick={handleClick}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 border ${
                isActive
                  ? 'bg-slate-100 text-slate-950 border-slate-100 font-semibold'
                  : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-slate-950' : cat.color}`} />
              {cat.id === 'all' ? (showPois ? 'Show All POIs' : 'Hide All POIs') : cat.label}
            </button>
          );
        })}
      </div>

      {/* Right Action Controls (Shadcn-UI Flat Style) */}
      <div className="flex items-center gap-2 shrink-0 w-full lg:w-auto justify-end">
        {/* Toggle Duribal Traffic Replay Layer */}
        <button
          onClick={onToggleTrips}
          className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors border whitespace-nowrap ${
            showTrips
              ? 'bg-orange-500/10 text-orange-400 border-orange-500/30 font-semibold'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
          }`}
          title="Toggle Duribal Traffic Replay Layer"
        >
          <Activity className={`w-3.5 h-3.5 ${showTrips ? 'text-orange-400' : 'text-slate-500'}`} />
          <span>Taxi Replay</span>
        </button>

        {/* Toggle Wheelchair Users Only */}
        <button
          onClick={onToggleWheelchairOnly}
          className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors border whitespace-nowrap ${
            wheelchairOnly
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 font-semibold'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
          }`}
          title="Filter Wheelchair Users Only"
        >
          <UserCheck className={`w-3.5 h-3.5 ${wheelchairOnly ? 'text-emerald-400' : 'text-slate-500'}`} />
          <span>Wheelchair Only</span>
        </button>

        {isPwaInstallable && (
          <button
            onClick={onInstallPwa}
            className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/20 transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Install App
          </button>
        )}

        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900 border border-slate-800 text-xs text-slate-400 font-mono shrink-0">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Live</span>
        </div>
      </div>
    </header>
  );
}
