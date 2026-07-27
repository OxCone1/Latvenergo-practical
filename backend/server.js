const http = require('node:http');
const express = require('express');
const { WebSocket, WebSocketServer } = require('ws');

const { PORT, GENERATION_INTERVAL_MS, MAX_DATA_POINTS } = require('./config');
const { generateValue } = require('./generator');
const { readDataPoints, appendDataPoint, clearDataPoints } = require('./storage');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Preloaded points come from an earlier server run, so they are marked as historical
const preloadDataPoints = () => readDataPoints(MAX_DATA_POINTS)
  .map((dataPoint) => ({ ...dataPoint, historical: true }));

let dataPoints = preloadDataPoints();
let latestValue = dataPoints.length ? dataPoints[dataPoints.length - 1].value : null;
let generationTimer = null;

app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST');
  next();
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
    historical: false,
  };

  appendDataPoint(dataPoint);
  dataPoints = [...dataPoints, dataPoint].slice(-MAX_DATA_POINTS);

  console.log(`Generated ${dataPoint.value} at ${dataPoint.timestamp}`);
  broadcast({ type: 'datapoint', ...dataPoint });
};

const restartGeneration = () => {
  if (generationTimer) clearInterval(generationTimer);

  generateDataPoint();
  generationTimer = setInterval(generateDataPoint, GENERATION_INTERVAL_MS);
};

app.get('/api/datapoints', (req, res) => {
  res.json(dataPoints);
});

// Drops the stored and the in-memory history, then starts generating from scratch
app.post('/api/purge', (req, res) => {
  clearDataPoints();
  dataPoints = [];
  latestValue = null;

  console.log('Purged stored and in-memory data points');
  broadcast({ type: 'purge' });
  restartGeneration();

  res.json({ purged: true });
});

wss.on('connection', () => {
  console.log(`Client connected (${wss.clients.size} total)`);
});

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  console.log(`Preloaded ${dataPoints.length} stored data points`);

  restartGeneration();
});
