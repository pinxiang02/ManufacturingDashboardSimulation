import { useState, useEffect } from 'react';

export function useSystemConfig() {
  const [systemConfig, setSystemConfig] = useState(null);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/config');
        const data = await res.json();
        setSystemConfig(data);
      } catch (err) {
        console.error("Failed to load system config", err);
      }
    };
    fetchConfig();
  }, []);

  return systemConfig;
}