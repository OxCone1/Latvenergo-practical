import { onBeforeUnmount, onMounted, ref } from 'vue'

import { MAX_DATA_POINTS, WS_URL } from '../config'

// Owns the WebSocket connection and the received data points
export function useDataSocket() {
  const dataPoints = ref([])

  let socket = null

  const addDataPoint = (dataPoint) => {
    dataPoints.value = [...dataPoints.value, dataPoint].slice(-MAX_DATA_POINTS)
  }

  const handleMessage = (event) => {
    try {
      const { value, timestamp } = JSON.parse(event.data)
      addDataPoint({ value, timestamp })
    } catch (error) {
      console.error('Failed to parse message', error)
    }
  }

  const connect = () => {
    socket = new WebSocket(WS_URL)
    socket.addEventListener('message', handleMessage)
  }

  const disconnect = () => {
    if (!socket) return

    socket.removeEventListener('message', handleMessage)
    socket.close()
    socket = null
  }

  onMounted(connect)
  onBeforeUnmount(disconnect)

  return { dataPoints }
}

export default useDataSocket
