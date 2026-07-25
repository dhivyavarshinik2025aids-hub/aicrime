import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import L from 'leaflet';
import { Layers, Filter, Compass } from 'lucide-react';

interface FIR {
  id: number;
  fir_number: string;
  crime_category: string;
  latitude: number;
  longitude: number;
  severity: string;
  status: string;
}

interface Hotspot {
  id: number;
  latitude: number;
  longitude: number;
  intensity: string;
  radius: number;
  district: string;
}

interface PatrolRoute {
  id: number;
  name: string;
  route: { lat: number; lng: number }[];
  severity: string;
}

const CRIME_CATEGORIES = ["Cyber Crime", "Theft", "Assault", "Narcotics", "Robbery", "Murder", "Extortion", "Kidnapping"];

const CrimeHeatmap: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const hotspotsLayerRef = useRef<L.LayerGroup | null>(null);
  const routesLayerRef = useRef<L.LayerGroup | null>(null);

  const [firs, setFirs] = useState<FIR[]>([]);
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [routes, setRoutes] = useState<PatrolRoute[]>([]);
  
  // Filters
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showHotspots, setShowHotspots] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showMarkers, setShowMarkers] = useState(true);
  
  const [isLoading, setIsLoading] = useState(true);

  // 1. Fetch initial GIS data
  useEffect(() => {
    const fetchMapData = async () => {
      try {
        const firsRes = await axios.get('/api/fir');
        setFirs(firsRes.data);

        const hotspotsRes = await axios.get('/api/prediction/hotspots');
        setHotspots(hotspotsRes.data);

        const routesRes = await axios.get('/api/prediction/patrol-routes');
        setRoutes(routesRes.data);
      } catch (err) {
        console.error('Failed to load geospatial data', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMapData();
  }, []);

  // 2. Initialize Leaflet Map (One-time)
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Center on Bengaluru Urban coords
    const map = L.map(mapContainerRef.current, {
      zoomControl: false
    }).setView([12.9716, 77.5946], 12);
    
    // Add custom zoom control in bottom right
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Apply premium Dark Mode CartoDB tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; CartoDB &copy; OpenStreetMap'
    }).addTo(map);

    // Initialize layers
    markersLayerRef.current = L.layerGroup().addTo(map);
    hotspotsLayerRef.current = L.layerGroup().addTo(map);
    routesLayerRef.current = L.layerGroup().addTo(map);

    mapRef.current = map;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [isLoading]);

  // 3. Redraw Map elements when filters or visibility toggles change
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear previous layers
    if (markersLayerRef.current) markersLayerRef.current.clearLayers();
    if (hotspotsLayerRef.current) hotspotsLayerRef.current.clearLayers();
    if (routesLayerRef.current) routesLayerRef.current.clearLayers();

    // A. Plot Crime Location Markers
    if (showMarkers && markersLayerRef.current) {
      const filteredFirs = selectedCategory
        ? firs.filter(f => f.crime_category === selectedCategory)
        : firs;

      filteredFirs.forEach((fir) => {
        const markerColor = fir.severity === 'Critical' ? '#FF1744' : fir.severity === 'High' ? '#FF9100' : '#00E5FF';
        
        const circleMarker = L.circleMarker([fir.latitude, fir.longitude], {
          radius: 5,
          fillColor: markerColor,
          color: '#050B14',
          weight: 1.5,
          opacity: 1,
          fillOpacity: 0.95
        });

        const popupContent = `
          <div style="font-family: 'Outfit', sans-serif; min-width: 140px;">
            <b style="color: #fff; font-size: 11px; tracking-wide: 0.5px;">${fir.fir_number}</b>
            <div style="color: #00E5FF; font-size: 10px; font-weight: bold; margin-top: 2px;">${fir.crime_category}</div>
            <div style="color: #cbd5e1; font-size: 9px; margin-top: 6px;">Severity: <span style="font-weight: bold; color: ${markerColor}">${fir.severity}</span></div>
            <div style="color: #94a3b8; font-size: 9px; margin-top: 2px;">Status: ${fir.status}</div>
          </div>
        `;

        circleMarker.bindPopup(popupContent);
        circleMarker.addTo(markersLayerRef.current!);
      });
    }

    // B. Plot AI Hotspot Circles
    if (showHotspots && hotspotsLayerRef.current) {
      hotspots.forEach((hs) => {
        const hsColor = hs.intensity === 'High' ? '#FF1744' : hs.intensity === 'Medium' ? '#FF9100' : '#2979FF';
        
        const circle = L.circle([hs.latitude, hs.longitude], {
          radius: hs.radius,
          fillColor: hsColor,
          color: hsColor,
          weight: 1.5,
          opacity: 0.35,
          fillOpacity: 0.15
        });

        const hsPopup = `
          <div style="font-family: 'Outfit', sans-serif;">
            <b style="color: #fff;">${hs.district}</b>
            <div style="color: #FF9100; font-size: 10px; font-weight: bold; margin-top: 2px;">AI HOTSPOT DENSITY: ${hs.intensity}</div>
            <div style="color: #94a3b8; font-size: 9px; margin-top: 4px;">Effective Radius: ${hs.radius}m</div>
          </div>
        `;
        
        circle.bindPopup(hsPopup);
        circle.addTo(hotspotsLayerRef.current!);
      });
    }

    // C. Plot Patrol Route Lines
    if (showRoutes && routesLayerRef.current) {
      routes.forEach((route) => {
        const routeCoords = route.route.map(pt => [pt.lat, pt.lng] as L.LatLngExpression);
        const routeColor = route.severity === 'High' ? '#FF1744' : '#00E5FF';
        
        const polyline = L.polyline(routeCoords, {
          color: routeColor,
          weight: 3,
          dashArray: '8, 6',
          opacity: 0.7
        });

        const routePopup = `
          <div style="font-family: 'Outfit', sans-serif;">
            <b style="color: #fff;">${route.name}</b>
            <div style="color: #00E5FF; font-size: 10px; font-weight: bold; margin-top: 2px;">Beat Level: ${route.severity} Priority</div>
          </div>
        `;

        polyline.bindPopup(routePopup);
        polyline.addTo(routesLayerRef.current!);
      });
    }

  }, [firs, hotspots, routes, selectedCategory, showHotspots, showRoutes, showMarkers]);

  if (isLoading) {
    return (
      <div className="flex-1 min-h-screen p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-police-cyan border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-police-cyan font-bold tracking-widest uppercase mt-4">Initializing Tactical Maps...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 h-screen relative flex">
      {/* Sidebar Control Panel */}
      <div className="w-80 h-full glass-panel-heavy border-r border-police-cardBorder p-5 flex flex-col justify-between z-10 relative">
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="text-lg font-extrabold text-white tracking-wide uppercase">Tactical Operations Map</h2>
            <span className="text-[10px] text-police-cyan font-bold tracking-widest uppercase">GIS Command Interface</span>
          </div>

          {/* Filter Group */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-police-cardBorder border-opacity-35 pb-2">
              <Filter className="w-4 h-4 text-police-cyan" />
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Crime Type Filter</span>
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 rounded bg-slate-950 border border-police-cardBorder focus:border-police-cyan focus:outline-none text-xs text-white"
            >
              <option value="">Plot All Categories</option>
              {CRIME_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Layer toggles */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-police-cardBorder border-opacity-35 pb-2">
              <Layers className="w-4 h-4 text-police-cyan" />
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Map Layer Overlays</span>
            </div>

            <div className="flex flex-col gap-3 font-semibold text-xs text-slate-400">
              <label className="flex items-center gap-3 cursor-pointer hover:text-white transition-colors">
                <input
                  type="checkbox"
                  checked={showMarkers}
                  onChange={(e) => setShowMarkers(e.target.checked)}
                  className="rounded border-police-cardBorder text-police-cyan focus:ring-0 focus:ring-offset-0 bg-slate-950"
                />
                <span>Individual Incident Markers</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer hover:text-white transition-colors">
                <input
                  type="checkbox"
                  checked={showHotspots}
                  onChange={(e) => setShowHotspots(e.target.checked)}
                  className="rounded border-police-cardBorder text-police-cyan focus:ring-0 focus:ring-offset-0 bg-slate-950"
                />
                <span>AI Hotspot Densities (K-Means)</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer hover:text-white transition-colors">
                <input
                  type="checkbox"
                  checked={showRoutes}
                  onChange={(e) => setShowRoutes(e.target.checked)}
                  className="rounded border-police-cardBorder text-police-cyan focus:ring-0 focus:ring-offset-0 bg-slate-950"
                />
                <span>Recommended Patrol Beats</span>
              </label>
            </div>
          </div>
        </div>

        {/* Tactical status */}
        <div className="p-4 rounded-lg bg-slate-950 bg-opacity-40 border border-police-cardBorder border-opacity-40 text-[10px] leading-relaxed text-slate-400 font-semibold flex items-start gap-2.5">
          <Compass className="w-4 h-4 text-police-cyan flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-extrabold text-white block">BEAT RECOMMENDATION</span>
            Patrol corridor route computations update dynamically based on seeded DBSCAN coordinates and incoming FIR risk scoring.
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div ref={mapContainerRef} className="flex-1 h-full z-0" />
    </div>
  );
};

export default CrimeHeatmap;
