import React from 'react';
import type { TelemetryState } from '../types/simulator';

interface AlternatorPanelProps {
  scopeCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  telemetry: TelemetryState;
  isBasicVersion: boolean;
}

export const AlternatorPanel: React.FC<AlternatorPanelProps> = ({
  scopeCanvasRef,
  telemetry,
  isBasicVersion,
}) => {
  const { rpm, hz, speedPct, generatedAmps, consumedAmps, effortPct, altRectifiedVolts, rotorAngle } = telemetry;

  const getEffortLabel = (pct: number) => {
    if (pct === 0) return 'Muy ligero (0%)';
    if (pct < 30) return `Ligero (${pct}%)`;
    if (pct < 65) return `Moderado (${pct}%)`;
    return `Muy duro (${pct}%)`;
  };

  return (
    <section className="bg-[#151e2e] border border-[#243044] rounded-2xl p-3 flex flex-col justify-between gap-2 min-h-0 shadow-xl">
      <h2 className="text-center text-sm font-extrabold text-white pb-2 border-b border-[#243044] flex items-center justify-center gap-1.5 shrink-0">
        <span className="text-[#94a3b8]">⚙️</span> Alternador y Osciloscopio
      </h2>

      <div className="bg-[#182234] border border-[#28354b] rounded-xl p-2 flex items-center gap-3 shrink-0">
        <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full"
            style={{ transform: `rotate(${(rotorAngle * 180) / Math.PI}deg)` }}
          >
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="10"
              strokeDasharray="14 7"
            />
          </svg>
          <span className="absolute text-sm">⚡</span>
        </div>
        <div>
          <h3 className="text-xs font-extrabold text-white">Rotor del Alternador</h3>
          <p className="text-[11px] text-slate-400">
            {rpm > 0 ? `Girando (${speedPct}%)` : 'En reposo (0%)'}
          </p>
        </div>
      </div>

      {!isBasicVersion && (
        <div className="bg-[#182234] border border-[#28354b] rounded-xl p-2 flex-1 min-h-0 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] shrink-0">
            <span className="font-extrabold text-[#38bdf8]">〰️ Onda rectificada</span>
            <span className="text-slate-300 font-semibold">
              {rpm > 0 ? `${altRectifiedVolts.toFixed(1)} V` : '0 V'}
            </span>
          </div>

          <div className="flex-1 min-h-[65px] my-1 rounded-lg overflow-hidden border border-[#28354b] bg-[#070b14]">
            <canvas ref={scopeCanvasRef} width={320} height={100} className="w-full h-full block" />
          </div>

          <p className="text-[10px] text-slate-300 leading-tight shrink-0">
            Sube <strong className="text-white">Hz</strong> y amplitud al acelerar superando los 12 V.
          </p>
        </div>
      )}

      <div className="bg-[#1e293b] border border-[#334155] rounded-xl p-2 shrink-0">
        <div className="flex justify-between items-center text-[11px] font-bold mb-1">
          <span className="text-slate-200">Velocidad giro:</span>
          <span className="text-xs font-black text-[#38bdf8]">{speedPct}%</span>
        </div>
        <div className="w-full h-1.5 bg-[#0f172a] rounded-full overflow-hidden">
          <div className="h-full bg-[#38bdf8] transition-all duration-150" style={{ width: `${speedPct}%` }} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 shrink-0">
        <div className="bg-[#1e293b] border border-[#334155] rounded-xl p-2">
          <span className="text-[10px] text-slate-300 block">Revoluciones:</span>
          <span className="text-sm font-black text-[#facc15] block my-0.5">{rpm} RPM</span>
          <div className="w-full h-1 bg-[#0f172a] rounded-full overflow-hidden">
            <div className="h-full bg-[#facc15] transition-all duration-150" style={{ width: `${speedPct}%` }} />
          </div>
        </div>

        <div className="bg-[#1e293b] border border-[#334155] rounded-xl p-2">
          <span className="text-[10px] text-slate-300 block">Frecuencia:</span>
          <span className="text-sm font-black text-[#facc15] block my-0.5">{hz} Hz</span>
          <div className="w-full h-1 bg-[#0f172a] rounded-full overflow-hidden">
            <div className="h-full bg-[#facc15] transition-all duration-150" style={{ width: `${speedPct}%` }} />
          </div>
        </div>
      </div>

      <div className="bg-[#1e293b] border border-[#334155] rounded-xl p-2 shrink-0">
        <div className="flex justify-between items-center text-[11px] font-bold mb-1">
          <span className="text-slate-200">Corriente generada:</span>
          <span className="text-xs font-black text-[#22c55e]">{generatedAmps.toFixed(1)} A</span>
        </div>
        <div className="w-full h-1.5 bg-[#0f172a] rounded-full overflow-hidden mb-1">
          <div
            className="h-full bg-[#22c55e] transition-all duration-150"
            style={{ width: `${Math.min(100, (generatedAmps / 85) * 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-slate-400">
          <span>Demanda: {consumedAmps.toFixed(1)} A</span>
          <span>Máx.: 85.0 A</span>
        </div>
      </div>

      <div className="bg-[#1e293b] border border-[#854d0e] rounded-xl p-2 shrink-0">
        <div className="flex justify-between items-center text-[11px] font-bold mb-1">
          <span className="text-[#facc15]">🦵 Esfuerzo:</span>
          <span className="text-[11px] font-black text-[#facc15]">{getEffortLabel(effortPct)}</span>
        </div>
        <div className="w-full h-1.5 bg-[#0f172a] rounded-full overflow-hidden mb-1">
          <div
            className="h-full bg-gradient-to-r from-[#facc15] to-[#ef4444] transition-all duration-150"
            style={{ width: `${effortPct}%` }}
          />
        </div>
        <p className="text-[10px] text-slate-300 leading-tight">
          A mayor corriente demandada, más oposición magnética sientes en los pedales.
        </p>
      </div>
    </section>
  );
};