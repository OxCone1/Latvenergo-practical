const path = require('node:path');

const PORT = Number(process.env.PORT) || 3000;

// New value generation interval in milliseconds
const GENERATION_INTERVAL_MS = 10000;

// Variables for value generation
const MIN_VALUE = 0;
const MAX_VALUE = 100;
const MAX_DEVIATION = 0.3;

// Max data records preloaded from storage and kept in memory
const MAX_DATA_POINTS = 15;

// SQLite database file holding the stored data points
const DATABASE_FILE = process.env.DATABASE_FILE
  || path.join(__dirname, 'data', 'datapoints.db');

module.exports = {
  PORT,
  GENERATION_INTERVAL_MS,
  MIN_VALUE,
  MAX_VALUE,
  MAX_DEVIATION,
  MAX_DATA_POINTS,
  DATABASE_FILE,
};
