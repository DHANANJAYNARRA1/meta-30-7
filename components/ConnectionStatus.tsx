import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, Activity, Clock } from 'lucide-react';
import webSocketClient from '../websocketClient';

interface ConnectionStatusProps {
  className?: string;
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ className = '' }) => {
  const [wsStatus, setWsStatus] = useState<'connected' | 'disconnected' | 'connecting'>('disconnected');
  const [sseStatus, setSseStatus] = useState<'connected' | 'disconnected'>('disconnected');
  const [pollingActive, setPollingActive] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    // WebSocket status monitoring
    const checkWsStatus = () => {
      setWsStatus(webSocketClient.isConnected() ? 'connected' : 'disconnected');
    };

    // SSE connection simulation
    const sseConnection = new EventSource('/api/events');
    sseConnection.onopen = () => setSseStatus('connected');
    sseConnection.onerror = () => setSseStatus('disconnected');

    // Polling interval
    const pollingInterval = setInterval(() => {
      setPollingActive(true);
      setLastUpdate(new Date());
      setTimeout(() => setPollingActive(false), 500);
    }, 30000);

    // Status check interval
    const statusInterval = setInterval(checkWsStatus, 1000);

    checkWsStatus();

    return () => {
      sseConnection.close();
      clearInterval(pollingInterval);
      clearInterval(statusInterval);
    };
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'text-green-400';
      case 'connecting': return 'text-yellow-400';
      default: return 'text-red-400';
    }
  };

  return (
    <div className={`bg-slate-800 rounded-lg p-3 border border-slate-700 ${className}`}>
      <h4 className="text-sm font-medium text-white mb-2 flex items-center gap-2">
        <Activity size={14} />
        Connection Status
      </h4>
      
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-gray-300">WebSocket</span>
          <div className="flex items-center gap-1">
            {wsStatus === 'connected' ? <Wifi size={12} /> : <WifiOff size={12} />}
            <span className={getStatusColor(wsStatus)}>{wsStatus}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-gray-300">SSE</span>
          <div className="flex items-center gap-1">
            {sseStatus === 'connected' ? <Wifi size={12} /> : <WifiOff size={12} />}
            <span className={getStatusColor(sseStatus)}>{sseStatus}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-gray-300">Polling</span>
          <div className="flex items-center gap-1">
            <Clock size={12} className={pollingActive ? 'animate-pulse text-blue-400' : 'text-gray-400'} />
            <span className="text-gray-400">30s</span>
          </div>
        </div>
        
        <div className="pt-1 border-t border-slate-600">
          <span className="text-gray-400">Last: {lastUpdate.toLocaleTimeString()}</span>
        </div>
      </div>
    </div>
  );
};