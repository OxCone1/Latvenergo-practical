const PORT = Number(process.env.PORT) || 3000;

// New value generation interval in milliseconds
const GENERATION_INTERVAL_MS = 10000;

// Variables for value generation
const MIN_VALUE = 0;
const MAX_VALUE = 100;
const MAX_DEVIATION = 0.3;

module.exports = {
  PORT,
  GENERATION_INTERVAL_MS,
  MIN_VALUE,
  MAX_VALUE,
  MAX_DEVIATION,
};
