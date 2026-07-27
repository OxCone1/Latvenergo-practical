const http = require('node:http');
const { WebSocket, WebSocketServer } = require('ws');

const { PORT, GENERATION_INTERVAL_MS } = require('./config');
const { generateValue } = require('./generator');

const server = http.createServer();
const wss = new WebSocketServer({ server });

let latestValue = null;

const broadcast = (message) => {
  const payload = JSON.stringify(message);

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
};

const generateDataPoint = () => {
  latestValue = generateValue(latestValue);

  const dataPoint = {
    value: latestValue,
    timestamp: new Date().toISOString(),
  };

  console.log(`Generated ${dataPoint.value} at ${dataPoint.timestamp}`);
  broadcast(dataPoint);
};

wss.on('connection', () => {
  console.log(`Client connected (${wss.clients.size} total)`);
});

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);

  generateDataPoint();
  setInterval(generateDataPoint, GENERATION_INTERVAL_MS);
});
