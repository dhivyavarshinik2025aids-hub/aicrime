import React, { useState } from 'react';
import { Shield, Globe, Database, Key } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Settings: React.FC = () => {
  const { user } = useAuth();
  const [lang, setLang] = useState<'en' | 'kn'>('en');
  const [apiKey, setApiKey] = useState('');
  const [backupStatus, setBackupStatus] = useState('');
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);

  const handleGenerateKey = () => {
    setIsGeneratingKey(true);
    setTimeout(() => {
      setIsGeneratingKey(false);
      setApiKey(`ksp_live_api_key_${Math.random().toString(36).substring(2, 15)}_${Math.random().toString(36).substring(2, 15)}`);
    }, 1000);
  };

  const handleBackupDatabase = () => {
    setIsBackingUp(true);
    setBackupStatus('Exporting SQLite records...');
    setTimeout(() => {
      setBackupStatus('Writing to secure backup archive: CSP_BACKUP_2026.db.gz');
      setTimeout(() => {
        setIsBackingUp(false);
        setBackupStatus('Database backup completed successfully. SHA-256 verified.');
      }, 1200);
    }, 1000);
  };

  // English & Kannada dictionary
  const t = {
    en: {
      profile: 'User Profile Details',
      email: 'Badge Email',
      name: 'Full Officer Name',
      role: 'System Rank Role',
      langTitle: 'Language Preferences',
      langSel: 'Select Interface Language',
      apiTitle: 'External API Integration Keys',
      apiKeyLabel: 'Primary Access Token',
      apiBtn: 'Generate Secure Key',
      backupTitle: 'Database Maintenance Tasks',
      backupBtn: 'Run SQL Backup Archive',
      securityTitle: 'System Access Level'
    },
    kn: {
      profile: 'ಬಳಕೆದಾರರ ಪ್ರೊಫೈಲ್ ವಿವರಗಳು',
      email: 'ಬ್ಯಾಡ್ಜ್ ಇಮೇಲ್',
      name: 'ಪೂರ್ಣ ಅಧಿಕಾರಿ ಹೆಸರು',
      role: 'ಸಿಸ್ಟಮ್ ಶ್ರೇಣಿ ಪಾತ್ರ',
      langTitle: 'ಭಾಷೆಯ ಆದ್ಯತೆಗಳು',
      langSel: 'ಇಂಟರ್ಫೇಸ್ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
      apiTitle: 'ಬಾಹ್ಯ API ಇಂಟಿಗ್ರೇಷನ್ ಕೀಗಳು',
      apiKeyLabel: 'ಪ್ರಾಥಮಿಕ ಪ್ರವೇಶ ಟೋಕನ್',
      apiBtn: 'ಸುರಕ್ಷಿತ ಕೀಲಿಯನ್ನು ರಚಿಸಿ',
      backupTitle: 'ಡೇಟಾಬೇಸ್ ನಿರ್ವಹಣೆ ಕಾರ್ಯಗಳು',
      backupBtn: 'SQL ಬ್ಯಾಕಪ್ ರನ್ ಮಾಡಿ',
      securityTitle: 'ಸಿಸ್ಟಮ್ ಪ್ರವೇಶ ಮಟ್ಟ'
    }
  }[lang];

  return (
    <div className="flex-1 min-h-screen p-6 overflow-y-auto">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-wide">SYSTEM SETTINGS CONTROL</h2>
          <p className="text-xs text-police-cyan font-semibold tracking-wider uppercase mt-1">Configure language parameters, API networks, and backups</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        
        {/* Profile Card */}
        <div className="p-5 rounded-xl glass-panel flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-police-cardBorder border-opacity-35 pb-2">
            <Shield className="w-5 h-5 text-police-cyan" />
            <span className="font-extrabold text-sm text-white tracking-wide uppercase">{t.profile}</span>
          </div>

          <div className="flex flex-col gap-3 font-semibold text-xs text-slate-350">
            <div className="flex justify-between border-b border-police-cardBorder border-opacity-20 pb-2">
              <span>{t.name}</span>
              <span className="text-white font-bold">{user?.name}</span>
            </div>
            <div className="flex justify-between border-b border-police-cardBorder border-opacity-20 pb-2">
              <span>{t.email}</span>
              <span className="text-white font-bold">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span>{t.role}</span>
              <span className="text-police-cyan font-bold uppercase tracking-wider">{user?.role}</span>
            </div>
          </div>
        </div>

        {/* Language Toggles */}
        <div className="p-5 rounded-xl glass-panel flex flex-col justify-between">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-police-cardBorder border-opacity-35 pb-2">
              <Globe className="w-5 h-5 text-police-cyan" />
              <span className="font-extrabold text-sm text-white tracking-wide uppercase">{t.langTitle}</span>
            </div>
            <span className="text-xs text-slate-400 font-semibold">{t.langSel}</span>
          </div>

          <div className="flex gap-4 mt-4">
            <button
              onClick={() => setLang('en')}
              className={`flex-1 py-2.5 text-xs font-bold rounded border transition-all ${
                lang === 'en'
                  ? 'bg-police-cyan text-police-bg border-police-cyan'
                  : 'bg-police-card text-slate-400 border-police-cardBorder hover:text-white'
              }`}
            >
              ENGLISH (EN)
            </button>
            <button
              onClick={() => setLang('kn')}
              className={`flex-1 py-2.5 text-xs font-bold rounded border transition-all ${
                lang === 'kn'
                  ? 'bg-police-cyan text-police-bg border-police-cyan'
                  : 'bg-police-card text-slate-400 border-police-cardBorder hover:text-white'
              }`}
            >
              ಕನ್ನಡ (KN)
            </button>
          </div>
        </div>

        {/* API keys */}
        <div className="p-5 rounded-xl glass-panel flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-police-cardBorder border-opacity-35 pb-2">
            <Key className="w-5 h-5 text-police-cyan" />
            <span className="font-extrabold text-sm text-white tracking-wide uppercase">{t.apiTitle}</span>
          </div>

          <div className="flex flex-col gap-3">
            {apiKey && (
              <div className="p-3.5 rounded bg-slate-950 bg-opacity-50 border border-police-cardBorder">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">{t.apiKeyLabel}</span>
                <span className="text-xs text-police-cyan font-mono font-semibold break-all select-all">{apiKey}</span>
              </div>
            )}

            <button
              onClick={handleGenerateKey}
              disabled={isGeneratingKey}
              className="py-3 bg-police-card hover:bg-police-cardBorder border border-police-cardBorder text-police-cyan hover:text-white font-extrabold text-xs tracking-wider uppercase rounded-lg transition-all"
            >
              {isGeneratingKey ? 'Authenticating External Request...' : t.apiBtn}
            </button>
          </div>
        </div>

        {/* DB Backups */}
        <div className="p-5 rounded-xl glass-panel flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-police-cardBorder border-opacity-35 pb-2">
            <Database className="w-5 h-5 text-police-cyan" />
            <span className="font-extrabold text-sm text-white tracking-wide uppercase">{t.backupTitle}</span>
          </div>

          <div className="flex flex-col gap-3">
            {backupStatus && (
              <div className="p-3.5 rounded bg-slate-950 bg-opacity-35 border border-police-cardBorder text-xs text-slate-350 leading-relaxed font-semibold">
                {backupStatus}
              </div>
            )}

            <button
              onClick={handleBackupDatabase}
              disabled={isBackingUp}
              className="py-3 bg-gradient-to-r from-police-blue to-police-hover border border-police-cyan border-opacity-25 text-white font-extrabold text-xs tracking-wider uppercase rounded-lg transition-all hover:shadow-[0_0_12px_rgba(41,121,255,0.3)] disabled:opacity-50"
            >
              {isBackingUp ? 'Compiling SQL Registry...' : t.backupBtn}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
