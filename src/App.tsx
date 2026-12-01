import { useState } from 'react';
import { useBikeBluetooth } from './hooks/useBikeBluetooth';
import { useAlternatorPhysics } from './hooks/useAlternatorPhysics';
import { HeaderBar } from './components/HeaderBar';
import { BatteryPanel } from './components/BatteryPanel';
import { DrivingPanel } from './components/DrivingPanel';
import { AlternatorPanel } from './components/AlternatorPanel';

export default function App() {
  const {
    btDeviceName,
    btStatus,
    wheelRpm,
    speedKmh,
    connectBluetooth,
    disconnectBluetooth,
  } = useBikeBluetooth();

  const [isBasicVersion, setIsBasicVersion] = useState(false);
  const [pulleyRatio, setPulleyRatio] = useState(14);
  const [activeConsumers, setActiveConsumers] = useState<Record<string, boolean>>({
    lights: true,
    sound: false,
    ac: false,
    defrost: false,
  });

  const {
    telemetry,
    roadCanvasRef,
    scopeCanvasRef,
    triggerPedalPulse,
    resetSimulation,
  } = useAlternatorPhysics({
    btDeviceName,
    wheelRpm,
    pulleyRatio,
    activeConsumers,
    isBasicVersion,
  });

  const toggleConsumer = (id: string) => {
    setActiveConsumers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#070b14] text-slate-100 p-2 flex flex-col gap-2 font-sans select-none">
      <HeaderBar
        btDeviceName={btDeviceName}
        btStatus={btStatus}
        isBasicVersion={isBasicVersion}
        onConnectBle={connectBluetooth}
        onDisconnectBle={disconnectBluetooth}
        onToggleVersion={() => setIsBasicVersion(!isBasicVersion)}
      />

      <main className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[215px_1fr_295px] gap-2.5 items-stretch">
        <BatteryPanel telemetry={telemetry} />

        <DrivingPanel
          roadCanvasRef={roadCanvasRef}
          telemetry={telemetry}
          activeConsumers={activeConsumers}
          btDeviceName={btDeviceName}
          speedKmh={speedKmh}
          pulleyRatio={pulleyRatio}
          onPulleyChange={setPulleyRatio}
          onToggleConsumer={toggleConsumer}
          onPedalPulse={triggerPedalPulse}
          onResetSimulation={resetSimulation}
        />

        <AlternatorPanel
          scopeCanvasRef={scopeCanvasRef}
          telemetry={telemetry}
          isBasicVersion={isBasicVersion}
        />
      </main>

      <footer className="bg-[#111827] border border-[#1e293b] rounded-xl px-3 py-1.5 text-center text-[11px] text-slate-200 shrink-0">
        Idea original y Diseño didáctico:{' '}
        <strong className="text-[#38bdf8]">Jorge Centeno Blanco</strong> | Desarrollo y Programación (asistida por IA):{' '}
        <strong className="text-[#facc15]">Luis Prieto</strong> —{' '}
        <strong className="text-white">IESO Sierra la Mesta • Noviembre 2026</strong>
      </footer>
    </div>
  );
}