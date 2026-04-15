import { useState, useEffect } from 'react';

export function useMachineData() {
  const [machineMap, setMachineMap] = useState({});
  const [liveLogs, setLiveLogs] = useState([]);
  const [wsStatus, setWsStatus] = useState('Connecting...');

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8000/ws/machines');
    ws.onopen = () => setWsStatus('🟢 Connected');
    
    ws.onmessage = (e) => {
      const payload = JSON.parse(e.data);
      if (payload.type === 'init') {
        const initialState = {};
        payload.data.forEach(m => initialState[m.machine_id] = m);
        setMachineMap(initialState);
      } else if (payload.type === 'update') {
        const m = payload.data;
        setMachineMap(prev => ({ ...prev, [m.machine_id]: m }));
        setLiveLogs(prev => [{
          id: m.machine_id + m.timestamp,
          time: new Date(m.timestamp).toLocaleTimeString(),
          text: `[${m.machine_id}] Raw: ${m.raw_metrics.temperature_celsius}°C, ${m.raw_metrics.vibration_mms}mm/s | Enriched: ${m.calculated_metrics.status}, OEE: ${m.calculated_metrics.oee_percentage}%`,
          status: m.calculated_metrics.status
        }, ...prev].slice(0, 100));
      }
    };
    
    ws.onclose = () => setWsStatus('🔴 Offline');
    return () => ws.close();
  }, []);

  return { machineMap, liveLogs, wsStatus };
}