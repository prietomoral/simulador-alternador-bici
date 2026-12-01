import React from 'react';
import type { TelemetryState } from '../types/simulator';

interface BatteryPanelProps {
  telemetry: TelemetryState;
}

export const BatteryPanel: React.FC<BatteryPanelProps> = ({ telemetry }) => {
  const { soc, voltage, netAmps } = telemetry;

  return (
    <section className="bg-[#151e2e] border border-[#243044] rounded-2xl p-3 flex flex-col justify-between min-h-0 shadow-xl">
      <h2 className="text-center text-sm font-extrabold text-white pb-2 border-b border-[#243044] leading-tight shrink-0">
        🔋 Batería del Vehículo (12 V)
      </h2>

      <div className="flex-1 min-h-0 py-3 flex flex-col items-center justify-center">
        <div className="w-36 h-full max-h-[300px] flex flex-col">
          <div className="flex justify-around px-4 shrink-0">
            <div className="w-7 h-2.5 bg-[#ef4444] rounded-t-sm" />
            <div className="w-7 h-2.5 bg-[#64748b] rounded-t-sm" />
          </div>
          <div className="relative flex-1 bg-[#090d16] border-[3px] border-[#94a3b8] rounded-2xl overflow-hidden flex flex-col justify-end p-1.5 shadow-inner">
            <div
              className={`w-full rounded-xl transition-all duration-300 ${
                soc > 50
                  ? 'bg-gradient-to-t from-emerald-600 to-emerald-400'
                  : soc > 20
                  ? 'bg-gradient-to-t from-amber-600 to-amber-400'
                  : 'bg-gradient-to-t from-rose-600 to-rose-400'
              }`}
              style={{ height: `${soc}%` }}
            />
            <div className="absolute top-2.5 inset-x-4 flex justify-between text-lg font-black pointer-events-none">
              <span className="text-[#ef4444]">+</span>
              <span className="text-[#94a3b8]">−</span>
            </div>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-3xl font-black text-white drop-shadow-[0_3px_8px_rgba(0,0,0,0.95)]">
                {soc}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2 shrink-0">
        <div className="bg-[#1e293b] border border-[#334155] rounded-xl py-2 px-2 text-center text-xs font-bold">
          <span className="text-slate-200">Estado: </span>
          <span
            className={
              netAmps > 0.2
                ? 'text-[#22c55e]'
                : netAmps < -0.2
                ? 'text-[#f87171]'
                : 'text-[#38bdf8]'
            }
          >
            {netAmps > 0.2
              ? `Cargando (+${netAmps.toFixed(1)} A)`
              : netAmps < -0.2
              ? `Descargando (${netAmps.toFixed(1)} A)`
              : 'Equilibrio (0.0 A)'}
          </span>
        </div>

        <div className="bg-[#1e293b] border border-[#334155] rounded-xl p-2.5">
          <div className="flex items-baseline justify-between mb-0.5">
            <span className="text-[11px] font-bold text-slate-200">Voltaje en bornes:</span>
            <span className="text-base font-black text-[#38bdf8]">{voltage.toFixed(1)} V</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-tight">
            11.4 V (descarga) hasta 14.4 V (alternador cargando).
          </p>
        </div>
      </div>
    </section>
  );
};