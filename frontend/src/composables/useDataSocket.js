import { onBeforeUnmount, onMounted, ref } from 'vue'

import { API_URL, MAX_DATA_POINTS, RECONNECT_DELAY_MS, WS_URL } from '../config'

export function useDataSocket() {
  const dataPoints = ref([])
  const isConnected = ref(false)
  const lastUpdated = ref(null)

  let socket = null
  let reconnectTimer = null
  let isActive = false

  const addDataPoint = (dataPoint) => {
    dataPoints.value = [...dataPoints.value, dataPoint].slice(-MAX_DATA_POINTS)
    lastUpdated.value = dataPoint.timestamp
  }

  const clearDataPoints = () => {
    dataPoints.value = []
    lastUpdated.value = null
  }

  const handleMessage = (event) => {
    try {
      const { type, value, timestamp, historical } = JSON.parse(event.data)

      if (type === 'purge') {
        clearDataPoints()
        return
      }

      addDataPoint({ value, timestamp, historical })
    } catch (error) {
      console.error('Failed to parse message', error)
    }
  }

  // The server answers with a purge message, so the points are cleared by the socket
  const purge = async () => {
    try {
      const response = await fetch(`${API_URL}/purge`, { method: 'POST' })
      if (!response.ok) throw new Error(`Unexpected status ${response.status}`)

      return true
    } catch (error) {
      console.error('Failed to purge data points', error)
      return false
    }
  }

  const loadHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/datapoints`)
      if (!response.ok) throw new Error(`Unexpected status ${response.status}`)

      const history = await response.json()
      const points = history.slice(-MAX_DATA_POINTS)

      dataPoints.value = points
      if (points.length) lastUpdated.value = points[points.length - 1].timestamp

      return true
    } catch (error) {
      console.error('Failed to load history', error)
      return false
    }
  }

  const handleOpen = () => {
    isConnected.value = true
  }

  const scheduleRestart = () => {
    if (!isActive || reconnectTimer) return

    reconnectTimer = setTimeout(() => {
      reconnectTimer = null
      // eslint-disable-next-line no-use-before-define
      start()
    }, RECONNECT_DELAY_MS)
  }

  const handleClose = () => {
    isConnected.value = false
    socket = null
    scheduleRestart()
  }

  const openSocket = () => {
    socket = new WebSocket(WS_URL)
    socket.addEventListener('open', handleOpen)
    socket.addEventListener('message', handleMessage)
    socket.addEventListener('close', handleClose)
  }

  const start = async () => {
    const isLoaded = await loadHistory()
    if (!isActive) return

    if (!isLoaded) {
      scheduleRestart()
      return
    }

    openSocket()
  }

  const stop = () => {
    isActive = false

    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }

    if (!socket) return

    socket.removeEventListener('open', handleOpen)
    socket.removeEventListener('message', handleMessage)
    socket.removeEventListener('close', handleClose)
    socket.close()
    socket = null
  }

  onMounted(() => {
    isActive = true
    start()
  })
  onBeforeUnmount(stop)

  return { dataPoints, isConnected, lastUpdated, purge }
}

export default useDataSocket
