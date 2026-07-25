import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  FileSpreadsheet,
  Download,
  Printer,
  UserCheck
} from 'lucide-react';

interface OfficerReport {
  name: string;
  badge: string;
  rank: string;
  active_cases: number;
}

const Reports: React.FC = () => {
  const [officers, setOfficers] = useState<OfficerReport[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchReportStats = async () => {
      try {
        const statsRes = await axios.get('/api/dashboard/stats');
        setOfficers(statsRes.data.officer_performance || []);
      } catch (err) {
        console.error('Failed to load reports stats', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReportStats();
  }, []);

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      // Trigger browser file download directly from FastAPI FileResponse endpoint
      const token = localStorage.getItem('ksp_token');
      const response = await axios.get('/api/reports/download?format=csv', {
        responseType: 'blob', // Important for file downloads
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `KSP_CrimeVision_Report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Failed to export CSV report', err);
      alert('Error exporting CSV report: unauthorized or server failure.');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="flex-1 min-h-screen p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-police-cyan border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-police-cyan font-bold tracking-widest uppercase mt-4">Generating System Records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-screen p-6 overflow-y-auto print:p-0 print:bg-white print:text-black">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 print:hidden">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-wide">COMPILATION & EXPORT REPORTS</h2>
          <p className="text-xs text-police-cyan font-semibold tracking-wider uppercase mt-1">Generate official CSV archives and printing portfolios</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-lg glass-panel hover:bg-police-cardBorder border border-police-cardBorder text-slate-300 hover:text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all duration-300"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>

          <button
            onClick={handleExportCSV}
            disabled={isExporting}
            className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-police-cyan to-police-blue text-police-bg text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 hover:shadow-[0_0_12px_rgba(0,229,255,0.4)] disabled:opacity-50 transition-all duration-300"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? 'Exporting...' : 'Export CSV Archive'}</span>
          </button>
        </div>
      </div>

      {/* Official Printing Header (Visible ONLY during print layout) */}
      <div className="hidden print:flex flex-col items-center text-center mb-8 border-b-2 border-black pb-5">
        <h1 className="text-2xl font-extrabold tracking-wider">KARNATAKA STATE POLICE (KSP)</h1>
        <h2 className="text-lg font-bold uppercase mt-1">Intelligence Division Analytical Dossier</h2>
        <span className="text-xs text-slate-650 font-bold block mt-2">Generated on: {new Date().toLocaleString()}</span>
      </div>

      {/* Reports Widgets Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Officer efficiency summary */}
        <div className="lg:col-span-2 p-5 rounded-xl glass-panel print:border-none print:shadow-none">
          <div className="flex items-center gap-2 mb-4 print:hidden">
            <UserCheck className="w-5 h-5 text-police-cyan" />
            <span className="font-extrabold text-sm text-white tracking-wide uppercase">Duty Officers Summary List</span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs print:text-black">
              <thead>
                <tr className="bg-slate-950 bg-opacity-65 border-b border-police-cardBorder text-slate-400 font-bold tracking-wider uppercase print:bg-slate-100 print:text-black print:border-black">
                  <th className="p-3">Badge Number</th>
                  <th className="p-3">Officer Name</th>
                  <th className="p-3">Rank Designation</th>
                  <th className="p-3 text-right">Active Caseload</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-police-cardBorder divide-opacity-35 font-medium print:divide-slate-300">
                {officers.map((off, idx) => (
                  <tr key={idx} className="hover:bg-police-card hover:bg-opacity-10 print:hover:bg-transparent">
                    <td className="p-3 font-mono font-bold text-white print:text-black">{off.badge}</td>
                    <td className="p-3 text-slate-200 print:text-black">{off.name}</td>
                    <td className="p-3 text-police-cyan print:text-black">{off.rank}</td>
                    <td className="p-3 text-right font-extrabold font-mono text-white print:text-black">{off.active_cases}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Export details card */}
        <div className="p-5 rounded-xl glass-panel flex flex-col justify-between print:hidden">
          <div className="flex flex-col gap-4 font-semibold text-xs leading-relaxed text-slate-350">
            <div className="flex items-center gap-2 mb-2">
              <FileSpreadsheet className="w-5 h-5 text-police-cyan" />
              <span className="font-extrabold text-sm text-white tracking-wide uppercase">Report Metadata</span>
            </div>

            <div className="p-3 rounded bg-slate-950 bg-opacity-35 border border-police-cardBorder border-opacity-40">
              <span className="font-bold text-white block mb-1">ARCHIVE COMPILATION</span>
              Contains comprehensive coordinates, occurrence date stamps, assigned investigator badge IDs, risk ratings, and resolution statuses of registered FIR files.
            </div>

            <div className="p-3 rounded bg-slate-950 bg-opacity-35 border border-police-cardBorder border-opacity-40">
              <span className="font-bold text-white block mb-1">ENCRYPTION TYPE</span>
              AES-256 local transit encryption. Logs audit entry detailing officer badge identification upon downloading files.
            </div>
          </div>

          <button
            onClick={handleExportCSV}
            className="w-full py-3.5 bg-police-card hover:bg-police-cardBorder border border-police-cardBorder text-police-cyan hover:text-white font-extrabold text-xs tracking-wider uppercase rounded-lg transition-all duration-300 mt-6"
          >
            Download CSV Dataset
          </button>
        </div>
      </div>
    </div>
  );
};

export default Reports;
