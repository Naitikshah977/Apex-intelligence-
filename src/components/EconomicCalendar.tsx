import React from 'react';
import { Calendar, ShieldAlert, ArrowUpRight, TrendingUp } from 'lucide-react';

interface MacroEvent {
  id: string;
  time: string;
  currency: string;
  event: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  previous: string;
  forecast: string;
  actual?: string;
}

export default function EconomicCalendar() {
  const EVENTS: MacroEvent[] = [
    { id: '1', time: '14:30', currency: 'INR', event: 'India Consumer Price Index (YoY)', impact: 'HIGH', previous: '4.83%', forecast: '4.75%', actual: '4.68%' },
    { id: '2', time: '18:00', currency: 'USD', event: 'US Fed Interest Rate Decision', impact: 'HIGH', previous: '5.50%', forecast: '5.25%' },
    { id: '3', time: '19:30', currency: 'USD', event: 'FOMC Press Conference Statement', impact: 'HIGH', previous: '--', forecast: '--' },
    { id: '4', time: '21:00', currency: 'GBP', event: 'BoE Monetary Policy Summary', impact: 'HIGH', previous: '5.25%', forecast: '5.00%' },
    { id: '5', time: 'Tomorrow', currency: 'JPY', event: 'BoJ Monetary Policy Report', impact: 'MEDIUM', previous: '0.10%', forecast: '0.10%' },
    { id: '6', time: 'Tomorrow', currency: 'EUR', event: 'Germany GDP YoY Q1 Final', impact: 'MEDIUM', previous: '-0.2%', forecast: '0.1%' }
  ];

  return (
    <div className="glass-panel rounded-xl p-4 border border-slate-800 relative overflow-hidden" id="economic-calendar-widget">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-sky-400" />
          <span className="text-xs font-mono font-bold text-white tracking-wider">GLOBAL ECONOMIC CALENDAR</span>
        </div>
        <span className="text-[10px] font-mono text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-950/20 border border-emerald-800/15 font-semibold uppercase animate-pulse">May 2026 Live</span>
      </div>

      <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
        {EVENTS.map((ev) => (
          <div key={ev.id} className="bg-slate-950/30 rounded border border-slate-800 p-2.5 flex items-center justify-between hover:border-slate-700 transition-all">
            <div className="space-y-1 flex-1 pr-3">
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-mono bg-slate-900 text-slate-300 px-1 py-0.5 rounded uppercase font-medium">{ev.currency}</span>
                <span className="text-[10px] font-mono text-slate-500">{ev.time}</span>
                <span className={`text-[8px] font-mono px-1 py-0.5 rounded font-extrabold ${
                  ev.impact === 'HIGH' ? 'bg-red-500/10 text-red-400 border border-red-500/25' : 
                  ev.impact === 'MEDIUM' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25' : 
                  'bg-slate-800 text-slate-450'
                }`}>
                  {ev.impact}
                </span>
              </div>
              <span className="text-xs font-sans text-slate-200 font-bold block leading-snug">{ev.event}</span>
            </div>

            <div className="flex items-center space-x-3 text-right">
              <div>
                <span className="text-[9px] text-slate-500 block font-mono">FORECAST</span>
                <span className="text-xs font-mono text-slate-300 font-bold">{ev.forecast}</span>
              </div>
              <div className="border-l border-slate-800 pl-3">
                <span className="text-[9px] text-slate-500 block font-mono">PREVIOUS</span>
                <span className="text-xs font-mono text-slate-400">{ev.previous}</span>
              </div>
              {ev.actual && (
                <div className="border-l border-slate-800 pl-3">
                  <span className="text-[9px] text-slate-500 block font-mono">ACTUAL</span>
                  <span className="text-xs font-mono text-emerald-400 font-bold neon-glow-green">{ev.actual}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
