const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("./polls.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS polls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS options (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      poll_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      votes INTEGER DEFAULT 0,
      FOREIGN KEY(poll_id) REFERENCES polls(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS voted (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      poll_id INTEGER,
      user_token TEXT
    )
  `);
});

module.exports = db;
