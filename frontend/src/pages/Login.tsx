import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, Mail, KeyRound, Terminal, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpMode, setOtpMode] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAutofill = (role: string) => {
    setErrorMsg('');
    if (role === 'User') {
      setEmail('user@ksp.gov.in');
      setPassword('ksp123');
    } else if (role === 'Admin') {
      setEmail('admin@ksp.gov.in');
      setPassword('ksp123');
    } else {
      setEmail('officer1@ksp.gov.in');
      setPassword('ksp123');
    }
  };

  const handleRequestOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter email and security password.');
      return;
    }
    setIsSubmitting(true);
    // Simulate sending OTP
    setTimeout(() => {
      setIsSubmitting(false);
      setOtpMode(true);
      setErrorMsg('');
    }, 1200);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpMode && otpCode !== '123456' && otpCode !== '1234') {
      setErrorMsg('Invalid OTP. Use mockup code "1234" or "123456".');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    const success = await login(email, password);
    setIsSubmitting(false);

    if (success) {
      navigate('/');
    } else {
      setErrorMsg('Authentication failed. Verify badge credentials and security passphrase.');
      setOtpMode(false);
    }
  };

  return (
    <div className="min-h-screen bg-police-bg flex flex-col justify-center items-center p-6 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-police-dark via-police-bg to-police-bg -z-10" />

      {/* Main Container */}
      <div className="w-full max-w-md p-8 rounded-2xl glass-panel relative">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 p-3.5 rounded-full bg-police-bg border border-police-cyan border-opacity-40 shadow-[0_0_15px_rgba(0,229,255,0.4)]">
          <Shield className="w-9 h-9 text-police-cyan filter drop-shadow-[0_0_3px_#00E5FF]" />
        </div>

        <div className="text-center mt-6 mb-8">
          <h2 className="font-extrabold text-2xl tracking-wide text-white">SYSTEM AUTHENTICATION</h2>
          <p className="text-xs text-police-cyan font-bold tracking-widest uppercase mt-1">Karnataka State Police Command</p>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-950 bg-opacity-40 border border-red-800 text-red-300 text-xs font-semibold leading-normal">
            {errorMsg}
          </div>
        )}

        <form onSubmit={otpMode ? handleLoginSubmit : handleRequestOTP} className="flex flex-col gap-4">
          {!otpMode ? (
            <>
              {/* Email Input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Badge Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@ksp.gov.in"
                    className="w-full pl-10 pr-4 py-3 rounded-lg bg-slate-950 bg-opacity-50 border border-police-cardBorder focus:border-police-cyan focus:outline-none text-sm text-white transition-all duration-300"
                    required
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Security Passphrase</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 rounded-lg bg-slate-950 bg-opacity-50 border border-police-cardBorder focus:border-police-cyan focus:outline-none text-sm text-white transition-all duration-300"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-gradient-to-r from-police-blue to-police-hover text-white font-extrabold text-sm tracking-wider uppercase rounded-lg border border-police-cyan border-opacity-35 hover:shadow-[0_0_15px_rgba(41,121,255,0.4)] disabled:opacity-50 transition-all duration-300 mt-2"
              >
                {isSubmitting ? 'Requesting Security Token...' : 'Authenticate & Request OTP'}
              </button>
            </>
          ) : (
            <>
              {/* OTP Code Input */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">OTP Code (Mock: "1234")</label>
                  <span className="text-[10px] text-green-400 font-extrabold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Sent to encrypted mobile
                  </span>
                </div>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                  <input
                    type="text"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="Enter 4 or 6 digit code"
                    className="w-full pl-10 pr-4 py-3 rounded-lg bg-slate-950 bg-opacity-50 border border-police-cardBorder focus:border-police-cyan focus:outline-none text-sm text-white font-mono tracking-widest transition-all duration-300"
                    required
                    autoFocus
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setOtpMode(false)}
                  className="flex-1 py-3.5 glass-panel text-slate-300 font-extrabold text-xs tracking-wider uppercase rounded-lg hover:bg-police-cardBorder border border-police-cardBorder transition-all duration-300"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3.5 bg-gradient-to-r from-police-cyan to-police-blue text-police-bg font-extrabold text-xs tracking-wider uppercase rounded-lg hover:shadow-[0_0_15px_rgba(0,229,255,0.4)] disabled:opacity-50 transition-all duration-300"
                >
                  {isSubmitting ? 'Verifying...' : 'Verify & Enter Terminal'}
                </button>
              </div>
            </>
          )}
        </form>

        {/* Demo Quick-Login links */}
        <div className="mt-8 border-t border-police-cardBorder border-opacity-40 pt-5">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block text-center mb-3">
            Quick-access profiles (Autofill for evaluation)
          </span>
          <div className="flex justify-between gap-2.5">
            <button
              onClick={() => handleAutofill('Officer')}
              className="flex-1 py-2 rounded bg-police-card text-police-cyan hover:bg-police-cardBorder text-[10px] font-extrabold border border-police-cardBorder transition-all duration-200"
            >
              OFFICER
            </button>
            <button
              onClick={() => handleAutofill('Admin')}
              className="flex-1 py-2 rounded bg-police-card text-police-blue hover:bg-police-cardBorder text-[10px] font-extrabold border border-police-cardBorder transition-all duration-200"
            >
              ADMIN
            </button>
            <button
              onClick={() => handleAutofill('User')}
              className="flex-1 py-2 rounded bg-police-card text-green-400 hover:bg-police-cardBorder text-[10px] font-extrabold border border-police-cardBorder transition-all duration-200"
            >
              USER (CITIZEN)
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider">
        <Terminal className="w-4 h-4" />
        <span>KSP SECURITY ACCESS NODE: SEC-09-KA-IND</span>
      </div>
    </div>
  );
};

export default Login;
