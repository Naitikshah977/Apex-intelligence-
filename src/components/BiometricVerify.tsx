import React, { useState } from 'react';
import { Fingerprint, CheckCircle2, ShieldClose, RefreshCw, KeyRound } from 'lucide-react';

interface BiometricVerifyProps {
  onVerifySuccess: () => void;
}

export default function BiometricVerify({ onVerifySuccess }: BiometricVerifyProps) {
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'verified' | 'failed'>('idle');
  const [scanPercent, setScanPercent] = useState<number>(0);

  const startScanningProcess = () => {
    if (scanState === 'scanning' || scanState === 'verified') return;
    setScanState('scanning');
    setScanPercent(0);

    const interval = setInterval(() => {
      setScanPercent((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setScanState('verified');
          setTimeout(() => {
            onVerifySuccess();
          }, 1000);
          return 100;
        }
        return prev + 10;
      });
    }, 120);
  };

  return (
    <div className="glass-panel p-6 rounded-xl max-w-sm w-full mx-auto relative border border-sky-500/30 text-center shadow-[0_0_30px_rgba(56,189,248,0.1)] flex flex-col justify-between" id="biometrics-clearance-panel">
      {/* Absolute futuristic matrix mesh background */}
      <div className="absolute inset-0 opacity-5 pointer-events-none matrix-grid" />

      <div className="space-y-4">
        <div className="mx-auto w-12 h-12 bg-sky-950/20 border border-sky-500/30 rounded flex items-center justify-center">
          <KeyRound className="w-5 h-5 text-sky-400" />
        </div>

        <div>
          <span className="text-xs font-mono font-bold text-sky-400 tracking-widest block uppercase">SECURE PASSKEY REQUIRED</span>
          <p className="text-[11px] text-slate-400 font-sans mt-1">
            Institutional access demands active multisig authorization. Scan physical token keyfob database to authorize transaction limits of ₹5,000,000.
          </p>
        </div>

        {/* Biometry tactile button */}
        <button
          onClick={startScanningProcess}
          disabled={scanState === 'verified'}
          className={`mx-auto w-24 h-24 rounded border flex flex-col items-center justify-center relative cursor-pointer group transition-all duration-300 ${
            scanState === 'scanning' ? 'border-sky-500 bg-sky-950/20 shadow-[0_0_20px_rgba(56,189,248,0.3)]' :
            scanState === 'verified' ? 'border-emerald-500 bg-emerald-950/20' :
            'border-slate-800 bg-slate-900 hover:border-sky-500/40 hover:bg-slate-800'
          }`}
        >
          {scanState === 'scanning' && (
            <div 
              className="absolute inset-0 border-y-2 border-sky-400 opacity-60 animate-bounce"
              style={{ clipPath: 'inset(0 0 10% 0)' }}
            />
          )}

          <Fingerprint className={`w-12 h-12 transition-all ${
            scanState === 'scanning' ? 'text-sky-400 scale-105' :
            scanState === 'verified' ? 'text-emerald-400 scale-110' :
            'text-slate-400 group-hover:text-sky-400'
          }`} />

          {scanState === 'scanning' && (
            <span className="text-[9px] font-mono font-bold text-sky-300 mt-1 absolute bottom-2">{scanPercent}%</span>
          )}
        </button>

        <div className="text-xs font-mono">
          {scanState === 'idle' && (
            <span className="text-slate-500">Tap fingerprint to initialize micro-biometrics...</span>
          )}
          {scanState === 'scanning' && (
            <span className="text-sky-400 uppercase animate-pulse">Running hardware telemetry scan...</span>
          )}
          {scanState === 'verified' && (
            <span className="text-emerald-400 uppercase font-bold flex items-center justify-center space-x-1">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Sovereign Access Authorized</span>
            </span>
          )}
        </div>
      </div>

      <div className="border-t border-slate-800 pt-4 mt-2">
        <span className="text-[9px] font-mono text-slate-500">APEX CORE MULTISIG SECURITY TELEMETRY v4.11</span>
      </div>
    </div>
  );
}
