export interface ConsumerItem {
  id: 'lights' | 'sound' | 'ac' | 'defrost';
  label: string;
  amps: number;
  emoji: string;
}

export interface TelemetryState {
  soc: number;
  voltage: number;
  rpm: number;
  hz: number;
  speedPct: number;
  generatedAmps: number;
  consumedAmps: number;
  netAmps: number;
  effortPct: number;
  altRectifiedVolts: number;
  rotorAngle: number;
}

export const CONSUMERS: ConsumerItem[] = [
  { id: 'lights', label: 'Luces cruce', amps: 8.0, emoji: '💡' },
  { id: 'sound', label: 'Sonido', amps: 12.0, emoji: '🔊' },
  { id: 'ac', label: 'Aire acond.', amps: 18.0, emoji: '❄️' },
  { id: 'defrost', label: 'Luneta térm.', amps: 15.0, emoji: '♨️' },
];