import React from 'react';
import { Bluetooth, BluetoothConnected } from 'lucide-react';

interface HeaderBarProps {
  btDeviceName: string | null;
  btStatus: string;
  isBasicVersion: boolean;
  onConnectBle: () => void;
  onDisconnectBle: () => void;
  onToggleVersion: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  btDeviceName,
  btStatus,
  isBasicVersion,
  onConnectBle,
  onDisconnectBle,
  onToggleVersion,
}) => {
  return (
    <>
      <header className="bg-[#111827] border border-[#1e293b] rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shadow-md shrink-0">
        <div className="flex items-center gap-3">
          {/* Logotipo IESO Sierra la Mesta en tarjeta blanca para máximo contraste */}
          <div className="bg-white border-2 border-[#f59e0b]/80 rounded-lg px-2 py-1 shadow-sm shrink-0 flex items-center justify-center">
            <img
              src="/logo.jpg"
              alt="Logo I.E.S.O. Sierra la Mesta - Santa Amalia"
              className="h-9 sm:h-10 w-auto object-contain block"
            />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="bg-[#f59e0b] text-slate-950 font-black text-[10px] uppercase tracking-wider px-2 py-0.5 rounded">
                STAND EXPOSICIÓN
              </span>
              <h1 className="text-base sm:text-xl font-extrabold text-[#38bdf8] tracking-tight leading-none">
                Simulador: Alternador en Bicicleta y Batería de 12 V
              </h1>
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Feria de la FP • FP de Grado Básico en Mantenimiento de Vehículos — IESO Sierra la Mesta (Santa Amalia)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-[#0b1120] border border-[#1e293b] px-2.5 py-1 rounded-lg">
            {btDeviceName ? (
              <BluetoothConnected className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
            ) : (
              <Bluetooth className="w-4 h-4 text-[#38bdf8] shrink-0" />
            )}
            <div className="text-[11px] leading-tight">
              <span className="font-bold text-slate-200 block">
                {btDeviceName || 'Velocímetro Bici BLE'}
              </span>
              {btStatus && <span className="text-[10px] text-sky-300 block">{btStatus}</span>}
            </div>
            {!btDeviceName ? (
              <button
                type="button"
                onClick={onConnectBle}
                className="ml-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-[11px] px-2.5 py-1 rounded transition cursor-pointer"
              >
                Conectar BLE
              </button>
            ) : (
              <button
                type="button"
                onClick={onDisconnectBle}
                className="ml-1 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-bold text-[11px] px-2 py-1 rounded transition cursor-pointer"
              >
                Desconectar
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleVersion}
            className="bg-[#0ea5e9] hover:bg-[#38bdf8] text-slate-950 font-extrabold text-xs px-3.5 py-2 rounded-lg shadow-[0_0_12px_rgba(14,165,233,0.35)] transition cursor-pointer"
          >
            {isBasicVersion ? 'Cambiar a Versión Técnica' : 'Cambiar a Versión Básica'}
          </button>
        </div>
      </header>

      <div className="bg-[#111c33] border-l-4 border-[#f59e0b] rounded-r-xl px-3.5 py-1.5 text-[11px] sm:text-xs text-slate-200 leading-snug shrink-0">
        <span className="font-bold text-[#facc15]">
          🚴 ¿Cómo funciona el alternador en la bicicleta?
        </span>{' '}
        Al pedalear (o pulsar repetidamente <strong className="text-[#facc15]">ESPACIO</strong>), haces girar el rotor magnético del{' '}
        <strong className="text-white">alternador</strong>, generando corriente alterna que se rectifica a continua para recargar la{' '}
        <strong className="text-white">batería de 12 V</strong>. Cuantos más aparatos eléctricos enciendas (luces, sonido, aire acondicionado, luneta), mayor corriente demandan y{' '}
        <strong className="text-white">mayor resistencia magnética</strong> frena tus pedales (<strong className="text-white">Ley de Lenz</strong>).
      </div>
    </>
  );
};