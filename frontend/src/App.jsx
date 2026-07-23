import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import MapView from './components/MapView';
import TimelineSlider from './components/TimelineSlider';
import AccessibilityStats from './components/AccessibilityStats';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showPois, setShowPois] = useState(true);
  const [infrastructure, setInfrastructure] = useState([]);
  const [trips, setTrips] = useState([]);
  const [showTrips, setShowTrips] = useState(true);
  const [wheelchairOnly, setWheelchairOnly] = useState(false);
  const [wheelchairTypeFilter, setWheelchairTypeFilter] = useState('all');
  const [selectedDateFilter, setSelectedDateFilter] = useState('all');
  
  // Replay Animation States
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [replayProgress, setReplayProgress] = useState(15); // Start at ~15% progress

  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isPwaInstallable, setIsPwaInstallable] = useState(false);

  // Listen for PWA install prompt event
  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsPwaInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsPwaInstallable(false);
    }
    setDeferredPrompt(null);
  };

  // Replay Playhead Timer Interval
  useEffect(() => {
    let interval = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setReplayProgress((prev) => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 100;
          }
          return Math.min(100, prev + 0.3 * speed);
        });
      }, 150);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, speed]);

  // Handle POI category selection
  const handleSelectCategory = (catId) => {
    setShowPois(true);
    setSelectedCategory(catId);
  };

  // Toggle show/hide all POIs
  const handleTogglePois = () => {
    if (showPois) {
      setShowPois(false);
    } else {
      setShowPois(true);
      setSelectedCategory('all');
    }
  };

  // Compute Available Distinct Dates from trips
  const availableDates = useMemo(() => {
    const set = new Set();
    trips.forEach((t) => {
      if (t.dropoff_time) {
        try {
          const dStr = t.dropoff_time.split('T')[0];
          set.add(dStr);
        } catch {}
      }
    });
    return Array.from(set).sort();
  }, [trips]);

  // Compute Minimum and Maximum Timestamps based on date mode
  const { minTimeMs, maxTimeMs } = useMemo(() => {
    if (trips.length === 0) {
      const defaultStart = new Date('2025-03-01T00:00:00').getTime();
      const defaultEnd = new Date('2026-03-31T23:59:59').getTime();
      return { minTimeMs: defaultStart, maxTimeMs: defaultEnd };
    }

    if (selectedDateFilter !== 'all') {
      const start = new Date(`${selectedDateFilter}T00:00:00`).getTime();
      const end = new Date(`${selectedDateFilter}T23:59:59`).getTime();
      return { minTimeMs: start, maxTimeMs: end };
    } else {
      const validTrips = trips.filter((t) => t.dropoff_time);
      if (validTrips.length === 0) {
        return {
          minTimeMs: new Date('2025-03-01T00:00:00').getTime(),
          maxTimeMs: new Date('2026-03-31T23:59:59').getTime()
        };
      }
      const start = new Date(validTrips[0].dropoff_time).getTime();
      const end = new Date(validTrips[validTrips.length - 1].dropoff_time).getTime();
      return { minTimeMs: start, maxTimeMs: end };
    }
  }, [trips, selectedDateFilter]);

  // Compute Current Simulated Date & Time from replayProgress (0% -> 100%)
  const currentSimulatedDateObj = useMemo(() => {
    const currentMs = minTimeMs + (replayProgress / 100) * (maxTimeMs - minTimeMs);
    return new Date(currentMs);
  }, [replayProgress, minTimeMs, maxTimeMs]);

  const currentSimulatedDateString = useMemo(() => {
    try {
      return currentSimulatedDateObj.toISOString().split('T')[0];
    } catch {
      return '2025-03-01';
    }
  }, [currentSimulatedDateObj]);

  const currentSimulatedTimeString = useMemo(() => {
    try {
      return currentSimulatedDateObj.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch {
      return '08:00 AM';
    }
  }, [currentSimulatedDateObj]);

  // Fetch Static Barrier-Free Infrastructure POIs from FastAPI
  useEffect(() => {
    const fetchInfrastructure = async () => {
      try {
        const url = selectedCategory === 'all'
          ? `${API_BASE_URL}/api/infrastructure`
          : `${API_BASE_URL}/api/infrastructure?category=${selectedCategory}`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          setInfrastructure(data);
        }
      } catch (err) {
        console.warn('Backend API connection offline, loading fallback POIs.', err);
        setInfrastructure([
          { id: 1, category: 'toilet', facility_name: 'Songjeong Beach Public Toilet', address: 'Songjeong-dong 712-1', lat: 35.1786, lng: 129.1997, is_barrier_free: true, details: { '입구턱': '무턱' } },
          { id: 2, category: 'parking', facility_name: 'Songjeong Public Disabled Parking', address: 'Songjeong-dong 710', lat: 35.1792, lng: 129.2010, is_barrier_free: true, details: { '주차대수': '5대' } },
          { id: 3, category: 'charging_station', facility_name: 'Songjeong Station Wheelchair Charger', address: 'Songjeong-dong 298', lat: 35.1771, lng: 129.1985, is_barrier_free: true, details: { '충전기수': '2대' } },
          { id: 4, category: 'elevator', facility_name: 'Songjeong Station Barrier-Free Elevator', address: 'Songjeong-dong 298', lat: 35.1775, lng: 129.1980, is_barrier_free: true, details: { '승강기': '2대' } },
          { id: 5, category: 'store', facility_name: 'Songjeong Barrier-Free Café', address: 'Songjeong-dong 711', lat: 35.1798, lng: 129.2005, is_barrier_free: true, details: { '입구경사로': '있음' } },
        ]);
      }
    };

    fetchInfrastructure();
  }, [selectedCategory]);

  // Fetch Duribal Dynamic Replay Trips from FastAPI
  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/trips/replay`);
        if (res.ok) {
          const data = await res.json();
          setTrips(data);
        }
      } catch (err) {
        console.warn('Backend API connection offline, loading fallback Duribal trips.', err);
        setTrips([
          { id: 101, destination_address: 'Songjeong Beach Entrance', dest_lat: 35.1788, dest_lng: 129.2002, dropoff_time: '2025-03-01T09:30:00', wheelchair_status: '수동' },
          { id: 102, destination_address: 'Songjeong Station Plaza', dest_lat: 35.1773, dest_lng: 129.1982, dropoff_time: '2025-03-02T11:15:00', wheelchair_status: '전동' },
          { id: 103, destination_address: 'Songjeong Port Pier', dest_lat: 35.1765, dest_lng: 129.2025, dropoff_time: '2025-03-03T14:40:00', wheelchair_status: '없음' },
        ]);
      }
    };

    fetchTrips();
  }, []);

  // Filtered infrastructure POIs based on showPois toggle
  const visiblePOIs = useMemo(() => {
    if (!showPois) return [];
    return infrastructure;
  }, [infrastructure, showPois]);

  // Dynamically filter trips up to the current simulated date & time
  const visibleTrips = useMemo(() => {
    if (!showTrips) return [];

    const currentMs = currentSimulatedDateObj.getTime();

    let filtered = trips.filter((t) => {
      if (!t.dropoff_time) return false;
      const tMs = new Date(t.dropoff_time).getTime();
      return tMs <= currentMs;
    });

    if (selectedDateFilter !== 'all') {
      filtered = filtered.filter((t) => t.dropoff_time && t.dropoff_time.startsWith(selectedDateFilter));
    }

    if (wheelchairOnly) {
      filtered = filtered.filter((t) =>
        t.wheelchair_status && (t.wheelchair_status.includes('수동') || t.wheelchair_status.includes('전동') || t.wheelchair_status.toLowerCase().includes('wheelchair'))
      );
    }

    if (wheelchairTypeFilter === 'manual') {
      return filtered.filter((t) => t.wheelchair_status === '수동' || (t.wheelchair_status && t.wheelchair_status.toLowerCase().includes('manual')));
    }
    if (wheelchairTypeFilter === 'electric') {
      return filtered.filter((t) => t.wheelchair_status === '전동' || (t.wheelchair_status && t.wheelchair_status.toLowerCase().includes('electric')));
    }
    if (wheelchairTypeFilter === 'none') {
      return filtered.filter((t) => t.wheelchair_status === '없음' || t.wheelchair_status === '기타' || !t.wheelchair_status);
    }

    return filtered;
  }, [trips, showTrips, wheelchairOnly, wheelchairTypeFilter, selectedDateFilter, currentSimulatedDateObj]);

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden select-none">
      {/* Top Glass Header with Interactive Toggles */}
      <Header
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        showPois={showPois}
        onTogglePois={handleTogglePois}
        showTrips={showTrips}
        onToggleTrips={() => setShowTrips(!showTrips)}
        wheelchairOnly={wheelchairOnly}
        onToggleWheelchairOnly={() => setWheelchairOnly(!wheelchairOnly)}
        isPwaInstallable={isPwaInstallable}
        onInstallPwa={handleInstallPwa}
      />

      {/* Main Content Body */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* Interactive Leaflet Map Container */}
        <div className="flex-1 relative h-full">
          <MapView
            infrastructure={visiblePOIs}
            trips={visibleTrips}
            selectedCategory={selectedCategory}
            center={[35.1786, 129.1997]}
          />

          {/* Live Traffic Replay Control Bar */}
          <TimelineSlider
            currentDate={currentSimulatedDateString}
            currentTime={currentSimulatedTimeString}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying(!isPlaying)}
            onReset={() => {
              setIsPlaying(false);
              setReplayProgress(0);
            }}
            speed={speed}
            onSpeedChange={setSpeed}
            progress={replayProgress}
            onProgressChange={setReplayProgress}
            activeCount={visibleTrips.length}
            availableDates={availableDates}
            selectedDateFilter={selectedDateFilter}
            onDateFilterChange={(newDate) => {
              setSelectedDateFilter(newDate);
              setReplayProgress(0);
            }}
            wheelchairTypeFilter={wheelchairTypeFilter}
            onWheelchairTypeChange={setWheelchairTypeFilter}
          />
        </div>

        {/* Analytics & Blindspot Diagnostic Sidebar */}
        <AccessibilityStats
          poiCount={visiblePOIs.length}
          activeTripsCount={visibleTrips.length}
          blindspotScore={84}
        />
      </div>
    </div>
  );
}
