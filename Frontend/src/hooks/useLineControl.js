import { useState, useEffect } from 'react';

export function useLineControl(isActive) {
  const [lineStatuses, setLineStatuses] = useState({});

  const fetchLineStatus = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/lines/status');
      const data = await res.json();
      setLineStatuses(data);
    } catch (err) {
      console.error("Failed to fetch status", err);
    }
  };

  useEffect(() => {
    if (!isActive) return;
    
    fetchLineStatus();
    const interval = setInterval(fetchLineStatus, 3000); // Poll every 3s
    return () => clearInterval(interval);
  }, [isActive]);

  const toggleLine = async (lineId) => {
    try {
      await fetch(`http://localhost:8000/api/lines/${lineId}/toggle`, { method: 'POST' });
      fetchLineStatus(); // Instantly refresh UI
    } catch (err) {
      console.error(`Failed to toggle line ${lineId}`, err);
    }
  };

  return { lineStatuses, toggleLine };
}