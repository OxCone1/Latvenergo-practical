const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const { DATABASE_FILE } = require('./config');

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
const deleteStatement = database.prepare('DELETE FROM data_points');

// Newest stored data points in chronological order
const readDataPoints = (limit) => selectStatement.all(limit).reverse();

// Stores a new data point, the table keeps every point ever generated
const appendDataPoint = ({ value, timestamp }) => {
  insertStatement.run(value, timestamp);
};

// Drops the whole stored history
const clearDataPoints = () => {
  deleteStatement.run();
};

module.exports = { readDataPoints, appendDataPoint, clearDataPoints };
