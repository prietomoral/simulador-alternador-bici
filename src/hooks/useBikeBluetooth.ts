import { useState, useRef, useEffect, useCallback } from 'react';

const WHEEL_CIRCUMFERENCE_METERS = 2.10; // Perímetro de rueda calibrado

export function useBikeBluetooth() {
  const [btDeviceName, setBtDeviceName] = useState<string | null>(null);
  const [btStatus, setBtStatus] = useState<string>('');
  const [wheelRpm, setWheelRpm] = useState<number>(0);
  const [speedKmh, setSpeedKmh] = useState<number>(0);

  const lastCscRevsRef = useRef<number | null>(null);
  const lastCscTimeRef = useRef<number | null>(null);
  const lastPacketTimestampRef = useRef<number>(0);
  const btDeviceRef = useRef<any>(null);

  // Si pasan más de 2.5 segundos sin recibir vueltas de rueda, bajamos RPM a 0
  useEffect(() => {
    if (!btDeviceName) return;
    const watchdog = setInterval(() => {
      if (Date.now() - lastPacketTimestampRef.current > 2500) {
        setWheelRpm(0);
        setSpeedKmh(0);
      }
    }, 500);
    return () => clearInterval(watchdog);
  }, [btDeviceName]);

  const disconnectBluetooth = useCallback(() => {
    if (btDeviceRef.current?.gatt?.connected) {
      btDeviceRef.current.gatt.disconnect();
    }
    setBtDeviceName(null);
    setBtStatus('Sensor desconectado');
    setWheelRpm(0);
    setSpeedKmh(0);
  }, []);

  const connectBluetooth = async () => {
    const nav = navigator as any;
    if (!nav.bluetooth) {
      setBtStatus('Tu navegador no soporta Web Bluetooth. Usa Chrome o Edge en PC o Android.');
      return;
    }

    try {
      setBtStatus('Buscando velocímetro Bluetooth...');
      const device = await nav.bluetooth.requestDevice({
        filters: [
          { services: ['cycling_speed_and_cadence'] },
          { services: ['fitness_machine'] }
        ],
        optionalServices: ['cycling_speed_and_cadence', 'fitness_machine']
      });

      btDeviceRef.current = device;
      device.addEventListener('gattserverdisconnected', () => {
        setBtDeviceName(null);
        setBtStatus('Sensor desconectado');
        setWheelRpm(0);
        setSpeedKmh(0);
      });

      const server = await device.gatt.connect();
      setBtDeviceName(device.name || 'Velocímetro Bicicleta BLE');
      lastCscRevsRef.current = null;
      lastCscTimeRef.current = null;

      // 1. Estándar CSC (Sensores Magene, CooSpo, Garmin, Decathlon, etc.)
      try {
        const cscService = await server.getPrimaryService('cycling_speed_and_cadence');
        const cscChar = await cscService.getCharacteristic('csc_measurement');
        await cscChar.startNotifications();

        cscChar.addEventListener('characteristicvaluechanged', (event: any) => {
          const value: DataView = event.target.value;
          const flags = value.getUint8(0);

          // Bit 0 en 1 = Wheel Revolution Data Present (Modo Velocidad)
          if ((flags & 1) !== 0) {
            const cumulativeWheelRevs = value.getUint32(1, true);
            const lastWheelEventTime = value.getUint16(5, true); // unidades de 1/1024 s

            if (lastCscRevsRef.current !== null && lastCscTimeRef.current !== null) {
              const revDelta = cumulativeWheelRevs - lastCscRevsRef.current;
              let timeDelta = lastWheelEventTime - lastCscTimeRef.current;
              if (timeDelta < 0) timeDelta += 65536;

              if (revDelta > 0 && timeDelta > 0) {
                const seconds = timeDelta / 1024;
                const rpm = (revDelta / seconds) * 60;
                const speedMs = (revDelta * WHEEL_CIRCUMFERENCE_METERS) / seconds;

                lastPacketTimestampRef.current = Date.now();
                setWheelRpm(rpm);
                setSpeedKmh(speedMs * 3.6);
              } else if (revDelta === 0) {
                setWheelRpm(0);
                setSpeedKmh(0);
              }
            }

            lastCscRevsRef.current = cumulativeWheelRevs;
            lastCscTimeRef.current = lastWheelEventTime;
          } else {
            setBtStatus('Aviso: Sensor en modo Cadencia (LED rojo). Saca y mete la pila para pasarlo a Velocidad.');
          }
        });

        setBtStatus('Conectado · Leyendo vueltas de rueda (CSC)');
        return;
      } catch {
        // Si no es CSC, probamos FTMS
      }

      // 2. Estándar FTMS (Rodillos y bicicletas inteligentes)
      const ftmsService = await server.getPrimaryService('fitness_machine');
      const indoorBikeChar = await ftmsService.getCharacteristic('indoor_bike_data');
      await indoorBikeChar.startNotifications();

      indoorBikeChar.addEventListener('characteristicvaluechanged', (event: any) => {
        const value: DataView = event.target.value;
        const flags = value.getUint16(0, true);
        if ((flags & 1) === 0) {
          const kmh = value.getUint16(2, true) / 100;
          const ms = kmh / 3.6;
          const rpm = (ms / WHEEL_CIRCUMFERENCE_METERS) * 60;

          lastPacketTimestampRef.current = Date.now();
          setSpeedKmh(kmh);
          setWheelRpm(rpm);
        }
      });

      setBtStatus('Conectado · Leyendo telemetría (FTMS)');
    } catch (err: any) {
      if (err?.name !== 'NotFoundError') {
        setBtStatus('No se pudo conectar. Gira la rueda para despertar el sensor.');
      } else {
        setBtStatus('');
      }
    }
  };

  return {
    btDeviceName,
    btStatus,
    wheelRpm,
    speedKmh,
    connectBluetooth,
    disconnectBluetooth
  };
}