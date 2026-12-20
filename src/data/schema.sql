PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, credential_hash TEXT NOT NULL, withdrawal_hash TEXT NOT NULL, protocol TEXT NOT NULL, config_hash TEXT NOT NULL, allocation_json TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('active','finished')), created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS trials(session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE, order_index INTEGER NOT NULL CHECK(order_index BETWEEN 0 AND 19), content TEXT NOT NULL, PRIMARY KEY(session_id,order_index));
CREATE TABLE IF NOT EXISTS withdrawn(id TEXT PRIMARY KEY);
