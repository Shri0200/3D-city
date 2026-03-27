// Aligned to port 8000 on 127.0.0.1 for maximum stability
export const BACKEND_URL = 'http://127.0.0.1:8000';
export const WS_URL = 'ws://127.0.0.1:8000/realtime';

export interface BackendPrediction {
  zone_id: string;
  predicted_dirt_10min: number;
  predicted_dirt_30min: number;
  predicted_dirt_1hour: number;
  probability: number;
  time_to_critical: number;
  risk_score: number;
  recommendations: string[];
  is_anomaly: boolean;
}

export class CivicService {
  static async testConnection(): Promise<boolean> {
    // Only run on client
    if (typeof window === 'undefined') return false;
    
    try {
      const response = await fetch(`${BACKEND_URL}/`, { mode: 'cors' });
      const data = await response.json();
      console.log('[CivicAI] API Health Check Success:', data);
      return true;
    } catch (err) {
      console.warn('[CivicAI] API Health Check Failed (is the backend running?):', err);
      return false;
    }
  }

  static async getPredictions(zoneData: any): Promise<BackendPrediction> {
    const response = await fetch(`${BACKEND_URL}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(zoneData),
    });
    if (!response.ok) throw new Error(`Backend failed: ${response.statusText}`);
    return await response.json();
  }

  static createWebSocket(
    onMessage: (data: any) => void,
    onOpen?: () => void,
    onClose?: () => void
  ): WebSocket {
    console.log(`[CivicAI] Opening WebSocket to ${WS_URL}...`);
    const ws = new WebSocket(WS_URL);
    
    ws.onopen = () => {
      console.log('%c[CivicAI] WebSocket Connected!', 'color: #10b981; font-weight: bold');
      onOpen?.();
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
      } catch (e) {
        console.error('[CivicAI] Failed to parse message:', e);
      }
    };
    
    ws.onerror = (e) => {
      // Don't log full event object to avoid console clutter
      console.error('%c[CivicAI] WebSocket Connection Error (Check if backend is up)', 'color: #ef4444; font-weight: bold');
    };

    ws.onclose = () => {
      console.warn('[CivicAI] WebSocket Closed');
      onClose?.();
    };

    return ws;
  }
}
