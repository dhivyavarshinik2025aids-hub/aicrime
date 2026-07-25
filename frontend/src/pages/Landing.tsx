import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Eye, Brain, MapPin, Zap, ArrowRight, Award } from 'lucide-react';

const Landing: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      title: 'Geospatial Heatmapping',
      description: 'Interactive GIS maps displaying crime density, hotspots, and active patrol coordinates in real-time.',
      icon: MapPin,
      color: 'text-police-cyan'
    },
    {
      title: 'Predictive Modeling',
      description: 'AI algorithms forecasting regional crime rates and recommending optimized patrol beats using DBSCAN.',
      icon: Brain,
      color: 'text-police-blue'
    },
    {
      title: 'Natural Language Processing',
      description: 'Automatic classification and text summarization of FIR logs and complaints with semantic similarity linking.',
      icon: Zap,
      color: 'text-amber-400'
    },
    {
      title: 'Criminal Network Graphs',
      description: 'Interactive visualization of associations, active warrants, and crime histories of repeat offenders.',
      icon: Eye,
      color: 'text-emerald-400'
    }
  ];

  return (
    <div className="min-h-screen bg-police-bg flex flex-col text-slate-100 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-police-dark via-police-bg to-police-bg -z-10" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-police-blue rounded-full filter blur-[150px] opacity-10 -z-10 animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-police-cyan rounded-full filter blur-[150px] opacity-10 -z-10 animate-pulse" />

      {/* Header */}
      <header className="p-6 max-w-7xl mx-auto w-full flex items-center justify-between z-10">
        <div className="flex items-center gap-3.5">
          <Shield className="w-8.5 h-8.5 text-police-cyan filter drop-shadow-[0_0_8px_#00E5FF]" />
          <div>
            <span className="font-extrabold text-lg tracking-wider text-white">CRIMEVISION AI</span>
            <span className="block text-[10px] text-police-cyan font-bold tracking-widest uppercase">KSP Intelligence Portal</span>
          </div>
        </div>
        <button
          onClick={() => navigate('/login')}
          className="px-5 py-2.5 rounded-lg border border-police-cyan border-opacity-40 text-police-cyan hover:bg-police-cyan hover:text-police-bg hover:shadow-[0_0_15px_rgba(0,229,255,0.4)] font-bold text-sm tracking-wider uppercase transition-all duration-300"
        >
          Officer Login
        </button>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-12 md:py-24 flex flex-col items-center justify-center text-center z-10">
        {/* Department Badge/Badge text */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-police-card border border-police-cardBorder border-opacity-50 text-xs font-bold text-police-cyan tracking-wider mb-6">
          <Award className="w-4.5 h-4.5" />
          <span>OFFICIAL SYSTEM FOR KARNATAKA STATE POLICE (KSP)</span>
        </div>

        {/* Hero Headline */}
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.1] max-w-4xl">
          AI-Driven <span className="text-transparent bg-clip-text bg-gradient-to-r from-police-cyan to-police-blue filter drop-shadow-[0_2px_15px_rgba(0,229,255,0.2)]">Crime Analytics</span> & Visualization Platform
        </h1>

        {/* Sub-headline */}
        <p className="mt-6 text-base md:text-xl text-slate-400 max-w-2xl font-medium leading-relaxed">
          Unlock intelligence-led policing. Analyze First Information Reports (FIRs), track repeat offenders, map hotspot clusters, and forecast trends with high-fidelity visualization systems.
        </p>

        {/* CTA Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row gap-5">
          <button
            onClick={() => navigate('/login')}
            className="px-7 py-4 rounded-xl bg-gradient-to-r from-police-blue to-police-hover text-white font-extrabold text-sm tracking-wider uppercase flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(41,121,255,0.5)] border border-police-cyan border-opacity-30 transition-all duration-300"
          >
            <span>Access Platform Terminal</span>
            <ArrowRight className="w-4.5 h-4.5" />
          </button>
          <a
            href="#features"
            className="px-7 py-4 rounded-xl glass-panel text-slate-300 hover:text-white hover:bg-police-cardBorder border border-police-cardBorder font-extrabold text-sm tracking-wider uppercase transition-all duration-300 flex items-center justify-center"
          >
            Explore AI Capabilities
          </a>
        </div>

        {/* Stats ticker bar */}
        <div className="mt-16 md:mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-16 w-full max-w-5xl p-8 rounded-2xl glass-panel text-center">
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-police-cyan text-glow-cyan font-mono">150+</div>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-2">Jurisdiction FIRs Analyzed</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-white font-mono">5 SEC</div>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-2">AI Categorization Speed</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-police-blue text-glow-blue font-mono">94%</div>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-2">Hotspot Identification Accuracy</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-white font-mono">100%</div>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-2">Secure Encrypted Audits</div>
          </div>
        </div>
      </main>

      {/* Features Grid */}
      <section id="features" className="py-20 md:py-28 max-w-7xl mx-auto w-full px-6 z-10 border-t border-police-cardBorder border-opacity-30">
        <h2 className="text-center text-3xl md:text-4xl font-extrabold text-white tracking-wider">Advanced AI Integration Services</h2>
        <p className="text-center text-slate-400 text-sm md:text-base font-semibold max-w-xl mx-auto mt-4 leading-relaxed">
          CrimeVision AI leverages state-of-the-art machine learning models directly integrated into our central database structure.
        </p>

        <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div key={idx} className="p-6 rounded-2xl glass-panel hover:bg-slate-900 hover:border-police-cyan hover:border-opacity-35 transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className={`p-3 rounded-xl bg-slate-950 bg-opacity-70 border border-police-cardBorder w-fit ${feature.color}`}>
                    <Icon className="w-6.5 h-6.5" />
                  </div>
                  <h3 className="font-extrabold text-lg text-white mt-5">{feature.title}</h3>
                  <p className="text-xs text-slate-400 font-medium leading-relaxed mt-3">{feature.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="p-8 border-t border-police-cardBorder border-opacity-35 text-center text-xs text-slate-500 font-bold tracking-wide max-w-7xl mx-auto w-full z-10">
        © 2026 Karnataka State Police (KSP) Command Center. Authorized Personnel Only. Classified Information System.
      </footer>
    </div>
  );
};

export default Landing;
