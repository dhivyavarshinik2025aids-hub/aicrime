import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Users,
  Search,
  MapPin,
  Car,
  Share2,
  X,
  FileText
} from 'lucide-react';

interface Criminal {
  id: number;
  first_name: string;
  last_name: string;
  wanted_status: string;
  known_associates: string;
  vehicle_details: string;
  address_history: string;
  photo_url: string;
  alias: string;
  crime_history: string;
}

interface GraphNode {
  id: string;
  label: string;
  wanted_status: string;
  val: number;
  x?: number;
  y?: number;
}

interface GraphLink {
  source: string;
  target: string;
}

const CriminalDatabase: React.FC = () => {
  const [criminals, setCriminals] = useState<Criminal[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [wantedFilter, setWantedFilter] = useState('');
  const [selectedCriminal, setSelectedCriminal] = useState<Criminal | null>(null);
  const [activeTab, setActiveTab] = useState<'profiles' | 'network'>('profiles');
  const [graphData, setGraphData] = useState<{ nodes: GraphNode[]; links: GraphLink[] } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchCriminals();
  }, [searchQuery, wantedFilter]);

  useEffect(() => {
    if (activeTab === 'network') {
      fetchNetworkGraph();
    }
  }, [activeTab]);

  const fetchCriminals = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('/api/criminals', {
        params: {
          search: searchQuery || undefined,
          wanted_status: wantedFilter || undefined
        }
      });
      setCriminals(response.data);
    } catch (err) {
      console.error('Failed to load criminal database', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchNetworkGraph = async () => {
    try {
      const response = await axios.get('/api/criminals/network/graph');
      // Apply a static/circle layout positioning for SVG nodes so they don't overlap
      const data = response.data;
      const nodesCount = data.nodes.length;
      const centerX = 300;
      const centerY = 200;
      const radius = 140;

      const positionedNodes = data.nodes.map((node: GraphNode, index: number) => {
        // Arrange nodes in a beautiful circular formation
        const angle = (index / nodesCount) * 2 * Math.PI;
        return {
          ...node,
          x: centerX + radius * Math.cos(angle) + (node.wanted_status === 'Most Wanted' ? 0 : (Math.random() - 0.5) * 40),
          y: centerY + radius * Math.sin(angle) + (node.wanted_status === 'Most Wanted' ? 0 : (Math.random() - 0.5) * 40)
        };
      });

      // Special central positioning for the primary ring leaders
      const ramesh = positionedNodes.find((n: GraphNode) => n.id.includes('Ramesh'));
      if (ramesh) {
        ramesh.x = centerX;
        ramesh.y = centerY;
      }
      
      const shanti = positionedNodes.find((n: GraphNode) => n.id.includes('Shanti'));
      if (shanti) {
        shanti.x = centerX + 80;
        shanti.y = centerY - 60;
      }

      setGraphData({ nodes: positionedNodes, links: data.links });
    } catch (err) {
      console.error('Failed to load network graph', err);
    }
  };

  const getWantedBadge = (status: string) => {
    switch (status) {
      case 'Most Wanted': return 'text-red-500 bg-red-950 border-red-800';
      case 'Wanted': return 'text-orange-500 bg-orange-950 border-orange-900';
      default: return 'text-slate-400 bg-police-card border-police-cardBorder';
    }
  };

  return (
    <div className="flex-1 min-h-screen p-6 overflow-y-auto">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-wide">JURISDICTION CRIMINAL REGISTER</h2>
          <p className="text-xs text-police-cyan font-semibold tracking-wider uppercase mt-1">Dossiers, Wanted Bulletins, and Associate Linkages</p>
        </div>

        {/* Tab toggles */}
        <div className="flex bg-police-card p-1 rounded-lg border border-police-cardBorder">
          <button
            onClick={() => setActiveTab('profiles')}
            className={`px-4 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'profiles'
                ? 'bg-police-cyan text-police-bg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Profiles Grid
          </button>
          <button
            onClick={() => setActiveTab('network')}
            className={`px-4 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'network'
                ? 'bg-police-cyan text-police-bg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Network Linkages
          </button>
        </div>
      </div>

      {activeTab === 'profiles' ? (
        <>
          {/* Filters */}
          <div className="p-4 rounded-xl glass-panel grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="relative md:col-span-3">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by first name, alias, wanted status..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-950 bg-opacity-40 border border-police-cardBorder focus:border-police-cyan focus:outline-none text-xs text-white"
              />
            </div>
            <select
              value={wantedFilter}
              onChange={(e) => setWantedFilter(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-950 bg-opacity-40 border border-police-cardBorder focus:border-police-cyan focus:outline-none text-xs text-slate-350"
            >
              <option value="">All Statuses</option>
              <option value="Most Wanted">Most Wanted</option>
              <option value="Wanted">Wanted</option>
              <option value="No">No Warrant</option>
            </select>
          </div>

          {/* Profiles Grid */}
          {isLoading ? (
            <div className="p-12 text-center text-xs text-slate-500 font-bold uppercase tracking-wider">
              Decoding Intelligence Files...
            </div>
          ) : criminals.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-500 font-bold uppercase tracking-wider">
              No criminal dossiers match active filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {criminals.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl glass-panel overflow-hidden border border-police-cardBorder hover:border-police-cyan transition-all duration-300 flex flex-col justify-between cursor-pointer group"
                  onClick={() => setSelectedCriminal(c)}
                >
                  <div className="p-5 flex gap-4">
                    {/* Photo placeholder or Unsplay image */}
                    <img 
                      src={c.photo_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'} 
                      alt={c.first_name} 
                      className="w-16 h-20 rounded object-cover border border-police-cardBorder bg-slate-950"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <h3 className="font-extrabold text-sm text-white truncate leading-none group-hover:text-police-cyan transition-colors">
                          {c.first_name} {c.last_name}
                        </h3>
                      </div>
                      <span className="inline-block text-[9px] font-extrabold text-police-cyan bg-police-cardBorder px-2 py-0.5 border border-police-cyan border-opacity-35 rounded-full uppercase tracking-wider mt-1.5">
                        Alias: {c.alias || 'None'}
                      </span>
                      <p className="text-[10px] text-slate-400 font-medium leading-relaxed truncate mt-3.5">
                        {c.crime_history}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-3 border-t border-police-cardBorder bg-slate-950 bg-opacity-40 flex justify-between items-center">
                    <span className={`px-2 py-0.5 border rounded-full text-[9px] font-extrabold uppercase tracking-wide ${getWantedBadge(c.wanted_status)}`}>
                      {c.wanted_status === 'No' ? 'No Active Warrant' : c.wanted_status}
                    </span>
                    <span className="text-[10px] text-police-cyan hover:underline font-bold uppercase tracking-wider">
                      Audit Dossier
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        /* Network linkages visualizer tab */
        <div className="p-6 rounded-xl glass-panel relative min-h-[500px] flex flex-col md:flex-row gap-6">
          <div className="flex-1 relative border border-police-cardBorder rounded-lg bg-slate-950 bg-opacity-40 overflow-hidden flex items-center justify-center">
            {graphData && (
              <svg width="600" height="400" className="max-w-full">
                {/* Render Edges (Links) */}
                {graphData.links.map((link, idx) => {
                  const sourceNode = graphData.nodes.find(n => n.id === link.source);
                  const targetNode = graphData.nodes.find(n => n.id === link.target);
                  if (!sourceNode || !targetNode) return null;
                  return (
                    <line
                      key={`link-${idx}`}
                      x1={sourceNode.x}
                      y1={sourceNode.y}
                      x2={targetNode.x}
                      y2={targetNode.y}
                      stroke="#1E4E8C"
                      strokeWidth="1.5"
                      strokeDasharray="4 2"
                      opacity="0.75"
                    />
                  );
                })}

                {/* Render Nodes */}
                {graphData.nodes.map((node) => (
                  <g key={node.id} className="cursor-pointer group">
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.wanted_status === 'Most Wanted' ? 14 : node.wanted_status === 'Wanted' ? 10 : 8}
                      fill={node.wanted_status === 'Most Wanted' ? '#FF1744' : node.wanted_status === 'Wanted' ? '#FF9100' : '#00E5FF'}
                      stroke="#050B14"
                      strokeWidth="2"
                      className="filter drop-shadow-[0_0_4px_currentColor]"
                    />
                    <text
                      x={node.x}
                      y={(node.y || 0) + 20}
                      fill="#e2e8f0"
                      fontSize="9"
                      fontWeight="bold"
                      textAnchor="middle"
                      className="bg-black select-none pointer-events-none font-sans"
                    >
                      {node.label}
                    </text>
                  </g>
                ))}
              </svg>
            )}
            
            {/* Absolute indicator badge */}
            <div className="absolute top-4 left-4 p-3 rounded-lg bg-police-card bg-opacity-70 border border-police-cardBorder text-slate-350 text-[10px] leading-relaxed font-semibold">
              <span className="font-bold text-white block mb-1">GRAPH SCHEMATIC KEY</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-600 inline-block" /> Red: Most Wanted</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-orange-500 inline-block" /> Orange: Active Warrants</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" /> Cyan: Associated Contacts</span>
            </div>
          </div>

          {/* Network context panel */}
          <div className="w-full md:w-72 flex flex-col gap-4">
            <h3 className="font-extrabold text-sm text-white tracking-wide uppercase">Syndicate Intelligence Analysis</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-semibold">
              AI has structured associations based on known criminal co-occurrence in FIR registries, telephone call metadata records, and arrest records.
            </p>
            <div className="p-4 rounded-xl bg-red-950 bg-opacity-20 border border-red-900 border-opacity-40 text-red-300 text-xs leading-relaxed font-semibold">
              <span className="font-extrabold block mb-1">Ramesh Kumar (Blade Ramesh)</span>
              Identified as the high-centrality connector in Bengaluru Western zones. 3 active associations registered in the last 48 hours.
            </div>
            <div className="p-4 rounded-xl bg-police-cyan bg-opacity-5 border border-police-cyan border-opacity-25 text-slate-300 text-xs leading-relaxed font-semibold">
              <span className="font-extrabold block text-police-cyan mb-1">Shanti Swaroop</span>
              Identified as remote mastermind routing cyber financial transfers to banashankari POS nodes.
            </div>
          </div>
        </div>
      )}

      {/* Detail Dossier Modal */}
      {selectedCriminal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center p-6 z-50 animate-fade-in backdrop-blur-xs">
          <div className="w-full max-w-2xl glass-panel-heavy p-6 shadow-2xl rounded-2xl relative flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-police-cardBorder pb-4 mb-5">
              <div className="flex items-center gap-3">
                <Users className="w-5.5 h-5.5 text-police-cyan" />
                <div>
                  <h3 className="font-extrabold text-sm text-white tracking-wide uppercase">Criminal Dossier: #{selectedCriminal.id}</h3>
                  <span className="text-[10px] text-police-cyan font-bold tracking-widest uppercase">Internal Record</span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedCriminal(null)}
                className="p-1 rounded bg-police-card hover:bg-police-cardBorder text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile contents */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-xs mb-5">
              {/* Photo & Status */}
              <div className="md:col-span-1 flex flex-col gap-3.5 items-center">
                <img 
                  src={selectedCriminal.photo_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'} 
                  alt={selectedCriminal.first_name} 
                  className="w-full aspect-[4/5] rounded object-cover border border-police-cardBorder shadow-md bg-slate-950"
                />
                <span className={`w-full py-1 text-center border rounded-full text-[9px] font-extrabold uppercase tracking-wider ${getWantedBadge(selectedCriminal.wanted_status)}`}>
                  {selectedCriminal.wanted_status === 'No' ? 'No Warrant' : selectedCriminal.wanted_status}
                </span>
              </div>

              {/* Details fields */}
              <div className="md:col-span-3 flex flex-col gap-3 font-semibold">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-950 bg-opacity-30 rounded border border-police-cardBorder border-opacity-40">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1">Full Legal Name</span>
                    <span className="text-white font-extrabold">{selectedCriminal.first_name} {selectedCriminal.last_name}</span>
                  </div>
                  <div className="p-3 bg-slate-950 bg-opacity-30 rounded border border-police-cardBorder border-opacity-40">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1">Alias</span>
                    <span className="text-police-cyan font-bold">{selectedCriminal.alias || 'None'}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-950 bg-opacity-30 rounded border border-police-cardBorder border-opacity-40">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1">Known Vehicle Identifiers</span>
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5"><Car className="w-4 h-4 text-police-cyan" /> {selectedCriminal.vehicle_details || 'No registered vehicles'}</span>
                </div>

                <div className="p-3 bg-slate-950 bg-opacity-30 rounded border border-police-cardBorder border-opacity-40">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1">Last Known Address History</span>
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5"><MapPin className="w-4 h-4 text-police-cyan" /> {selectedCriminal.address_history || 'Unknown/Transient'}</span>
                </div>

                <div className="p-3 bg-slate-950 bg-opacity-30 rounded border border-police-cardBorder border-opacity-40">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1">Known Associates (Link analysis)</span>
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5"><Share2 className="w-4 h-4 text-police-cyan" /> {selectedCriminal.known_associates || 'No active linkages'}</span>
                </div>
              </div>
            </div>

            {/* Crime History summary block */}
            <div className="p-4 rounded-xl bg-police-cyan bg-opacity-5 border border-police-cyan border-opacity-25 mb-6">
              <span className="text-[9px] text-police-cyan font-bold uppercase tracking-widest block mb-2 flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> Criminal Offense Dossier Summary</span>
              <p className="text-xs text-slate-350 leading-relaxed font-semibold">{selectedCriminal.crime_history}</p>
            </div>

            {/* Footer */}
            <div className="flex justify-between items-center border-t border-police-cardBorder pt-4">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">KSP Intelligence Archive Node</span>
              <button
                onClick={() => setSelectedCriminal(null)}
                className="px-5 py-2 bg-police-cardBorder hover:bg-police-blue rounded text-xs font-extrabold uppercase text-white transition-all"
              >
                Close File
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CriminalDatabase;
