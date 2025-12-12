// DashboardComponent.tsx (Add this temporary line)
import { MapPin } from 'lucide-react'; // Already imported, just re-import to force a change
import React, { useState, useEffect, useRef } from 'react';
// ... rest of your original imports ...
import React, { useState, useEffect, useRef } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  Area,
  AreaChart,
} from 'recharts';
import {
  MapPin,
  TrendingUp,
  Users,
  Car,
  Clock,
  Zap,
  AlertCircle,
  Activity,
  Map,
  Satellite,
} from 'lucide-react';

const Dashboard = () => {
  const [selectedStation, setSelectedStation] = useState('ETH Hauptgebäude');
  const [timeRange, setTimeRange] = useState('week');
  const [scenario, setScenario] = useState('current');
  const [interventionType, setInterventionType] = useState('station');
  const [heatmapHour, setHeatmapHour] = useState(8);
  const [mapLoaded, setMapLoaded] = useState(false);
  const mapRef = useRef(null);
  const googleMapRef = useRef(null);

  // Zurich coordinates and stations (real coordinates)
  const zurichStations = [
    { id: 1, name: 'ETH Hauptgebäude', lat: 47.3769, lng: 8.5487, demand: 520 },
    { id: 2, name: 'ETH Hönggerberg', lat: 47.4081, lng: 8.5076, demand: 380 },
    { id: 3, name: 'Zürich HB', lat: 47.3781, lng: 8.5402, demand: 650 },
    { id: 4, name: 'Oerlikon', lat: 47.4113, lng: 8.544, demand: 420 },
    { id: 5, name: 'Altstetten', lat: 47.3907, lng: 8.4888, demand: 290 },
    { id: 6, name: 'Stadelhofen', lat: 47.3664, lng: 8.5483, demand: 450 },
    { id: 7, name: 'Wiedikon', lat: 47.3667, lng: 8.5267, demand: 320 },
    { id: 8, name: 'Seefeld', lat: 47.3586, lng: 8.556, demand: 380 },
  ];

  // Initialize Google Map
  useEffect(() => {
    // Check if script already exists
    if (window.google && window.google.maps) {
      initMap();
      return;
    }

    const existingScript = document.querySelector(
      'script[src*="maps.googleapis.com"]'
    );
    if (existingScript) {
      existingScript.addEventListener('load', initMap);
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyB41DRUbKWJHPxaFjMAwdrzWzbVKartNGg&libraries=visualization`;
    script.async = true;
    script.defer = true;
    script.onload = initMap;
    script.onerror = () => {
      console.error('Failed to load Google Maps');
      setMapLoaded(true); // Show fallback
    };
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (mapLoaded && googleMapRef.current) {
      updateHeatmap();
    }
  }, [heatmapHour, mapLoaded]);

  const initMap = () => {
    if (!window.google || !window.google.maps || !mapRef.current) {
      setTimeout(initMap, 500);
      return;
    }

    const map = new window.google.maps.Map(mapRef.current, {
      center: { lat: 47.3769, lng: 8.5417 },
      zoom: 13,
      mapTypeId: 'satellite',
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }],
        },
      ],
    });

    googleMapRef.current = map;

    // Add station markers
    zurichStations.forEach((station) => {
      const marker = new window.google.maps.Marker({
        position: { lat: station.lat, lng: station.lng },
        map: map,
        title: station.name,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: Math.sqrt(station.demand) / 2,
          fillColor: '#10b981',
          fillOpacity: 0.8,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        },
      });

      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="color: #000; padding: 8px;">
            <strong>${station.name}</strong><br/>
            Demand: ${station.demand} trips/day
          </div>
        `,
      });

      marker.addListener('click', () => {
        infoWindow.open(map, marker);
      });
    });

    // Add ETH highlight circle
    new window.google.maps.Circle({
      strokeColor: '#3b82f6',
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor: '#3b82f6',
      fillOpacity: 0.15,
      map: map,
      center: { lat: 47.3769, lng: 8.5487 },
      radius: 500,
    });

    setMapLoaded(true);
    updateHeatmap();
  };

  const updateHeatmap = () => {
    if (!window.google || !googleMapRef.current) return;

    // Generate heatmap data based on hour
    const heatmapData = [];
    const timeMultiplier = heatmapHour >= 7 && heatmapHour <= 18 ? 1.5 : 0.7;

    zurichStations.forEach((station) => {
      const baseWeight = station.demand * timeMultiplier;

      // Add main point
      heatmapData.push({
        location: new window.google.maps.LatLng(station.lat, station.lng),
        weight: baseWeight,
      });

      // Add surrounding points for better visualization
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8;
        const distance = 0.003;
        heatmapData.push({
          location: new window.google.maps.LatLng(
            station.lat + Math.cos(angle) * distance,
            station.lng + Math.sin(angle) * distance
          ),
          weight: baseWeight * 0.5,
        });
      }
    });

    // Remove old heatmap if exists
    if (window.heatmapLayer) {
      window.heatmapLayer.setMap(null);
    }

    // Create new heatmap
    window.heatmapLayer = new window.google.maps.visualization.HeatmapLayer({
      data: heatmapData,
      map: googleMapRef.current,
      radius: 40,
      opacity: 0.7,
      gradient: [
        'rgba(0, 0, 255, 0)',
        'rgba(0, 0, 255, 1)',
        'rgba(0, 255, 255, 1)',
        'rgba(0, 255, 0, 1)',
        'rgba(255, 255, 0, 1)',
        'rgba(255, 165, 0, 1)',
        'rgba(255, 0, 0, 1)',
      ],
    });
  };

  // Temporal demand data
  const demandData = [
    { hour: '00:00', current: 12, predicted: 15, causal: 18 },
    { hour: '04:00', current: 8, predicted: 10, causal: 12 },
    { hour: '08:00', current: 45, predicted: 52, causal: 58 },
    { hour: '12:00', current: 38, predicted: 42, causal: 48 },
    { hour: '16:00', current: 52, predicted: 58, causal: 65 },
    { hour: '20:00', current: 35, predicted: 38, causal: 42 },
    { hour: '23:00', current: 18, predicted: 20, causal: 23 },
  ];

  // Station impact analysis
  const stationImpact = [
    { station: 'ETH Main', baseline: 450, intervention: 580, lift: 28.9 },
    { station: 'ETH Höng.', baseline: 380, intervention: 420, lift: 10.5 },
    { station: 'HB', baseline: 520, intervention: 650, lift: 25.0 },
    { station: 'Oerlikon', baseline: 290, intervention: 380, lift: 31.0 },
    { station: 'Stadelhofen', baseline: 410, intervention: 490, lift: 19.5 },
  ];

  // Causal effect estimation
  const causalEffects = [
    { factor: 'Station Addition', ate: 0.34, ci_lower: 0.28, ci_upper: 0.4 },
    { factor: 'Vehicle Increase', ate: 0.22, ci_lower: 0.18, ci_upper: 0.26 },
    { factor: 'EV Upgrade', ate: 0.45, ci_lower: 0.39, ci_upper: 0.51 },
    { factor: 'Location Change', ate: 0.18, ci_lower: 0.12, ci_upper: 0.24 },
  ];

  // What-if scenario analysis
  const scenarioData = [
    {
      month: 'Jan',
      current: 3200,
      add_station: 3850,
      add_vehicles: 3520,
      ev_upgrade: 4100,
    },
    {
      month: 'Feb',
      current: 3400,
      add_station: 4100,
      add_vehicles: 3750,
      ev_upgrade: 4350,
    },
    {
      month: 'Mar',
      current: 3800,
      add_station: 4580,
      add_vehicles: 4200,
      ev_upgrade: 4890,
    },
    {
      month: 'Apr',
      current: 4200,
      add_station: 5050,
      add_vehicles: 4650,
      ev_upgrade: 5400,
    },
    {
      month: 'May',
      current: 4500,
      add_station: 5420,
      add_vehicles: 4980,
      ev_upgrade: 5800,
    },
    {
      month: 'Jun',
      current: 4800,
      add_station: 5780,
      add_vehicles: 5310,
      ev_upgrade: 6180,
    },
  ];

  // ML Model Performance
  const modelMetrics = [
    { model: 'Spatial Lag', rmse: 45.2, mae: 32.1, r2: 0.87 },
    { model: 'Causal Forest', rmse: 38.6, mae: 27.4, r2: 0.91 },
    { model: 'GNN-Temporal', rmse: 32.8, mae: 23.5, r2: 0.94 },
    { model: 'Spatio-Temporal', rmse: 28.4, mae: 19.8, r2: 0.96 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              ETH Zürich: Spatio-Temporal EV Car-Sharing Demand
            </h1>
            <p className="text-blue-200 text-lg">
              Causal Modeling & Decision Support System - Zürich Mobility
              Network
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-blue-300 font-semibold">
              ETH Zürich Research
            </div>
            <div className="text-xs text-blue-400">Prof. Dr. Martin Raubal</div>
            <div className="text-xs text-blue-400">
              Geoinformation Engineering
            </div>
          </div>
        </div>

        {/* Control Panel */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20">
          <div className="grid grid-cols-5 gap-4">
            <div>
              <label className="text-sm text-blue-200 block mb-1">
                Station
              </label>
              <select
                value={selectedStation}
                onChange={(e) => setSelectedStation(e.target.value)}
                className="w-full bg-slate-800/50 text-white rounded px-3 py-2 border border-blue-500/30"
              >
                {zurichStations.map((s) => (
                  <option key={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm text-blue-200 block mb-1">
                Time Range
              </label>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="w-full bg-slate-800/50 text-white rounded px-3 py-2 border border-blue-500/30"
              >
                <option value="day">Daily</option>
                <option value="week">Weekly</option>
                <option value="month">Monthly</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-blue-200 block mb-1">
                Heatmap Hour
              </label>
              <select
                value={heatmapHour}
                onChange={(e) => setHeatmapHour(Number(e.target.value))}
                className="w-full bg-slate-800/50 text-white rounded px-3 py-2 border border-blue-500/30"
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>
                    {String(i).padStart(2, '0')}:00
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm text-blue-200 block mb-1">
                Intervention Type
              </label>
              <select
                value={interventionType}
                onChange={(e) => setInterventionType(e.target.value)}
                className="w-full bg-slate-800/50 text-white rounded px-3 py-2 border border-blue-500/30"
              >
                <option value="station">Add Station</option>
                <option value="vehicle">Add Vehicles</option>
                <option value="ev">EV Upgrade</option>
                <option value="location">Relocate</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-blue-200 block mb-1">
                Scenario
              </label>
              <select
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
                className="w-full bg-slate-800/50 text-white rounded px-3 py-2 border border-blue-500/30"
              >
                <option value="current">Current State</option>
                <option value="optimistic">Optimistic</option>
                <option value="pessimistic">Pessimistic</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-md rounded-lg p-6 border border-blue-400/30">
          <div className="flex items-center justify-between mb-3">
            <Users className="text-blue-300" size={32} />
            <span className="text-green-400 text-sm font-semibold">+28.4%</span>
          </div>
          <div className="text-3xl font-bold text-white mb-1">4,521</div>
          <div className="text-blue-200 text-sm">Total Trips (Weekly)</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 backdrop-blur-md rounded-lg p-6 border border-purple-400/30">
          <div className="flex items-center justify-between mb-3">
            <Car className="text-purple-300" size={32} />
            <span className="text-green-400 text-sm font-semibold">+15.2%</span>
          </div>
          <div className="text-3xl font-bold text-white mb-1">89.3%</div>
          <div className="text-purple-200 text-sm">Fleet Utilization</div>
        </div>

        <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 backdrop-blur-md rounded-lg p-6 border border-green-400/30">
          <div className="flex items-center justify-between mb-3">
            <Zap className="text-green-300" size={32} />
            <span className="text-green-400 text-sm font-semibold">+42.1%</span>
          </div>
          <div className="text-3xl font-bold text-white mb-1">78%</div>
          <div className="text-green-200 text-sm">EV Adoption Rate</div>
        </div>

        <div className="bg-gradient-to-br from-orange-500/20 to-orange-600/20 backdrop-blur-md rounded-lg p-6 border border-orange-400/30">
          <div className="flex items-center justify-between mb-3">
            <Activity className="text-orange-300" size={32} />
            <span className="text-blue-400 text-sm font-semibold">R² 0.96</span>
          </div>
          <div className="text-3xl font-bold text-white mb-1">28.4</div>
          <div className="text-orange-200 text-sm">Model RMSE</div>
        </div>
      </div>

      {/* Zürich Map with Heatmap - Alternative SVG Version */}
      <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-white flex items-center">
            <Satellite className="mr-2 text-green-400" size={20} />
            Zürich EV Demand Heatmap - Geographic View (Hour:{' '}
            {String(heatmapHour).padStart(2, '0')}:00)
          </h3>
          <div className="flex gap-4 text-sm">
            <div className="flex items-center gap-2 bg-slate-800/50 px-3 py-1 rounded">
              <div className="w-3 h-3 rounded-full bg-green-400"></div>
              <span className="text-white">EV Stations</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-800/50 px-3 py-1 rounded">
              <div className="w-3 h-3 rounded-full bg-blue-400"></div>
              <span className="text-white">ETH Campus</span>
            </div>
          </div>
        </div>
        <div
          className="relative bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg overflow-hidden border-4 border-blue-500/30 shadow-2xl"
          style={{ height: '500px' }}
        >
          <svg width="100%" height="100%" viewBox="0 0 800 500">
            {/* Background city map style */}
            <defs>
              <pattern
                id="cityGrid"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="#ffffff08"
                  strokeWidth="1"
                />
              </pattern>
              <radialGradient id="ethGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="800" height="500" fill="url(#cityGrid)" />

            {/* Lake Zurich representation */}
            <ellipse
              cx="500"
              cy="380"
              rx="200"
              ry="100"
              fill="#1e3a8a"
              opacity="0.3"
            />

            {/* Heatmap circles based on time */}
            {zurichStations.map((station, idx) => {
              const intensity =
                heatmapHour >= 7 && heatmapHour <= 18
                  ? station.demand * 1.5
                  : station.demand * 0.7;
              const radius = Math.sqrt(intensity) * 3;
              const color =
                intensity > 700
                  ? '#ef4444'
                  : intensity > 600
                  ? '#f59e0b'
                  : intensity > 500
                  ? '#fbbf24'
                  : intensity > 400
                  ? '#10b981'
                  : intensity > 300
                  ? '#3b82f6'
                  : '#6366f1';

              return (
                <g key={idx}>
                  {/* Heatmap glow effect */}
                  <circle
                    cx={100 + idx * 100}
                    cy={150 + (idx % 2) * 150}
                    r={radius * 1.5}
                    fill={color}
                    opacity="0.2"
                  />
                  <circle
                    cx={100 + idx * 100}
                    cy={150 + (idx % 2) * 150}
                    r={radius}
                    fill={color}
                    opacity="0.4"
                  />
                </g>
              );
            })}

            {/* ETH Main Campus highlight */}
            <circle cx="400" cy="200" r="80" fill="url(#ethGlow)" />
            <circle
              cx="400"
              cy="200"
              r="50"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="3"
              strokeDasharray="5,5"
              opacity="0.8"
            />

            {/* Station markers */}
            {zurichStations.map((station, idx) => {
              const x = 100 + idx * 100;
              const y = 150 + (idx % 2) * 150;
              const size = Math.sqrt(station.demand) / 2;

              return (
                <g key={station.id}>
                  <circle
                    cx={x}
                    cy={y}
                    r={size}
                    fill="#10b981"
                    stroke="#ffffff"
                    strokeWidth="2"
                    opacity="0.9"
                  />
                  <text
                    x={x}
                    y={y - size - 8}
                    fill="#ffffff"
                    fontSize="11"
                    fontWeight="bold"
                    textAnchor="middle"
                    style={{ textShadow: '0 0 4px #000' }}
                  >
                    {station.name}
                  </text>
                  <text
                    x={x}
                    y={y + 4}
                    fill="#ffffff"
                    fontSize="10"
                    textAnchor="middle"
                    fontWeight="500"
                  >
                    {station.demand}
                  </text>
                </g>
              );
            })}

            {/* ETH Logo */}
            <g transform="translate(400, 200)">
              <circle r="30" fill="#0f1c3f" stroke="#fff" strokeWidth="3" />
              <text
                y="8"
                fill="#fff"
                fontSize="18"
                fontWeight="bold"
                textAnchor="middle"
              >
                ETH
              </text>
              <text y="20" fill="#10b981" fontSize="8" textAnchor="middle">
                Main
              </text>
            </g>

            {/* Distance indicators */}
            <line
              x1="400"
              y1="200"
              x2="200"
              y2="150"
              stroke="#3b82f6"
              strokeWidth="2"
              opacity="0.3"
              strokeDasharray="5,5"
            />
            <line
              x1="400"
              y1="200"
              x2="300"
              y2="300"
              stroke="#3b82f6"
              strokeWidth="2"
              opacity="0.3"
              strokeDasharray="5,5"
            />
            <line
              x1="400"
              y1="200"
              x2="500"
              y2="150"
              stroke="#3b82f6"
              strokeWidth="2"
              opacity="0.3"
              strokeDasharray="5,5"
            />
          </svg>

          {/* Info overlay */}
          <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-sm p-3 rounded-lg border border-blue-500/30">
            <div className="text-white text-sm font-semibold mb-1">
              Zürich Mobility Network
            </div>
            <div className="text-blue-300 text-xs">8 Active Stations</div>
            <div className="text-green-400 text-xs">
              Real-time Demand Analysis
            </div>
          </div>
        </div>
        <div className="mt-4 bg-slate-800/50 p-3 rounded-lg">
          <div className="text-xs text-white mb-2 font-semibold">
            Demand Intensity Gradient (Time-dependent)
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-blue-300">Low</span>
            <div
              className="flex-1 h-4 rounded"
              style={{
                background:
                  'linear-gradient(to right, #6366f1, #3b82f6, #10b981, #fbbf24, #f59e0b, #ef4444)',
              }}
            ></div>
            <span className="text-xs text-red-300">High</span>
          </div>
          <div className="text-xs text-gray-400 mt-2">
            Peak hours (7-18:00) show 1.5x demand multiplier
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Temporal Demand Patterns */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
            <Clock className="mr-2 text-blue-400" size={20} />
            Temporal Demand Pattern Analysis
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={demandData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis dataKey="hour" stroke="#93c5fd" />
              <YAxis stroke="#93c5fd" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #3b82f6',
                }}
                labelStyle={{ color: '#93c5fd' }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="current"
                stackId="1"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.6}
                name="Current Demand"
              />
              <Area
                type="monotone"
                dataKey="predicted"
                stackId="2"
                stroke="#8b5cf6"
                fill="#8b5cf6"
                fillOpacity={0.6}
                name="ML Predicted"
              />
              <Area
                type="monotone"
                dataKey="causal"
                stackId="3"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.6}
                name="Causal Estimate"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Causal Effect Estimation */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
            <TrendingUp className="mr-2 text-green-400" size={20} />
            Causal Effect Estimation (ATE with 95% CI)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={causalEffects} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis type="number" stroke="#93c5fd" domain={[0, 0.6]} />
              <YAxis
                type="category"
                dataKey="factor"
                stroke="#93c5fd"
                width={120}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #3b82f6',
                }}
                labelStyle={{ color: '#93c5fd' }}
              />
              <Bar dataKey="ate" fill="#10b981" name="Average Treatment Effect">
                {causalEffects.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'][index]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Station Impact and Scenarios */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Station Impact Analysis */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
            <AlertCircle className="mr-2 text-orange-400" size={20} />
            Station Intervention Impact Analysis
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stationImpact}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis dataKey="station" stroke="#93c5fd" />
              <YAxis stroke="#93c5fd" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #3b82f6',
                }}
                labelStyle={{ color: '#93c5fd' }}
              />
              <Legend />
              <Bar dataKey="baseline" fill="#3b82f6" name="Baseline Demand" />
              <Bar
                dataKey="intervention"
                fill="#10b981"
                name="Post-Intervention"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* What-If Scenario Analysis */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
          <h3 className="text-xl font-semibold text-white mb-4">
            What-If Scenario Simulator
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={scenarioData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis dataKey="month" stroke="#93c5fd" />
              <YAxis stroke="#93c5fd" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #3b82f6',
                }}
                labelStyle={{ color: '#93c5fd' }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="current"
                stroke="#64748b"
                strokeWidth={2}
                name="Current State"
              />
              <Line
                type="monotone"
                dataKey="add_station"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Add Station"
              />
              <Line
                type="monotone"
                dataKey="add_vehicles"
                stroke="#8b5cf6"
                strokeWidth={2}
                name="Add Vehicles"
              />
              <Line
                type="monotone"
                dataKey="ev_upgrade"
                stroke="#10b981"
                strokeWidth={2}
                name="Full EV Upgrade"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ML Model Performance */}
      <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20 mb-6">
        <h3 className="text-xl font-semibold text-white mb-4">
          ML Model Performance Comparison
        </h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={modelMetrics}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
            <XAxis dataKey="model" stroke="#93c5fd" />
            <YAxis stroke="#93c5fd" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #3b82f6',
              }}
              labelStyle={{ color: '#93c5fd' }}
            />
            <Legend />
            <Bar dataKey="rmse" fill="#ef4444" name="RMSE" />
            <Bar dataKey="mae" fill="#f59e0b" name="MAE" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-blue-300 text-sm">
        <p className="font-semibold">
          Dashboard Prototype for ETH Zürich PhD Position - Spatio-Temporal
          Causal Modeling of Shared EV Demand
        </p>
        <p className="text-blue-400 mt-1">
          Chair of Geoinformation Engineering | Prof. Dr. Martin Raubal
        </p>
        <p className="text-blue-400 mt-1">
          Demonstrating expertise in Spatial ML, Causal Inference, GIS, and
          Decision Support Systems
        </p>
        <p className="text-green-400 mt-3 font-semibold">
          Developed by: Maryam Munawerr
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
