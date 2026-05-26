import React, { useState } from 'react';
import { Stock } from '../types';
import { ChevronDown, PlusCircle, Layers, CheckCircle } from 'lucide-react';

interface OptionChainProps {
  stock: Stock;
}

export default function OptionChain({ stock }: OptionChainProps) {
  const [contractVolume, setContractVolume] = useState<number>(1);
  const [successAlert, setSuccessAlert] = useState<string | null>(null);

  const STRIKES = [
    { strike: stock.price * 0.95, callBid: stock.price * 0.052, callOI: '14.2K', putBid: stock.price * 0.005, putOI: '4.8K', iv: '21.4%' },
    { strike: stock.price * 0.98, callBid: stock.price * 0.031, callOI: '18.5K', putBid: stock.price * 0.012, putOI: '8.4K', iv: '18.2%' },
    { strike: stock.price * 1.00, callBid: stock.price * 0.018, callOI: '24.1K', putBid: stock.price * 0.018, putOI: '22.8K', iv: '16.5%' }, // ATM
    { strike: stock.price * 1.02, callBid: stock.price * 0.009, callOI: '31.2K', putBid: stock.price * 0.032, putOI: '15.1K', iv: '19.1%' },
    { strike: stock.price * 1.05, callBid: stock.price * 0.003, callOI: '12.8K', putBid: stock.price * 0.058, putOI: '6.2K', iv: '22.5%' }
  ];

  const triggerTradeBuy = (side: 'CALL' | 'PUT', strikePrice: number, prem: number) => {
    const cost = Math.round(prem * contractVolume * 100);
    setSuccessAlert(`🛒 ORDER CONFIRMED: Bought ${contractVolume} Lot of ${stock.symbol} ₹${strikePrice.toFixed(0)} ${side}s. Total Premium Debited: ₹${cost.toLocaleString()}`);
    setTimeout(() => {
      setSuccessAlert(null);
    }, 4500);
  };

  return (
    <div className="glass-panel rounded-xl p-4 border border-slate-800 relative flex flex-col justify-between" id="options-hedging-widget">
      
      {/* Alert Banner */}
      {successAlert && (
        <div className="absolute inset-x-2 top-2 bg-emerald-950 border border-emerald-500/50 text-emerald-400 p-2.5 rounded text-[11px] font-mono flex items-center space-x-2 z-20 animate-bounce">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successAlert}</span>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-sky-400" />
            <span className="text-xs font-mono font-bold text-white tracking-wider">DERIVATIVES ORDER CHAIN (LOTS)</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] text-slate-500 font-mono">LOT SIZE: <span className="text-slate-400">100</span></span>
            <input
              type="number"
              min="1"
              max="50"
              value={contractVolume}
              onChange={(e) => setContractVolume(Math.max(1, Number(e.target.value)))}
              className="w-12 bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-xs text-center font-mono text-sky-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Option Strike Core grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 font-mono">
                <th className="pb-1.5 text-left">CALL OI</th>
                <th className="pb-1.5 text-right font-bold text-emerald-400">CALL PREM</th>
                <th className="pb-1.5 text-center font-bold px-2 text-white">STRIKE</th>
                <th className="pb-1.5 text-left font-bold text-rose-400">PUT PREM</th>
                <th className="pb-1.5 text-right">PUT OI</th>
                <th className="pb-1.5 text-right">IV</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              {STRIKES.map((st, i) => {
                const isAtm = i === 2;
                return (
                  <tr 
                    key={i} 
                    className={`border-b border-slate-800 text-slate-350 hover:bg-slate-900/30 transition-all ${
                      isAtm ? 'bg-sky-500/5' : ''
                    }`}
                  >
                    <td className="py-2.5 text-slate-500 text-left">{st.callOI}</td>
                    <td className="py-2.5 text-right font-bold text-emerald-400">
                      <button 
                        onClick={() => triggerTradeBuy('CALL', st.strike, st.callBid)}
                        className="hover:underline hover:text-emerald-300 font-bold"
                      >
                        ₹{st.callBid.toFixed(1)}
                      </button>
                    </td>
                    <td className="py-2.5 text-center font-bold text-slate-200 px-2">
                       ₹{st.strike.toFixed(0)}
                    </td>
                    <td className="py-2.5 text-left font-bold text-rose-400">
                      <button 
                        onClick={() => triggerTradeBuy('PUT', st.strike, st.putBid)}
                        className="hover:underline hover:text-rose-300 font-bold"
                      >
                        ₹{st.putBid.toFixed(1)}
                      </button>
                    </td>
                    <td className="py-2.5 text-slate-500 text-right">{st.putOI}</td>
                    <td className="py-2.5 text-right text-slate-500">{st.iv}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-slate-950/20 text-[10px] text-slate-500 font-mono rounded p-2 mt-2 border border-slate-800">
        ⚡ Click any premium value directly to execute a simulated options order inside this session. Implied leverage of 100x operates.
      </div>

    </div>
  );
}
