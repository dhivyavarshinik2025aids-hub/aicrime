import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  FileText,
  Plus,
  Search,
  Filter,
  MapPin,
  User,
  Calendar,
  Paperclip,
  CheckCircle,
  Clock,
  X,
  Sparkles,
  Trash2,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Evidence {
  id: number;
  file_name: string;
  description: string;
  similarity_score: number;
}

interface FIR {
  id: number;
  fir_number: string;
  complaint_text: string;
  crime_category: string;
  date_reported: string;
  occurrence_date: string;
  latitude: number;
  longitude: number;
  assigned_officer_id: number;
  severity: string;
  status: string;
  summary: string;
  risk_score: number;
  evidences: Evidence[];
}

const CRIME_CATEGORIES = ["Cyber Crime", "Theft", "Assault", "Narcotics", "Robbery", "Murder", "Extortion", "Kidnapping"];
const SEVERITIES = ["Low", "Medium", "High", "Critical"];
const STATUSES = ["Pending", "Under Investigation", "Resolved", "Closed"];

const FIRManagement: React.FC = () => {
  const { user } = useAuth();
  const [firs, setFirs] = useState<FIR[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  
  const [showRegisterPanel, setShowRegisterPanel] = useState(false);
  const [selectedFir, setSelectedFir] = useState<FIR | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // New FIR Form State
  const [complaintText, setComplaintText] = useState('');
  const [occurrenceDate, setOccurrenceDate] = useState('');
  const [severity, setSeverity] = useState('Medium');
  const [latitude, setLatitude] = useState(12.9716);
  const [longitude, setLongitude] = useState(77.5946);
  const [aiPreviewCategory, setAiPreviewCategory] = useState('');
  const [aiPreviewRisk, setAiPreviewRisk] = useState(5.0);

  // Evidence Upload Form State
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [evidenceDesc, setEvidenceDesc] = useState('');
  const [isUploadingEvidence, setIsUploadingEvidence] = useState(false);

  useEffect(() => {
    fetchFirs();
  }, [categoryFilter, statusFilter, severityFilter, searchQuery]);

  // Debounced/dynamic AI category suggestion preview in form
  useEffect(() => {
    if (complaintText.length < 15) {
      setAiPreviewCategory('');
      return;
    }

    // Rules-based frontend mockup of category prediction before posting
    const text = complaintText.toLowerCase();
    let category = 'Theft';
    let risk = 4.5;

    if (text.includes('phishing') || text.includes('hack') || text.includes('online') || text.includes('crypto') || text.includes('transaction') || text.includes('ransomware')) {
      category = 'Cyber Crime';
      risk = 5.5;
    } else if (text.includes('assault') || text.includes('beat') || text.includes('fight') || text.includes('injur') || text.includes('struck')) {
      category = 'Assault';
      risk = 6.2;
    } else if (text.includes('ganja') || text.includes('drug') || text.includes('narcotic') || text.includes('cocaine') || text.includes('smuggl')) {
      category = 'Narcotics';
      risk = 7.8;
    } else if (text.includes('rob') || text.includes('snatch') || text.includes('knife') || text.includes('armed')) {
      category = 'Robbery';
      risk = 7.2;
    } else if (text.includes('dead') || text.includes('murder') || text.includes('stab') || text.includes('kill') || text.includes('shoot')) {
      category = 'Murder';
      risk = 9.5;
    } else if (text.includes('blackmail') || text.includes('extort') || text.includes('threat') || text.includes('hafta')) {
      category = 'Extortion';
      risk = 6.5;
    } else if (text.includes('kidnap') || text.includes('abduct') || text.includes('hostage')) {
      category = 'Kidnapping';
      risk = 8.5;
    }

    if (severity === 'Critical') risk += 1.5;
    if (severity === 'Low') risk -= 1.5;
    
    setAiPreviewCategory(category);
    setAiPreviewRisk(Number(Math.min(Math.max(risk, 1.0), 10.0).toFixed(1)));

  }, [complaintText, severity]);

  const fetchFirs = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('/api/fir', {
        params: {
          category: categoryFilter || undefined,
          status: statusFilter || undefined,
          severity: severityFilter || undefined,
          search: searchQuery || undefined
        }
      });
      setFirs(response.data);
    } catch (err) {
      console.error('Failed to load FIR databases', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        complaint_text: complaintText,
        occurrence_date: occurrenceDate ? new Date(occurrenceDate).toISOString() : undefined,
        latitude,
        longitude,
        severity,
        status: 'Pending'
      };
      
      const res = await axios.post('/api/fir', payload);
      // Reset form
      setComplaintText('');
      setOccurrenceDate('');
      setSeverity('Medium');
      setLatitude(12.9716);
      setLongitude(77.5946);
      setShowRegisterPanel(false);
      
      // Reload and display details of new FIR
      fetchFirs();
      setSelectedFir(res.data);
    } catch (err) {
      console.error('Failed to register FIR', err);
    }
  };

  const handleDeleteFir = async (firId: number) => {
    if (!window.confirm("Are you sure you want to permanently delete this FIR from records?")) return;
    try {
      await axios.delete(`/api/fir/${firId}`);
      setSelectedFir(null);
      fetchFirs();
    } catch (err) {
      console.error("Failed to delete FIR", err);
      alert("Failed to delete FIR: Insufficient permissions.");
    }
  };

  const handleAttachEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFir || !evidenceFile) return;

    setIsUploadingEvidence(true);
    const formData = new FormData();
    formData.append('file', evidenceFile);
    if (evidenceDesc) {
      formData.append('description', evidenceDesc);
    }

    try {
      const response = await axios.post(`/api/fir/${selectedFir.id}/evidence`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Update local state of the selected FIR
      const updatedEvidence = [...selectedFir.evidences, response.data];
      setSelectedFir({ ...selectedFir, evidences: updatedEvidence });
      
      // Reset evidence form
      setEvidenceFile(null);
      setEvidenceDesc('');
      
      // Refresh list to keep synced
      fetchFirs();
    } catch (err) {
      console.error('Failed to upload evidence file', err);
    } finally {
      setIsUploadingEvidence(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'resolved':
      case 'closed':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'under investigation':
        return <Clock className="w-4 h-4 text-police-blue animate-pulse" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'text-red-500 bg-red-950 border-red-800';
      case 'high': return 'text-orange-500 bg-orange-950 border-orange-900';
      case 'low': return 'text-green-400 bg-green-950 border-green-900';
      default: return 'text-police-cyan bg-police-card border-police-cardBorder';
    }
  };

  return (
    <div className="flex-1 min-h-screen p-6 overflow-y-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-wide">FIRST INFORMATION REPORT (FIR) UTILITY</h2>
          <p className="text-xs text-police-cyan font-semibold tracking-wider uppercase mt-1">Register, Search, and Audit Station Complaints</p>
        </div>
        <button
          onClick={() => setShowRegisterPanel(true)}
          className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-police-blue to-police-hover border border-police-cyan border-opacity-35 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 hover:shadow-[0_0_10px_rgba(41,121,255,0.3)] transition-all duration-300"
        >
          <Plus className="w-4 h-4" />
          <span>Register New FIR</span>
        </button>
      </div>

      {/* Filter and Search Bar Row */}
      <div className="p-4 rounded-xl glass-panel grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        {/* Search */}
        <div className="relative md:col-span-2">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search FIR number or descriptions..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-950 bg-opacity-40 border border-police-cardBorder focus:border-police-cyan focus:outline-none text-xs text-white"
          />
        </div>

        {/* Category */}
        <div className="relative">
          <Filter className="absolute left-3.5 top-3.5 w-3.5 h-3.5 text-slate-500" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-slate-950 bg-opacity-40 border border-police-cardBorder focus:border-police-cyan focus:outline-none text-xs text-slate-350"
          >
            <option value="">All Categories</option>
            {CRIME_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Status */}
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg bg-slate-950 bg-opacity-40 border border-police-cardBorder focus:border-police-cyan focus:outline-none text-xs text-slate-350"
          >
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Severity */}
        <div className="relative">
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg bg-slate-950 bg-opacity-40 border border-police-cardBorder focus:border-police-cyan focus:outline-none text-xs text-slate-350"
          >
            <option value="">All Severities</option>
            {SEVERITIES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Main Database Table */}
      <div className="rounded-xl glass-panel overflow-hidden border border-police-cardBorder">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-slate-500 font-bold uppercase tracking-wider">
            Fetching official records from KSP-NET...
          </div>
        ) : firs.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500 font-bold uppercase tracking-wider">
            No complaints matching database filter query.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950 bg-opacity-60 border-b border-police-cardBorder text-slate-400 font-bold tracking-wider uppercase">
                  <th className="p-4">FIR Number</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Reported Date</th>
                  <th className="p-4">Risk Index</th>
                  <th className="p-4">Severity</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-police-cardBorder divide-opacity-35 font-medium">
                {firs.map((fir) => (
                  <tr 
                    key={fir.id} 
                    className="hover:bg-police-card hover:bg-opacity-20 cursor-pointer transition-all duration-150"
                    onClick={() => setSelectedFir(fir)}
                  >
                    <td className="p-4 font-bold text-white tracking-wide">{fir.fir_number}</td>
                    <td className="p-4 text-police-cyan">{fir.crime_category}</td>
                    <td className="p-4 text-slate-400">{new Date(fir.date_reported).toLocaleDateString('en-IN')}</td>
                    <td className="p-4 font-bold font-mono">{fir.risk_score} / 10.0</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 border rounded-full text-[10px] font-bold uppercase tracking-wider ${getSeverityBadge(fir.severity)}`}>
                        {fir.severity}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 text-slate-200">
                        {getStatusIcon(fir.status)}
                        <span>{fir.status}</span>
                      </div>
                    </td>
                    <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setSelectedFir(fir)}
                        className="text-police-cyan hover:underline font-bold uppercase tracking-wider mr-4"
                      >
                        Auditing
                      </button>
                      {(user?.role === 'Admin' || user?.role === 'Super Admin') && (
                        <button
                          onClick={() => handleDeleteFir(fir.id)}
                          className="text-red-400 hover:text-red-500 font-bold"
                          title="Delete Record"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slide-out Register Panel */}
      {showRegisterPanel && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-end z-50 animate-fade-in backdrop-blur-xs">
          <div className="w-full max-w-lg h-full glass-panel-heavy p-6 shadow-2xl overflow-y-auto relative flex flex-col justify-between">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between border-b border-police-cardBorder pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-police-cyan" />
                  <span className="font-extrabold text-sm text-white tracking-wide uppercase">Register First Information Report</span>
                </div>
                <button 
                  onClick={() => setShowRegisterPanel(false)}
                  className="p-1 rounded bg-police-card hover:bg-police-cardBorder text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form id="register-fir-form" onSubmit={handleRegisterSubmit} className="flex flex-col gap-4">
                {/* Complaint Text */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Incident Complaint Details</label>
                  <textarea
                    value={complaintText}
                    onChange={(e) => setComplaintText(e.target.value)}
                    placeholder="Describe the complaint in detail. Type phrases like 'hack', 'robbery', 'assault' or 'ganja' to test the real-time AI classification..."
                    className="w-full px-4 py-3 rounded-lg bg-slate-950 bg-opacity-65 border border-police-cardBorder focus:border-police-cyan focus:outline-none text-xs text-white h-32 leading-relaxed"
                    required
                  />
                </div>

                {/* AI Categorization Preview Ticker */}
                {aiPreviewCategory && (
                  <div className="p-3.5 rounded-lg bg-police-cyan bg-opacity-5 border border-police-cyan border-opacity-35 flex items-center justify-between animate-pulse">
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-police-cyan" />
                      <span className="text-[11px] font-bold text-slate-300">
                        AI Categorization preview: <span className="text-police-cyan font-extrabold">{aiPreviewCategory}</span>
                      </span>
                    </div>
                    <span className="text-[10px] font-extrabold font-mono text-police-cyan bg-police-cardBorder px-2 py-0.5 rounded">
                      Risk Index: {aiPreviewRisk}
                    </span>
                  </div>
                )}

                {/* Occurrence date */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Occurrence Date/Time</label>
                  <input
                    type="datetime-local"
                    value={occurrenceDate}
                    onChange={(e) => setOccurrenceDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-950 bg-opacity-65 border border-police-cardBorder focus:border-police-cyan focus:outline-none text-xs text-white"
                  />
                </div>

                {/* Severity */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Initial Severity Level</label>
                  <div className="flex gap-2">
                    {SEVERITIES.map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSeverity(s)}
                        className={`flex-1 py-2 text-[10px] font-extrabold rounded border transition-all duration-200 ${
                          severity === s 
                            ? 'bg-police-cyan text-police-bg border-police-cyan'
                            : 'bg-police-card text-slate-400 border-police-cardBorder hover:text-white'
                        }`}
                      >
                        {s.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* GPS Coordinates */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Latitude Coordinates</label>
                    <input
                      type="number"
                      step="any"
                      value={latitude}
                      onChange={(e) => setLatitude(Number(e.target.value))}
                      className="w-full px-4 py-2.5 rounded-lg bg-slate-950 bg-opacity-65 border border-police-cardBorder focus:border-police-cyan focus:outline-none text-xs text-white font-mono"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Longitude Coordinates</label>
                    <input
                      type="number"
                      step="any"
                      value={longitude}
                      onChange={(e) => setLongitude(Number(e.target.value))}
                      className="w-full px-4 py-2.5 rounded-lg bg-slate-950 bg-opacity-65 border border-police-cardBorder focus:border-police-cyan focus:outline-none text-xs text-white font-mono"
                      required
                    />
                  </div>
                </div>
              </form>
            </div>

            <div className="border-t border-police-cardBorder pt-4 mt-6 flex gap-4">
              <button
                type="button"
                onClick={() => setShowRegisterPanel(false)}
                className="flex-1 py-3 border border-police-cardBorder rounded-lg text-xs font-bold uppercase text-slate-350 hover:bg-police-card"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="register-fir-form"
                className="flex-1 py-3 bg-gradient-to-r from-police-cyan to-police-blue rounded-lg text-xs font-extrabold uppercase text-police-bg hover:shadow-[0_0_10px_rgba(0,229,255,0.4)]"
              >
                File FIR Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Timeline & Evidence Audit Modal */}
      {selectedFir && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center p-6 z-50 animate-fade-in backdrop-blur-xs">
          <div className="w-full max-w-3xl h-[85vh] glass-panel-heavy p-6 shadow-2xl rounded-2xl flex flex-col justify-between relative">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-police-cardBorder pb-4">
              <div className="flex items-center gap-3">
                <FileText className="w-5.5 h-5.5 text-police-cyan" />
                <div>
                  <h3 className="font-extrabold text-sm text-white tracking-wide uppercase">Audit Incident Record: {selectedFir.fir_number}</h3>
                  <span className="text-[10px] text-police-cyan font-bold tracking-widest uppercase">KSP Internal Dossier</span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedFir(null)}
                className="p-1 rounded bg-police-card hover:bg-police-cardBorder text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable details */}
            <div className="flex-1 overflow-y-auto py-5 grid grid-cols-1 md:grid-cols-5 gap-6">
              {/* Left Column: Complaint & Summary */}
              <div className="md:col-span-3 flex flex-col gap-5">
                <div className="p-4 rounded-xl bg-slate-950 bg-opacity-40 border border-police-cardBorder border-opacity-50">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Original Incident Statement</span>
                  <p className="text-xs text-slate-250 leading-relaxed font-semibold">{selectedFir.complaint_text}</p>
                </div>

                <div className="p-4 rounded-xl bg-police-cyan bg-opacity-5 border border-police-cyan border-opacity-20 relative">
                  <div className="absolute top-4 right-4 text-[10px] font-bold text-police-cyan bg-police-cardBorder px-2 py-0.5 border border-police-cyan border-opacity-30 rounded-full">
                    AI SUMMARY
                  </div>
                  <span className="text-[9px] font-bold text-police-cyan uppercase tracking-widest block mb-2">Automated NLP Analysis</span>
                  <p className="text-xs text-slate-300 leading-relaxed font-semibold pr-16">{selectedFir.summary}</p>
                </div>

                {/* Evidence Vault */}
                <div>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-3">Linked Forensic Evidence</span>
                  <div className="flex flex-col gap-2">
                    {selectedFir.evidences.length === 0 ? (
                      <div className="p-4 rounded-lg bg-police-card bg-opacity-10 border border-police-cardBorder border-opacity-30 text-center text-slate-500 text-xs font-semibold">
                        No physical or cyber evidences attached to current record.
                      </div>
                    ) : (
                      selectedFir.evidences.map((ev) => (
                        <div key={ev.id} className="p-3 rounded-lg bg-police-card bg-opacity-25 border border-police-cardBorder border-opacity-50 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Paperclip className="w-4 h-4 text-police-cyan" />
                            <div className="flex flex-col">
                              <span className="text-xs text-white font-semibold">{ev.file_name}</span>
                              <span className="text-[10px] text-slate-500 mt-0.5">{ev.description || 'Forensic Exhibit'}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] font-extrabold font-mono text-green-400 block">
                              Similarity: {Math.round(ev.similarity_score * 100)}%
                            </span>
                            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mt-0.5">AI Index Match</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add Evidence Form */}
                  <form onSubmit={handleAttachEvidence} className="mt-4 p-3 rounded-xl bg-slate-950 bg-opacity-40 border border-police-cardBorder border-opacity-40 flex flex-col gap-3">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Attach Exhibit/File</span>
                    <div className="grid grid-cols-2 gap-3">
                      <input 
                        type="file"
                        onChange={(e) => setEvidenceFile(e.target.files ? e.target.files[0] : null)}
                        className="text-[10px] text-slate-400 file:mr-3 file:py-1.5 file:px-2.5 file:rounded-md file:border-0 file:text-[10px] file:font-extrabold file:bg-police-cardBorder file:text-police-cyan file:cursor-pointer"
                        required
                      />
                      <input 
                        type="text"
                        value={evidenceDesc}
                        onChange={(e) => setEvidenceDesc(e.target.value)}
                        placeholder="Ex. Bullet shell casing"
                        className="px-2.5 py-1.5 rounded bg-slate-900 border border-police-cardBorder focus:outline-none text-[10px] text-white"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isUploadingEvidence}
                      className="py-1.5 bg-police-cyan hover:bg-police-blue text-police-bg font-extrabold text-[10px] uppercase rounded transition-all"
                    >
                      {isUploadingEvidence ? 'Registering Exhibit...' : 'Upload Evidence Exhibit'}
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: Meta details */}
              <div className="md:col-span-2 flex flex-col gap-4 border-l border-police-cardBorder border-opacity-35 pl-0 md:pl-6">
                {/* Meta block */}
                <div className="flex flex-col gap-3 text-xs bg-police-card bg-opacity-15 p-4 rounded-xl border border-police-cardBorder border-opacity-35">
                  <div className="flex justify-between border-b border-police-cardBorder border-opacity-20 pb-2">
                    <span className="text-slate-400 font-semibold flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Filed Date</span>
                    <span className="text-white font-bold">{new Date(selectedFir.date_reported).toLocaleDateString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between border-b border-police-cardBorder border-opacity-20 pb-2">
                    <span className="text-slate-400 font-semibold flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Coordinates</span>
                    <span className="text-police-cyan font-bold font-mono">{selectedFir.latitude.toFixed(4)}, {selectedFir.longitude.toFixed(4)}</span>
                  </div>

                  {user?.role !== 'User' && (
                    <div className="flex justify-between border-b border-police-cardBorder border-opacity-20 pb-2">
                      <span className="text-slate-400 font-semibold flex items-center gap-1.5"><ShieldAlert className="w-3.5 h-3.5" /> Risk Score</span>
                      <span className="text-red-400 font-extrabold font-mono">{selectedFir.risk_score} / 10.0</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span className="text-slate-400 font-semibold flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Assigned Officer ID</span>
                    <span className="text-white font-bold">Officer #{selectedFir.assigned_officer_id || 'Unassigned'}</span>
                  </div>
                </div>

                {/* Audit trail */}
                {user?.role !== 'User' && (
                  <div className="flex-1 p-4 rounded-xl bg-slate-950 bg-opacity-25 border border-police-cardBorder border-opacity-30">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-3">Case Status Audit Trail</span>
                    <div className="flex flex-col gap-3 font-semibold text-[11px] leading-relaxed">
                      <div className="flex items-start gap-2.5">
                        <div className="w-2 h-2 rounded-full bg-green-400 mt-1.5 flex-shrink-0" />
                        <div>
                          <p className="text-slate-300">FIR registered on KSP system node</p>
                          <span className="text-[9px] text-slate-500 font-bold block mt-0.5">{new Date(selectedFir.date_reported).toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <div className="w-2 h-2 rounded-full bg-police-cyan mt-1.5 flex-shrink-0" />
                        <div>
                          <p className="text-slate-300">AI Risk Assessment: {selectedFir.risk_score}/10 index</p>
                          <span className="text-[9px] text-slate-500 font-bold block mt-0.5">Auto-computed</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <div className="w-2 h-2 rounded-full bg-police-blue mt-1.5 flex-shrink-0" />
                        <div>
                          <p className="text-slate-300">Auto-allocated to nearest available duty investigator</p>
                          <span className="text-[9px] text-slate-500 font-bold block mt-0.5">KSP Load Balancer</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Actions Footer */}
            <div className="border-t border-police-cardBorder pt-4 mt-2 flex justify-between">
              {(user?.role === 'Admin' || user?.role === 'Super Admin') && (
                <button
                  onClick={() => handleDeleteFir(selectedFir.id)}
                  className="px-4 py-2 border border-red-900 bg-red-950 bg-opacity-30 rounded-lg text-xs font-bold uppercase text-red-400 hover:bg-opacity-50"
                >
                  Expunge Record
                </button>
              )}
              <button
                onClick={() => setSelectedFir(null)}
                className="px-5 py-2.5 bg-police-cardBorder hover:bg-police-blue rounded-lg text-xs font-extrabold uppercase text-white transition-all ml-auto"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FIRManagement;
