const { MIN_VALUE, MAX_VALUE, MAX_DEVIATION } = require('./config');

const randomInRange = (min, max) => Math.random() * (max - min) + min;

const round = (value) => Math.round(value * 100) / 100;

// Simple value generate function
const generateValue = (previousValue) => {
  if (previousValue === null || previousValue === undefined) {
    return round(randomInRange(MIN_VALUE, MAX_VALUE));
  }

  const lowerBound = Math.max(MIN_VALUE, previousValue * (1 - MAX_DEVIATION));
  const upperBound = Math.min(MAX_VALUE, previousValue * (1 + MAX_DEVIATION));

  return round(randomInRange(lowerBound, upperBound));
};

module.exports = { generateValue };
