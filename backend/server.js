const http = require('node:http');
const express = require('express');
const { WebSocket, WebSocketServer } = require('ws');

const { PORT, GENERATION_INTERVAL_MS } = require('./config');
const { generateValue } = require('./generator');
const { readDataPoints, appendDataPoint } = require('./storage');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const storedDataPoints = readDataPoints();
let latestValue = storedDataPoints.length
  ? storedDataPoints[storedDataPoints.length - 1].value
  : null;

app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  next();
});

app.get('/api/datapoints', (req, res) => {
  res.json(readDataPoints());
});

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

  appendDataPoint(dataPoint);

  console.log(`Generated ${dataPoint.value} at ${dataPoint.timestamp}`);
  broadcast(dataPoint);
};

wss.on('connection', () => {
  console.log(`Client connected (${wss.clients.size} total)`);
});

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  console.log(`Loaded ${storedDataPoints.length} stored data points`);

  generateDataPoint();
  setInterval(generateDataPoint, GENERATION_INTERVAL_MS);
});
