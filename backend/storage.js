const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const { DATABASE_FILE, MAX_DATA_POINTS } = require('./config');

fs.mkdirSync(path.dirname(DATABASE_FILE), { recursive: true });

// Creates the database file when it does not exist yet
const database = new DatabaseSync(DATABASE_FILE);

database.exec(`
  CREATE TABLE IF NOT EXISTS data_points (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    value REAL NOT NULL,
    timestamp TEXT NOT NULL
  )
`);

const selectStatement = database.prepare(
  'SELECT value, timestamp FROM data_points ORDER BY id DESC LIMIT ?',
);
const insertStatement = database.prepare(
  'INSERT INTO data_points (value, timestamp) VALUES (?, ?)',
);
const trimStatement = database.prepare(`
  DELETE FROM data_points
  WHERE id NOT IN (SELECT id FROM data_points ORDER BY id DESC LIMIT ?)
`);

// Last stored data in chronological order
const readDataPoints = () => selectStatement.all(MAX_DATA_POINTS).reverse();

// Stores a new data point and drops everything above the limit
const appendDataPoint = ({ value, timestamp }) => {
  insertStatement.run(value, timestamp);
  trimStatement.run(MAX_DATA_POINTS);
};

module.exports = { readDataPoints, appendDataPoint };
