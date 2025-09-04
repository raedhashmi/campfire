import Database from "better-sqlite3";

// open db (will auto-create if missing)
const db = new Database("db/campfire.db");

// make sure table exists
db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    display_name TEXT,
    username TEXT UNIQUE,
    password TEXT,
    gmail TEXT UNIQUE,
    pfp_path TEXT
  )
`).run();

// functions
export function createUser({ display_name, username, password, gmail, pfp_path }) {
  const stmt = db.prepare(`
    INSERT INTO users (display_name, username, password, gmail, pfp_path)
    VALUES (?, ?, ?, ?, ?)
  `);
  const info = stmt.run(display_name, username, password, gmail, pfp_path);
  return { id: info.lastInsertRowid, display_name, username, gmail, pfp_path };
}

export function getUser(username) {
  return db.prepare("SELECT * FROM users WHERE username = ?").get(username);
}
