import { useState, useEffect, useRef, useCallback } from 'react';
import { CONSUMERS, type TelemetryState } from '../types/simulator';
import { drawRoadScene, drawOscilloscope } from '../utils/canvasDrawers';

interface PhysicsParams {
  btDeviceName: string | null;
  wheelRpm: number;
  pulleyRatio: number;
  activeConsumers: Record<string, boolean>;
  isBasicVersion: boolean;
}

export function useAlternatorPhysics({
  btDeviceName,
  wheelRpm,
  pulleyRatio,
  activeConsumers,
  isBasicVersion,
}: PhysicsParams) {
  const [telemetry, setTelemetry] = useState<TelemetryState>({
    soc: 0,
    voltage: 11.4,
    rpm: 0,
    hz: 0,
    speedPct: 0,
    generatedAmps: 0.0,
    consumedAmps: 8.0,
    netAmps: -8.0,
    effortPct: 0,
    altRectifiedVolts: 0.0,
    rotorAngle: 0,
    elapsedSeconds: 0,
  });

  const simRef = useRef({
    speedPct: 0,
    soc: 0.0,
    rotorAngle: 0,
    roadOffset: 0,
    wavePhase: 0,
    elapsedSeconds: 0,
    timerRunning: false,
    isFinished: false,
  });

  const roadCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const scopeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const triggerPedalPulse = useCallback(() => {
    // Si ya llegó a la meta (100 %), bloquear cualquier pedalada hasta reiniciar
    if (btDeviceName || simRef.current.isFinished || simRef.current.soc >= 100) return;

    simRef.current.timerRunning = true;
    simRef.current.speedPct = Math.min(100, simRef.current.speedPct + 14);
  }, [btDeviceName]);

  const resetSimulation = useCallback(() => {
    simRef.current.soc = 0;
    simRef.current.speedPct = 0;
    simRef.current.elapsedSeconds = 0;
    simRef.current.timerRunning = false;
    simRef.current.isFinished = false;

    setTelemetry((prev) => ({
      ...prev,
      soc: 0,
      voltage: 11.4,
      rpm: 0,
      hz: 0,
      speedPct: 0,
      generatedAmps: 0.0,
      effortPct: 0,
      altRectifiedVolts: 0.0,
      elapsedSeconds: 0,
    }));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        // Bloquear tecla Espacio si ya terminó la carrera
        if (!e.repeat && !simRef.current.isFinished) {
          triggerPedalPulse();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerPedalPulse]);

  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();
    let frameTick = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const s = simRef.current;

      if (s.isFinished) {
        // Frenada progresiva tras cruzar la meta hasta detenerse por completo
        s.speedPct = Math.max(0, s.speedPct - dt * 45);
        if (s.speedPct < 0.2) s.speedPct = 0;
        s.soc = 100;
      } else if (btDeviceName) {
        const targetRpm = Math.min(4500, wheelRpm * pulleyRatio);
        const targetPct = Math.min(100, (targetRpm / 4500) * 100);
        s.speedPct += (targetPct - s.speedPct) * Math.min(1, dt * 5);
        if (targetPct > 2) {
          s.timerRunning = true;
        }
      } else {
        s.speedPct = Math.max(0, s.speedPct - dt * 18);
      }

      if (s.speedPct < 0.2) s.speedPct = 0;

      // Cronómetro en marcha solo mientras no haya terminado
      if (s.timerRunning && !s.isFinished) {
        s.elapsedSeconds += dt;
      }

      const rpm = Math.round((s.speedPct / 100) * 4500);
      const hz = Math.round((rpm * 6) / 60);
      const maxCapAmps = rpm > 650 ? ((rpm - 650) / 3850) * 85 : 0;

      const consumedAmps = CONSUMERS.reduce(
        (sum, item) => (activeConsumers[item.id] ? sum + item.amps : sum),
        0
      );

      const chargeAllowance = !s.isFinished && s.soc < 100 ? 25 : 0;
      const generatedAmps = s.isFinished ? 0 : Math.min(maxCapAmps, consumedAmps + chargeAllowance);
      const netAmps = s.isFinished ? 0 : generatedAmps - consumedAmps;

      if (!s.isFinished) {
        s.soc = Math.max(0, Math.min(100, s.soc + netAmps * dt * 0.12));

        // Al alcanzar el 100 %: marcar fin de carrera, congelar cronómetro y bloquear entradas
        if (s.soc >= 100) {
          s.soc = 100;
          s.isFinished = true;
          s.timerRunning = false;
        }
      }

      const altRectifiedVolts = rpm > 300 ? Math.min(14.4, 9.5 + (rpm / 2200) * 4.9) : 0;
      let voltage = 11.4 + (s.soc / 100) * 1.3;
      if (s.isFinished) {
        voltage = 12.7; // Batería cargada al 100 % en reposo tras cruzar meta
      } else if (altRectifiedVolts > voltage) {
        voltage = Math.min(14.4, altRectifiedVolts);
      } else if (netAmps < 0) {
        voltage = Math.max(11.4, voltage + netAmps * 0.015);
      }

      const effortPct = !s.isFinished && rpm > 100 ? Math.min(100, Math.round((generatedAmps / 65) * 100)) : 0;

      s.rotorAngle += (rpm / 60) * Math.PI * 2 * dt * 0.25;
      s.roadOffset += (s.speedPct / 100) * 260 * dt;
      s.wavePhase += hz * dt * 0.35;

      drawRoadScene(roadCanvasRef.current, s.roadOffset, activeConsumers.lights, voltage, s.soc, s.speedPct);
      if (!isBasicVersion) {
        drawOscilloscope(scopeCanvasRef.current, s.wavePhase, rpm, altRectifiedVolts);
      }

      frameTick++;
      if (frameTick >= 4) {
        frameTick = 0;
        setTelemetry({
          soc: Math.round(s.soc),
          voltage: Number(voltage.toFixed(1)),
          rpm,
          hz,
          speedPct: Math.round(s.speedPct),
          generatedAmps: Number(generatedAmps.toFixed(1)),
          consumedAmps: Number(consumedAmps.toFixed(1)),
          netAmps: Number(netAmps.toFixed(1)),
          effortPct,
          altRectifiedVolts: Number(altRectifiedVolts.toFixed(1)),
          rotorAngle: s.rotorAngle,
          elapsedSeconds: Number(s.elapsedSeconds.toFixed(1)),
        });
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [btDeviceName, wheelRpm, pulleyRatio, activeConsumers, isBasicVersion]);

  return {
    telemetry,
    roadCanvasRef,
    scopeCanvasRef,
    triggerPedalPulse,
    resetSimulation,
  };
}