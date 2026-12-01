export interface ConsumerItem {
  id: string;
  label: string;
  emoji: string;
  amps: number;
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
  elapsedSeconds: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  timeSeconds: number;
  activeConsumerIds: string[];
  totalAmps: number;
  date: string;
}

export const CONSUMERS: ConsumerItem[] = [
  { id: 'lights', label: 'Luces cruce', emoji: '💡', amps: 8.0 },
  { id: 'sound', label: 'Sonido', emoji: '🔊', amps: 12.0 },
  { id: 'ac', label: 'Aire acond.', emoji: '❄️', amps: 18.0 },
  { id: 'defrost', label: 'Luneta térm.', emoji: '♨️', amps: 15.0 },
];