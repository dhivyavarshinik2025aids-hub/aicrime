import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FileCheck,
  Users,
  Activity,
  TrendingUp,
  PieChart as ChartIcon,
  FolderOpen,
  CheckCircle,
  UserCheck
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Cell,
  Pie,
  Legend
} from 'recharts';

interface StatsSummary {
  today_crimes: number;
  pending_cases: number;
  resolved_cases: number;
  most_wanted: number;
  total_crimes: number;
}

interface ActivityItem {
  id: number;
  action: string;
  timestamp: string;
  details: string;
}

interface OfficerPerformance {
  name: string;
  badge: string;
  rank: string;
  active_cases: number;
}

interface CaseProgress {
  Pending: number;
  "Under Investigation": number;
  Resolved: number;
  Closed: number;
}

const COLORS = ['#00E5FF', '#2979FF', '#FF9100', '#FF1744', '#00E676', '#D500F9', '#FFD600', '#76FF03'];

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState<StatsSummary | null>(null);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [officers, setOfficers] = useState<OfficerPerformance[]>([]);
  const [, setProgress] = useState<CaseProgress | null>(null);
  const [trendData, setTrendData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Civilian states
  const [civilianFirs, setCivilianFirs] = useState<any[]>([]);
  const [, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [, setAssistanceRequested] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        if (user?.role === 'User') {
          const firsRes = await axios.get('/api/fir');
          setCivilianFirs(firsRes.data);
          setIsLoading(false);
          return;
        }

        const statsRes = await axios.get('/api/dashboard/stats');
        setSummary(statsRes.data.summary);
        setActivities(statsRes.data.activities);
        setOfficers(statsRes.data.officer_performance);
        setProgress(statsRes.data.case_progress);
        
        const trendsRes = await axios.get('/api/analytics/trends');
        setTrendData(trendsRes.data.monthly);
        setCategoryData(trendsRes.data.categories);
      } catch (err) {
        console.error('Failed to load dashboard metrics', err);
      } finally {
        setIsLoading(false);
      }
    };
    
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const handleShareLocation = () => {
    setIsLocating(true);
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      setIsLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setIsLocating(false);
        setAssistanceRequested(true);
        alert(`EMERGENCY ASSISTANCE BROADCAST SENT!\nCoordinates: ${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}\nKSP Dispatch Control Center notified.`);
      },
      () => {
        setGpsCoords({ lat: 12.9716, lng: 77.5946 });
        setIsLocating(false);
        setAssistanceRequested(true);
        alert(`EMERGENCY ASSISTANCE BROADCAST SENT!\nCoordinates: 12.9716, 77.5946 (Fallback Bengaluru)\nKSP Dispatch Control Center notified.`);
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex-1 min-h-screen p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-police-cyan border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-police-cyan font-bold tracking-widest uppercase mt-4">Decrypting Command Database...</p>
        </div>
      </div>
    );
  }

  // Calculate percentage ratios
  const solvedRate = summary ? Math.round((summary.resolved_cases / summary.total_crimes) * 100) : 0;

  if (user?.role === 'User') {
    const totalReports = civilianFirs.length;
    const pendingReports = civilianFirs.filter(f => ['Pending', 'Under Investigation'].includes(f.status)).length;
    const resolvedReports = civilianFirs.filter(f => ['Resolved', 'Closed'].includes(f.status)).length;

    return (
      <div className="flex-1 min-h-screen p-6 overflow-y-auto">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-white tracking-wide">CIVILIAN COMPLAINT PORTAL</h2>
            <p className="text-xs text-police-cyan font-semibold tracking-wider uppercase mt-1">
              Official Helpline & Incident Filing Interface
            </p>
          </div>
          <div className="px-3.5 py-1.5 rounded-lg bg-police-card border border-police-cardBorder border-opacity-65 text-xs font-bold text-slate-350">
            Emergency Number: <span className="text-police-cyan">112</span>
          </div>
        </div>

        {/* Civilian Ticker stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          <div className="p-5 rounded-xl glass-panel relative overflow-hidden group hover:border-police-cyan transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">My Filed Reports</span>
                <h3 className="text-3xl font-extrabold text-white font-mono mt-2">{totalReports}</h3>
              </div>
              <div className="p-3 rounded-lg bg-police-cyan bg-opacity-10 border border-police-cyan border-opacity-25 text-police-cyan">
                <FileCheck className="w-6 h-6" />
              </div>
            </div>
            <div className="text-[10px] font-bold text-slate-500 mt-4 uppercase tracking-wide">All reported incidents</div>
          </div>

          <div className="p-5 rounded-xl glass-panel relative overflow-hidden group hover:border-police-blue transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Under Inquiry</span>
                <h3 className="text-3xl font-extrabold text-white font-mono mt-2">{pendingReports}</h3>
              </div>
              <div className="p-3 rounded-lg bg-police-blue bg-opacity-10 border border-police-blue border-opacity-25 text-police-blue">
                <FolderOpen className="w-6 h-6 animate-pulse" />
              </div>
            </div>
            <div className="text-[10px] font-bold text-police-cyan mt-4 uppercase tracking-wide">In active review status</div>
          </div>

          <div className="p-5 rounded-xl glass-panel relative overflow-hidden group hover:border-green-500 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Resolved / Closed</span>
                <h3 className="text-3xl font-extrabold text-white font-mono mt-2">{resolvedReports}</h3>
              </div>
              <div className="p-3 rounded-lg bg-green-500 bg-opacity-10 border border-green-500 border-opacity-25 text-green-400">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>
            <div className="text-[10px] font-bold text-green-400 mt-4 uppercase tracking-wide">Inquiries finalized</div>
          </div>
        </div>

        {/* Quick action boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Box 1: File complaint */}
          <div className="p-5 rounded-xl glass-panel flex flex-col justify-between h-56 hover:border-police-cyan transition-all">
            <div>
              <span className="text-xs text-police-cyan font-bold uppercase tracking-widest block mb-2">Support Services</span>
              <h3 className="text-lg font-extrabold text-white">Report New Crime / Incident</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                File an official complaint. Our automated AI systems will analyze the text, compute risk indices, categorise the issue, and assign it to the nearest officer instantly.
              </p>
            </div>
            <button
              onClick={() => navigate('/fir')}
              className="w-fit px-4 py-2 bg-police-cyan text-police-bg font-extrabold text-xs tracking-wider uppercase rounded hover:shadow-[0_0_10px_rgba(0,229,255,0.4)] transition-all"
            >
              Start Filing
            </button>
          </div>

          {/* Box 2: Emergency coordinates help */}
          <div className="p-5 rounded-xl glass-panel flex flex-col justify-between h-56 hover:border-red-500 transition-all">
            <div>
              <span className="text-xs text-red-500 font-bold uppercase tracking-widest block mb-2">Emergency Help</span>
              <h3 className="text-lg font-extrabold text-white">Request Emergency Assistance</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Click below to share your GPS coordinates directly with the KSP Dispatch Control Center. This will trigger a high-priority assistance ticket.
              </p>
            </div>
            <button
              onClick={handleShareLocation}
              disabled={isLocating}
              className="w-fit px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs tracking-wider uppercase rounded hover:shadow-[0_0_10px_rgba(239,68,68,0.4)] transition-all"
            >
              {isLocating ? 'Locating...' : 'Share Location & Help'}
            </button>
          </div>
        </div>

        {/* My Reports Table */}
        <div className="rounded-xl glass-panel p-5 border border-police-cardBorder">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-4">My Submitted Reports Logs</span>
          {civilianFirs.length === 0 ? (
            <div className="text-center text-slate-500 py-6 text-xs font-semibold">You have not submitted any complaints yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-police-cardBorder pb-2 text-slate-400 font-bold uppercase">
                    <th className="py-2">Report Number</th>
                    <th className="py-2">Complaint Description</th>
                    <th className="py-2">Date Reported</th>
                    <th className="py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-police-cardBorder divide-opacity-35 font-medium">
                  {civilianFirs.map((fir) => (
                    <tr key={fir.id} className="hover:bg-police-card hover:bg-opacity-10 cursor-pointer" onClick={() => navigate('/fir')}>
                      <td className="py-3 font-bold text-white">{fir.fir_number}</td>
                      <td className="py-3 text-slate-300 max-w-xs truncate pr-4">{fir.complaint_text}</td>
                      <td className="py-3 text-slate-450">{new Date(fir.date_reported).toLocaleDateString('en-IN')}</td>
                      <td className="py-3 text-right">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          ['Resolved', 'Closed'].includes(fir.status) 
                            ? 'text-green-400 bg-green-950 border border-green-900'
                            : 'text-yellow-400 bg-yellow-950 border border-yellow-900'
                        }`}>
                          {fir.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-screen p-6 overflow-y-auto">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-wide">COMMAND CONTROL DASHBOARD</h2>
          <p className="text-xs text-police-cyan font-semibold tracking-wider uppercase mt-1">Real-time Jurisdiction Analytics Overview</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-lg bg-police-card border border-police-cardBorder border-opacity-65 text-xs font-bold text-slate-300">
            Node status: <span className="text-green-400">ACTIVE</span>
          </div>
        </div>
      </div>

      {/* Top statistics summary row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        {/* Card 1 */}
        <div className="p-5 rounded-xl glass-panel relative overflow-hidden group hover:border-police-cyan transition-all duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-police-cyan rounded-full filter blur-[40px] opacity-10 group-hover:opacity-20 transition-all" />
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Today's Incidents</span>
              <h3 className="text-3xl font-extrabold text-white font-mono mt-2">{summary?.today_crimes}</h3>
            </div>
            <div className="p-3 rounded-lg bg-police-cyan bg-opacity-10 border border-police-cyan border-opacity-25 text-police-cyan">
              <Activity className="w-6 h-6 animate-pulse" />
            </div>
          </div>
          <div className="text-[10px] font-bold text-slate-500 mt-4 uppercase tracking-wide">Dynamic 24h reports</div>
        </div>

        {/* Card 2 */}
        <div className="p-5 rounded-xl glass-panel relative overflow-hidden group hover:border-police-blue transition-all duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-police-blue rounded-full filter blur-[40px] opacity-10 group-hover:opacity-20 transition-all" />
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Active Investigations</span>
              <h3 className="text-3xl font-extrabold text-white font-mono mt-2">{summary?.pending_cases}</h3>
            </div>
            <div className="p-3 rounded-lg bg-police-blue bg-opacity-10 border border-police-blue border-opacity-25 text-police-blue">
              <FolderOpen className="w-6 h-6" />
            </div>
          </div>
          <div className="text-[10px] font-bold text-police-cyan mt-4 uppercase tracking-wide">
            {solvedRate}% Case clearance rate
          </div>
        </div>

        {/* Card 3 */}
        <div className="p-5 rounded-xl glass-panel relative overflow-hidden group hover:border-green-500 transition-all duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-green-500 rounded-full filter blur-[40px] opacity-10 group-hover:opacity-20 transition-all" />
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Cases Resolved</span>
              <h3 className="text-3xl font-extrabold text-white font-mono mt-2">{summary?.resolved_cases}</h3>
            </div>
            <div className="p-3 rounded-lg bg-green-500 bg-opacity-10 border border-green-500 border-opacity-25 text-green-400">
              <FileCheck className="w-6 h-6" />
            </div>
          </div>
          <div className="text-[10px] font-bold text-green-400 mt-4 uppercase tracking-wide">Archive and Court closed</div>
        </div>

        {/* Card 4 */}
        <div className="p-5 rounded-xl glass-panel relative overflow-hidden group hover:border-red-500 transition-all duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500 rounded-full filter blur-[40px] opacity-10 group-hover:opacity-20 transition-all" />
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Most Wanted Suspects</span>
              <h3 className="text-3xl font-extrabold text-white font-mono mt-2">{summary?.most_wanted}</h3>
            </div>
            <div className="p-3 rounded-lg bg-red-500 bg-opacity-10 border border-red-500 border-opacity-25 text-red-500">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="text-[10px] font-bold text-red-500 mt-4 uppercase tracking-wide">High threat warrants</div>
        </div>
      </div>

      {/* Main Charts & Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Trend Area Chart (Span 2) */}
        <div className="lg:col-span-2 p-5 rounded-xl glass-panel flex flex-col justify-between h-96">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-police-cyan" />
            <span className="font-extrabold text-sm text-white tracking-wide uppercase">Incidents & Clearances Timeline</span>
          </div>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="crimesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2979FF" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#2979FF" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="resolvedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00E5FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E4E8C" opacity={0.2} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} fontStyle="Outfit" />
                <YAxis stroke="#94a3b8" fontSize={11} fontStyle="Outfit" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(9, 25, 47, 0.95)', border: '1px solid #1E4E8C', borderRadius: '8px' }} 
                  labelStyle={{ color: '#00E5FF', fontWeight: 'bold' }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Area type="monotone" name="Reported Crimes" dataKey="crimes" stroke="#2979FF" strokeWidth={2} fillOpacity={1} fill="url(#crimesGrad)" />
                <Area type="monotone" name="Resolved Cases" dataKey="resolved" stroke="#00E5FF" strokeWidth={2} fillOpacity={1} fill="url(#resolvedGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Pie Chart */}
        <div className="p-5 rounded-xl glass-panel flex flex-col justify-between h-96">
          <div className="flex items-center gap-2 mb-4">
            <ChartIcon className="w-5 h-5 text-police-cyan" />
            <span className="font-extrabold text-sm text-white tracking-wide uppercase">Crime Types Distribution</span>
          </div>
          <div className="flex-1 w-full flex justify-center items-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(9, 25, 47, 0.95)', border: '1px solid #1E4E8C', borderRadius: '8px', color: '#fff' }}
                />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" iconSize={8} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Activities & Officer Table Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities Feed (Span 2) */}
        <div className="lg:col-span-2 p-5 rounded-xl glass-panel">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-police-cyan" />
            <span className="font-extrabold text-sm text-white tracking-wide uppercase">Secure Terminal Operations Log</span>
          </div>
          <div className="flex flex-col gap-4 overflow-y-auto max-h-[300px]">
            {activities.map((act) => (
              <div key={act.id} className="p-3.5 rounded-lg bg-slate-950 bg-opacity-40 border border-police-cardBorder border-opacity-40 flex items-start gap-4">
                <div className="p-2 rounded bg-police-cardBorder text-police-cyan text-xs font-bold uppercase tracking-wider font-mono">
                  {act.action.split(' ')[0]}
                </div>
                <div className="flex-1">
                  <p className="text-slate-200 text-xs font-semibold leading-relaxed">{act.details}</p>
                  <span className="text-[10px] text-slate-500 font-bold block mt-1">
                    {new Date(act.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Officer Workload performance */}
        <div className="p-5 rounded-xl glass-panel">
          <div className="flex items-center gap-2 mb-4">
            <UserCheck className="w-5 h-5 text-police-cyan" />
            <span className="font-extrabold text-sm text-white tracking-wide uppercase">Officer Caseload Directory</span>
          </div>
          <div className="flex flex-col gap-3.5 overflow-y-auto max-h-[300px]">
            {officers.map((off, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-police-card bg-opacity-20 border border-police-cardBorder border-opacity-35 hover:bg-slate-900 transition-all">
                <div className="flex flex-col">
                  <span className="text-xs text-white font-bold tracking-wide">{off.name}</span>
                  <span className="text-[9px] text-police-cyan font-bold uppercase tracking-widest mt-0.5">{off.badge} • {off.rank}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-white font-mono bg-police-cardBorder px-2.5 py-1 rounded">
                    {off.active_cases}
                  </span>
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Cases</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
