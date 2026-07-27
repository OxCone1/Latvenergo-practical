// Backend WebSocket endpoint
export const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:3000'

// Backend API base URL
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

// Max data records kept in chart
export const MAX_DATA_POINTS = 15

// Reconnection retry delay
export const RECONNECT_DELAY_MS = 3000
