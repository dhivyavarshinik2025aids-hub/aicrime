import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  TrendingUp,
  Activity,
  BarChart as BarIcon,
  ShieldAlert,
  Users,
  Compass
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line
} from 'recharts';

interface DistrictStat {
  district: string;
  crimes: number;
  resolved: number;
}

interface WeaponBreakdown {
  name: string;
  value: number;
}

const CrimeAnalytics: React.FC = () => {
  const [districtData, setDistrictData] = useState<DistrictStat[]>([]);
  const [weaponData, setWeaponData] = useState<WeaponBreakdown[]>([]);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [repeatCount, setRepeatCount] = useState(2);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await axios.get('/api/analytics/trends');
        setDistrictData(response.data.districts);
        setWeaponData(response.data.weapon_breakdown);
        setMonthlyData(response.data.monthly);
        setRepeatCount(response.data.repeat_offenders_count);
      } catch (err) {
        console.error('Failed to load analytics trends', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (isLoading) {
    return (
      <div className="flex-1 min-h-screen p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-police-cyan border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-police-cyan font-bold tracking-widest uppercase mt-4">Calibrating Analytics Engines...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-screen p-6 overflow-y-auto">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-wide">JURISDICTION CRIME ANALYTICS</h2>
          <p className="text-xs text-police-cyan font-semibold tracking-wider uppercase mt-1">District aggregates, weapons profiling, and recidivism logs</p>
        </div>
      </div>

      {/* Top Aggregates row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <div className="p-5 rounded-xl glass-panel flex items-center gap-4">
          <div className="p-3.5 rounded-lg bg-police-cyan bg-opacity-10 border border-police-cyan border-opacity-35 text-police-cyan">
            <Users className="w-6.5 h-6.5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest block">Repeat Offenders (recidivism)</span>
            <span className="text-2xl font-extrabold text-white font-mono block mt-1">{repeatCount} Suspects</span>
            <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">High probability of re-offending</span>
          </div>
        </div>

        <div className="p-5 rounded-xl glass-panel flex items-center gap-4">
          <div className="p-3.5 rounded-lg bg-police-blue bg-opacity-10 border border-police-blue border-opacity-35 text-police-blue">
            <Compass className="w-6.5 h-6.5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest block">High Risk Crime Zones</span>
            <span className="text-2xl font-extrabold text-white block mt-1">Koramangala, Peenya</span>
            <span className="text-[10px] text-police-cyan font-semibold block mt-0.5">Focus areas for route patrols</span>
          </div>
        </div>

        <div className="p-5 rounded-xl glass-panel flex items-center gap-4">
          <div className="p-3.5 rounded-lg bg-red-950 bg-opacity-20 border border-red-900 border-opacity-35 text-red-500">
            <ShieldAlert className="w-6.5 h-6.5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest block">Primary Threat Vector</span>
            <span className="text-2xl font-extrabold text-white block mt-1">Cyber Financial Fraud</span>
            <span className="text-[10px] text-red-400 font-semibold block mt-0.5">Comprises 34% of filings</span>
          </div>
        </div>
      </div>

      {/* Districtwise Bar Chart & Weapon Radar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* District wise Comparison (Span 2) */}
        <div className="lg:col-span-2 p-5 rounded-xl glass-panel flex flex-col justify-between h-[400px]">
          <div className="flex items-center gap-2 mb-4">
            <BarIcon className="w-5 h-5 text-police-cyan" />
            <span className="font-extrabold text-sm text-white tracking-wide uppercase">District Wise Incident Comparison</span>
          </div>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E4E8C" opacity={0.15} />
                <XAxis dataKey="district" stroke="#94a3b8" fontSize={10} fontStyle="Outfit" />
                <YAxis stroke="#94a3b8" fontSize={10} fontStyle="Outfit" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(9, 25, 47, 0.95)', border: '1px solid #1E4E8C', borderRadius: '8px' }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Bar name="Reported Incidents" dataKey="crimes" fill="#2979FF" radius={[4, 4, 0, 0]} />
                <Bar name="Resolved Dossiers" dataKey="resolved" fill="#00E5FF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weapon Radar Chart */}
        <div className="p-5 rounded-xl glass-panel flex flex-col justify-between h-[400px]">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-police-cyan" />
            <span className="font-extrabold text-sm text-white tracking-wide uppercase">Weapon Usage Distribution</span>
          </div>
          <div className="flex-1 w-full flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={weaponData}>
                <PolarGrid stroke="#1E4E8C" opacity={0.25} />
                <PolarAngleAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                <PolarRadiusAxis angle={30} domain={[0, 'auto']} stroke="#555" />
                <Radar name="Usage Index" dataKey="value" stroke="#00E5FF" fill="#00E5FF" fillOpacity={0.25} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(9, 25, 47, 0.95)', border: '1px solid #1E4E8C', borderRadius: '8px', color: '#fff' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly Rate trends details */}
      <div className="p-5 rounded-xl glass-panel flex flex-col justify-between h-80">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-police-cyan" />
          <span className="font-extrabold text-sm text-white tracking-wide uppercase">Monthly Historical Incident Density</span>
        </div>
        <div className="flex-1 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E4E8C" opacity={0.15} />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(9, 25, 47, 0.95)', border: '1px solid #1E4E8C', borderRadius: '8px' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Line type="monotone" name="Monthly Crime Count" dataKey="crimes" stroke="#00E5FF" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              <Line type="monotone" name="Monthly Case Clearances" dataKey="resolved" stroke="#2979FF" strokeWidth={2} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default CrimeAnalytics;
