import React from 'react';
import { CONSUMERS, type TelemetryState } from '../types/simulator';

interface DrivingPanelProps {
  roadCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  telemetry: TelemetryState;
  activeConsumers: Record<string, boolean>;
  btDeviceName: string | null;
  speedKmh: number;
  pulleyRatio: number;
  onPulleyChange: (val: number) => void;
  onToggleConsumer: (id: string) => void;
  onPedalPulse: () => void;
  onResetSimulation: () => void;
}

export const DrivingPanel: React.FC<DrivingPanelProps> = ({
  roadCanvasRef,
  telemetry,
  activeConsumers,
  btDeviceName,
  speedKmh,
  pulleyRatio,
  onPulleyChange,
  onToggleConsumer,
  onPedalPulse,
  onResetSimulation,
}) => {
  const isGoalReached = telemetry.soc >= 100;

  return (
    <section className="bg-[#151e2e] border border-[#243044] rounded-2xl p-3 flex flex-col justify-between min-h-0 shadow-xl">
      <h2 className="text-center text-sm sm:text-base font-extrabold text-white pb-2 border-b border-[#243044] flex items-center justify-center gap-1.5 shrink-0">
        <span className="text-[#f59e0b]">☀️</span> Vista al Volante y Consumidores del Vehículo
      </h2>

      <div className="flex-1 min-h-[190px] my-2 rounded-xl overflow-hidden border-2 border-[#334155] bg-[#0ea5e9] shadow-inner relative">
        <canvas
          ref={roadCanvasRef}
          width={900}
          height={420}
          className="w-full h-full block"
        />

        {isGoalReached && (
          <div className="absolute inset-x-4 top-14 bg-slate-950/90 border-2 border-[#facc15] rounded-2xl p-3.5 text-center shadow-[0_0_30px_rgba(250,204,21,0.45)] backdrop-blur-sm">
            <div className="text-lg sm:text-xl font-black text-[#facc15] tracking-tight">
              🏆 ¡META ALCANZADA! BATERÍA CARGADA AL 100%
            </div>
            <p className="text-xs text-slate-200 mt-1">
              Has generado suficiente energía eléctrica con tu pedaleo para recargar por completo la batería de 12 V.
            </p>
            <button
              type="button"
              onClick={onResetSimulation}
              className="mt-2.5 bg-[#22c55e] hover:bg-[#4ade80] text-slate-950 font-black text-xs sm:text-sm px-4 py-1.5 rounded-xl shadow transition cursor-pointer"
            >
              🔄 Reiniciar Reto (0%)
            </button>
          </div>
        )}
      </div>

      <div className="bg-[#192336] border border-[#28354b] rounded-xl p-2.5 space-y-2 shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onPedalPulse}
            className={`flex-1 py-2.5 px-4 rounded-xl font-black text-sm sm:text-base tracking-tight transition flex items-center justify-center gap-2 shadow-md cursor-pointer active:scale-[0.99] ${
              btDeviceName
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-[#22c55e] hover:bg-[#4ade80] text-slate-950 shadow-[0_0_16px_rgba(34,197,94,0.3)]'
            }`}
          >
            <span>🚴</span>
            <span>
              {btDeviceName
                ? `Velocímetro BLE Activo (${speedKmh.toFixed(1)} km/h)`
                : 'Pedalear / Acelerar (ESPACIO)'}
            </span>
          </button>

          <div className="bg-[#0f172a] border border-[#1e293b] rounded-xl px-3.5 py-1.5 flex items-center gap-2 shrink-0">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-300">
              CONSUMO TOTAL:
            </span>
            <span className="text-base font-black text-[#facc15]">
              {telemetry.consumedAmps.toFixed(1)} A
            </span>
          </div>

          {btDeviceName && (
            <div className="flex items-center gap-2 bg-[#0f172a] border border-[#1e293b] px-2.5 py-1.5 rounded-xl text-[11px]">
              <span className="text-slate-300 font-bold">Polea 1:{pulleyRatio}</span>
              <input
                type="range"
                min={5}
                max={22}
                value={pulleyRatio}
                onChange={(e) => onPulleyChange(Number(e.target.value))}
                className="w-20 accent-emerald-400 cursor-pointer"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-4 gap-2">
          {CONSUMERS.map((item) => {
            const isOn = activeConsumers[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggleConsumer(item.id)}
                className={`py-1.5 px-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-1.5 ${
                  isOn
                    ? 'bg-[#1e293b] border-[#eab308] shadow-[0_0_10px_rgba(234,179,8,0.2)]'
                    : 'bg-[#172033] border-[#293548] opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-base shrink-0">{item.emoji}</span>
                  <span className="text-xs font-bold text-white truncate">{item.label}</span>
                </div>
                <span className="bg-[#0b1120] border border-[#1e293b] text-slate-200 font-extrabold text-[11px] px-1.5 py-0.5 rounded shrink-0">
                  {item.amps.toFixed(1)} A
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-center text-[10px] text-slate-300 leading-none">
          Pulsa repetidamente{' '}
          <kbd className="bg-[#0f172a] border border-[#334155] px-1 py-0.5 rounded text-[#facc15] font-bold">
            ESPACIO
          </kbd>{' '}
          para pedalear. Enciende varios aparatos (hasta <strong className="text-white">53.0 A</strong>) y observa el esfuerzo necesario.
        </p>
      </div>
    </section>
  );
};