import React, { useState, useEffect } from 'react';
import { Bell, Shield, Calendar, Clock, Terminal } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

interface AlertNotification {
  id: number;
  message: string;
  severity: string;
}

const Navbar: React.FC = () => {
  const { user } = useAuth();
  const [time, setTime] = useState(new Date());
  const [alerts, setAlerts] = useState<AlertNotification[]>([]);
  const [showAlertDropdown, setShowAlertDropdown] = useState(false);

  useEffect(() => {
    // Live clock timer
    const timer = setInterval(() => setTime(new Date()), 1000);

    // Fetch alerts for notification badge
    const fetchAlerts = async () => {
      try {
        const response = await axios.get('/api/dashboard/stats');
        setAlerts(response.data.alerts || []);
      } catch (err) {
        console.error('Failed to fetch dashboard alerts', err);
      }
    };
    fetchAlerts();

    return () => clearInterval(timer);
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'text-red-500 bg-red-950 border-red-800';
      case 'high': return 'text-orange-500 bg-orange-950 border-orange-900';
      default: return 'text-cyan-400 bg-cyan-950 border-cyan-900';
    }
  };

  return (
    <header className="h-16 w-[calc(100%-16rem)] fixed right-0 top-0 glass-panel border-b border-police-cardBorder px-6 flex items-center justify-between z-20 backdrop-blur-md">
      {/* Platform Title */}
      <div className="flex items-center gap-3">
        <Terminal className="w-5 h-5 text-police-cyan filter drop-shadow-[0_0_3px_#00E5FF]" />
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-900 bg-opacity-65 border border-police-cardBorder px-2.5 py-1 rounded">
          Secure Terminal (KSP-SEC-NET)
        </span>
      </div>

      {/* Clock & Notifications */}
      <div className="flex items-center gap-6">
        {/* Live Clock */}
        <div className="hidden md:flex items-center gap-5 text-slate-400 text-xs font-bold tracking-wider">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-police-blue" />
            <span>{time.toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
          </div>
          <div className="flex items-center gap-2 border-l border-police-cardBorder pl-5">
            <Clock className="w-4 h-4 text-police-cyan" />
            <span className="text-police-cyan font-mono tabular-nums">{time.toLocaleTimeString('en-US', { hour12: false })}</span>
          </div>
        </div>

        {/* Alert Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowAlertDropdown(!showAlertDropdown)}
            className="p-2 rounded-lg bg-police-card hover:bg-police-cardBorder text-slate-300 hover:text-white border border-police-cardBorder transition-all duration-300 relative"
          >
            <Bell className="w-5 h-5" />
            {alerts.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center text-[10px] font-extrabold text-white animate-pulse">
                {alerts.length}
              </span>
            )}
          </button>

          {/* Alerts Dropdown */}
          {showAlertDropdown && (
            <div className="absolute right-0 mt-3 w-80 glass-panel-heavy border border-police-cardBorder rounded-xl shadow-2xl overflow-hidden z-50">
              <div className="p-4 border-b border-police-cardBorder flex items-center justify-between">
                <span className="font-bold text-sm tracking-wide text-white">Live Intelligence Alerts</span>
                <span className="text-[10px] font-extrabold text-police-cyan bg-police-cardBorder px-2 py-0.5 rounded-full uppercase tracking-wider">Real-time</span>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {alerts.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 font-semibold">No active warnings detected.</div>
                ) : (
                  alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`p-3.5 border-b border-police-cardBorder text-xs leading-relaxed flex items-start gap-2.5 transition-all duration-200 hover:bg-slate-900`}
                    >
                      <Shield className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-slate-200 font-semibold">{alert.message}</p>
                        <span className={`inline-block text-[9px] font-bold px-1.5 py-0.5 border rounded-full mt-2 uppercase tracking-wide ${getSeverityColor(alert.severity)}`}>
                          {alert.severity}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Current Officer Status badge */}
        {user && (
          <div className="flex items-center gap-3 pl-3 border-l border-police-cardBorder">
            <div className="w-8 h-8 rounded-full bg-police-cardBorder border border-police-cyan border-opacity-35 flex items-center justify-center font-extrabold text-sm text-police-cyan">
              {user.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="hidden lg:flex flex-col">
              <span className="text-xs text-white font-bold tracking-wide leading-none">{user.name}</span>
              <span className="text-[9px] text-police-cyan font-bold tracking-widest uppercase mt-1 leading-none">{user.role}</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
