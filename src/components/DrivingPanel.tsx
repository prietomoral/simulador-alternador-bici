import React, { useState, useEffect } from 'react';
import { CONSUMERS, type TelemetryState, type LeaderboardEntry } from '../types/simulator';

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

const STORAGE_KEY = 'ieso_sierra_mesta_top5_ciclistas_v3';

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
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [playerName, setPlayerName] = useState('');
  const [recordSaved, setRecordSaved] = useState(false);

  const isGoalReached = telemetry.soc >= 100;

  useEffect(() => {
    if (!isGoalReached) {
      setRecordSaved(false);
      setPlayerName('');
    }
  }, [isGoalReached]);

  const currentActiveList = CONSUMERS.filter((item) => activeConsumers[item.id]);

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (recordSaved || telemetry.elapsedSeconds <= 0) return;

    const cleanName = playerName.trim() || 'Ciclista Anónimo';
    const activeIds = currentActiveList.map((item) => item.id);
    const totalAmps = currentActiveList.reduce((acc, item) => acc + item.amps, 0);

    const newEntry: LeaderboardEntry = {
      id: Date.now().toString(),
      name: cleanName,
      timeSeconds: telemetry.elapsedSeconds,
      activeConsumerIds: activeIds,
      totalAmps,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updated = [...leaderboard, newEntry]
      .sort((a, b) => a.timeSeconds - b.timeSeconds)
      .slice(0, 5);

    setLeaderboard(updated);
    setRecordSaved(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  };

  const handleClearLeaderboard = () => {
    if (window.confirm('¿Borrar todos los récords guardados del stand?')) {
      setLeaderboard([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const getMedal = (idx: number) => {
    if (idx === 0) return '🥇';
    if (idx === 1) return '🥈';
    if (idx === 2) return '🥉';
    return `${idx + 1}.º`;
  };

  const renderConsumerIcons = (activeIds: string[]) => {
    const usedSet = new Set(activeIds || []);
    return (
      <span className="inline-flex items-center gap-0.5 bg-slate-950/80 border border-slate-700/70 px-1 py-0.5 rounded">
        {CONSUMERS.map((consumer) => {
          const isUsed = usedSet.has(consumer.id);
          return (
            <span
              key={consumer.id}
              title={
                isUsed
                  ? `${consumer.label} activado (${consumer.amps} A)`
                  : `${consumer.label} apagado`
              }
              className={`text-[10px] leading-none transition ${
                isUsed ? 'opacity-100 scale-105' : 'opacity-20 grayscale'
              }`}
            >
              {consumer.emoji}
            </span>
          );
        })}
      </span>
    );
  };

  return (
    <section className="bg-[#151e2e] border border-[#243044] rounded-2xl p-3 flex flex-col justify-between min-h-0 shadow-xl">
      <div className="flex items-center justify-between pb-2 border-b border-[#243044] shrink-0 gap-2">
        <h2 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5">
          <span className="text-[#f59e0b]">☀️</span> Vista al Volante y Consumidores
        </h2>

        {/* CRONÓMETRO EN VIVO */}
        <div className="flex items-center gap-2 bg-[#0b1120] border border-[#334155] px-3 py-1 rounded-lg">
          <span className="text-[11px] font-bold text-slate-300">⏱️ Tiempo:</span>
          <span
            className={`font-mono text-sm sm:text-base font-black ${
              isGoalReached
                ? 'text-[#facc15]'
                : telemetry.elapsedSeconds > 0
                ? 'text-[#38bdf8]'
                : 'text-slate-400'
            }`}
          >
            {telemetry.elapsedSeconds.toFixed(1)} s
          </span>
        </div>
      </div>

      {/* ESCENA DE CONDUCCIÓN + BANNER DE META Y REINICIO OBLIGATORIO */}
      <div className="flex-1 min-h-[165px] my-1.5 rounded-xl overflow-hidden border-2 border-[#334155] bg-[#0ea5e9] shadow-inner relative">
        <canvas
          ref={roadCanvasRef}
          width={900}
          height={420}
          className="w-full h-full block"
        />

        {isGoalReached && (
          <div className="absolute inset-x-4 top-10 bg-slate-950/95 border-2 border-[#facc15] rounded-2xl p-3 text-center shadow-[0_0_30px_rgba(250,204,21,0.5)] backdrop-blur-md">
            <div className="text-base sm:text-lg font-black text-[#facc15] tracking-tight">
              🏆 ¡META ALCANZADA EN {telemetry.elapsedSeconds.toFixed(1)} SEGUNDOS!
            </div>

            {/* ICONOS DE LOS CONSUMIDORES LLEVADOS EN EL RETO */}
            <div className="mt-1.5 flex items-center justify-center gap-2 text-xs text-slate-200">
              <span>Equipamiento activado:</span>
              <span className="inline-flex items-center gap-1.5 bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-lg">
                {CONSUMERS.map((consumer) => {
                  const isUsed = Boolean(activeConsumers[consumer.id]);
                  return (
                    <span
                      key={consumer.id}
                      className={`text-sm ${
                        isUsed ? 'opacity-100' : 'opacity-20 grayscale'
                      }`}
                    >
                      {consumer.emoji}
                    </span>
                  );
                })}
              </span>
            </div>

            {!recordSaved ? (
              <form
                onSubmit={handleSaveRecord}
                className="mt-2 flex flex-wrap items-center justify-center gap-2"
              >
                <input
                  type="text"
                  maxLength={22}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Tu nombre y curso (ej. Ana 3º ESO)"
                  className="bg-slate-900 border border-slate-600 focus:border-[#38bdf8] outline-none text-white text-xs px-3 py-1.5 rounded-lg w-56"
                  autoFocus
                />
                <button
                  type="submit"
                  className="bg-[#facc15] hover:bg-[#fde047] text-slate-950 font-black text-xs px-3.5 py-1.5 rounded-lg shadow transition cursor-pointer"
                >
                  💾 Guardar en Top 5
                </button>
              </form>
            ) : (
              <p className="text-xs font-bold text-emerald-400 mt-1.5">
                ✅ ¡Marca registrada en el Ranking del Stand!
              </p>
            )}

            <button
              type="button"
              onClick={onResetSimulation}
              className="mt-2 bg-[#22c55e] hover:bg-[#4ade80] text-slate-950 font-black text-xs sm:text-sm px-5 py-1 rounded-xl shadow transition cursor-pointer"
            >
              🔄 Reiniciar Reto (0%)
            </button>
          </div>
        )}
      </div>

      {/* BARRA COMPACTA: RANKING TOP 5 CON ICONOS DE CONSUMIDORES LLEVADOS */}
      <div className="bg-[#0f172a] border border-[#243044] rounded-xl px-2.5 py-1.5 mb-1.5 flex items-center justify-between gap-2 shrink-0 overflow-x-auto">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-xs font-black text-[#facc15] uppercase tracking-wider">
            🏆 Top 5 Stand:
          </span>
        </div>

        {leaderboard.length === 0 ? (
          <div className="flex-1 text-center text-[11px] text-slate-400 italic">
            Aún no hay marcas registradas. ¡Pedalea hasta el 100% para estrenar el podio!
          </div>
        ) : (
          <div className="flex items-center gap-1.5 flex-1 justify-around min-w-0">
            {leaderboard.map((entry, index) => (
              <div
                key={entry.id}
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] border shrink-0 ${
                  index === 0
                    ? 'bg-amber-500/15 border-amber-400/50 text-amber-200 font-extrabold'
                    : 'bg-slate-900/90 border-slate-700/70 text-slate-200 font-semibold'
                }`}
              >
                <span>{getMedal(index)}</span>
                <span className="truncate max-w-[80px]">{entry.name}</span>
                {renderConsumerIcons(entry.activeConsumerIds)}
                <span className="text-[#38bdf8] font-mono font-black">
                  {entry.timeSeconds.toFixed(1)}s
                </span>
              </div>
            ))}
          </div>
        )}

        {leaderboard.length > 0 && (
          <button
            type="button"
            onClick={handleClearLeaderboard}
            title="Borrar todos los récords"
            className="text-[10px] text-slate-400 hover:text-rose-400 px-1.5 py-0.5 rounded transition cursor-pointer shrink-0"
          >
            🗑️
          </button>
        )}
      </div>

      {/* PANEL DE PEDALEO Y CONSUMIDORES (BLOQUEADO AL LLEGAR A LA META) */}
      <div className="bg-[#192336] border border-[#28354b] rounded-xl p-2 space-y-1.5 shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isGoalReached}
            onClick={onPedalPulse}
            className={`flex-1 py-2 px-4 rounded-xl font-black text-sm tracking-tight transition flex items-center justify-center gap-2 shadow-md ${
              isGoalReached
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                : btDeviceName
                ? 'bg-emerald-500 text-slate-950 cursor-pointer'
                : 'bg-[#22c55e] hover:bg-[#4ade80] text-slate-950 shadow-[0_0_16px_rgba(34,197,94,0.3)] cursor-pointer active:scale-[0.99]'
            }`}
          >
            <span>{isGoalReached ? '🏁' : '🚴'}</span>
            <span>
              {isGoalReached
                ? 'Meta Alcanzada — Pulsa Reiniciar arriba'
                : btDeviceName
                ? `Velocímetro BLE Activo (${speedKmh.toFixed(1)} km/h)`
                : 'Pedalear / Acelerar (ESPACIO)'}
            </span>
          </button>

          <div className="bg-[#0f172a] border border-[#1e293b] rounded-xl px-3 py-1.5 flex items-center gap-2 shrink-0">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-300">
              CONSUMO:
            </span>
            <span className="text-sm font-black text-[#facc15]">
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
                disabled={isGoalReached}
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
                disabled={isGoalReached}
                onClick={() => onToggleConsumer(item.id)}
                className={`py-1.5 px-2.5 rounded-xl border transition flex items-center justify-between gap-1.5 ${
                  isGoalReached ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                } ${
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
      </div>
    </section>
  );
};