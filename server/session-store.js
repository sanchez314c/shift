import Database from 'better-sqlite3'
import { v4 as uuidv4 } from 'uuid'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { mkdirSync } from 'fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_DIR = join(__dirname, '..', 'data')
mkdirSync(DATA_DIR, { recursive: true })

const db = new Database(join(DATA_DIR, 'shift.db'))
db.pragma('journal_mode = WAL')

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    onboarding_complete INTEGER DEFAULT 0,
    initial_intention TEXT,
    profile_data TEXT DEFAULT '{}'
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    ended_at DATETIME,
    session_type TEXT DEFAULT 'protocol',
    protocol_id TEXT,
    summary TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS breakthroughs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    session_id TEXT,
    description TEXT NOT NULL,
    belief_before TEXT,
    belief_after TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS beliefs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    belief TEXT NOT NULL,
    belief_type TEXT DEFAULT 'limiting',
    category TEXT,
    intensity INTEGER DEFAULT 5,
    status TEXT DEFAULT 'identified',
    identified_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    transformed_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS protocol_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    session_id TEXT,
    protocol_id TEXT NOT NULL,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    context_data TEXT DEFAULT '{}',
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS daily_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    type TEXT NOT NULL,
    content TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`)

const stmts = {
  createUser: db.prepare('INSERT INTO users (id, name) VALUES (?, ?)'),
  getUser: db.prepare('SELECT * FROM users WHERE id = ?'),
  updateUser: db.prepare('UPDATE users SET name = ?, onboarding_complete = ?, initial_intention = ?, profile_data = ? WHERE id = ?'),

  createSession: db.prepare('INSERT INTO sessions (id, user_id, session_type, protocol_id) VALUES (?, ?, ?, ?)'),
  getSession: db.prepare('SELECT * FROM sessions WHERE id = ?'),
  getUserSessions: db.prepare('SELECT * FROM sessions WHERE user_id = ? ORDER BY started_at DESC'),
  endSession: db.prepare('UPDATE sessions SET ended_at = CURRENT_TIMESTAMP, summary = ? WHERE id = ?'),

  addBreakthrough: db.prepare('INSERT INTO breakthroughs (user_id, session_id, description, belief_before, belief_after) VALUES (?, ?, ?, ?, ?)'),
  getUserBreakthroughs: db.prepare('SELECT * FROM breakthroughs WHERE user_id = ? ORDER BY created_at DESC'),

  addBelief: db.prepare('INSERT INTO beliefs (user_id, belief, belief_type, category, intensity) VALUES (?, ?, ?, ?, ?)'),
  getUserBeliefs: db.prepare('SELECT * FROM beliefs WHERE user_id = ? ORDER BY identified_at DESC'),
  transformBelief: db.prepare('UPDATE beliefs SET status = ?, transformed_at = CURRENT_TIMESTAMP WHERE id = ?'),

  addProtocolRun: db.prepare('INSERT INTO protocol_runs (user_id, session_id, protocol_id, context_data) VALUES (?, ?, ?, ?)'),
  completeProtocolRun: db.prepare('UPDATE protocol_runs SET completed_at = CURRENT_TIMESTAMP, context_data = ? WHERE id = ?'),
  getUserProtocolRuns: db.prepare('SELECT * FROM protocol_runs WHERE user_id = ? ORDER BY started_at DESC'),
  getProtocolRunCount: db.prepare('SELECT COUNT(*) as count FROM protocol_runs WHERE user_id = ? AND completed_at IS NOT NULL'),

  addDailyLog: db.prepare('INSERT INTO daily_log (user_id, type, content) VALUES (?, ?, ?)'),
  getTodayLog: db.prepare("SELECT * FROM daily_log WHERE user_id = ? AND type = ? AND date(created_at) = date('now') LIMIT 1"),
  getDailyStreak: db.prepare("SELECT COUNT(DISTINCT date(created_at)) as streak FROM daily_log WHERE user_id = ? AND created_at >= date('now', '-30 days')"),
}

export const store = {
  createUser(name) {
    const id = uuidv4()
    stmts.createUser.run(id, name || null)
    return { id, name }
  },

  getUser(id) {
    const user = stmts.getUser.get(id)
    if (user) {
      try {
        user.profile_data = JSON.parse(user.profile_data || '{}')
      } catch {
        // Corrupted profile_data in DB — return safe empty object
        user.profile_data = {}
      }
    }
    return user
  },

  updateUser(id, updates) {
    const user = this.getUser(id)
    if (!user) return null
    stmts.updateUser.run(
      updates.name ?? user.name,
      updates.onboarding_complete ?? user.onboarding_complete,
      updates.initial_intention ?? user.initial_intention,
      JSON.stringify(updates.profile_data ?? user.profile_data),
      id
    )
    return this.getUser(id)
  },

  createSession(userId, type = 'protocol', protocolId = null) {
    const id = uuidv4()
    stmts.createSession.run(id, userId, type, protocolId)
    return { id, userId, type }
  },

  getUserSessions(userId) {
    return stmts.getUserSessions.all(userId)
  },

  endSession(id, summary) {
    stmts.endSession.run(summary || null, id)
  },

  addBreakthrough(userId, sessionId, description, beliefBefore, beliefAfter) {
    stmts.addBreakthrough.run(userId, sessionId, description, beliefBefore || null, beliefAfter || null)
  },

  getUserBreakthroughs(userId) {
    return stmts.getUserBreakthroughs.all(userId)
  },

  addBelief(userId, belief, type = 'limiting', category = null, intensity = 5) {
    stmts.addBelief.run(userId, belief, type, category, intensity)
  },

  getUserBeliefs(userId) {
    return stmts.getUserBeliefs.all(userId)
  },

  transformBelief(beliefId, newStatus = 'transformed') {
    stmts.transformBelief.run(newStatus, beliefId)
  },

  addProtocolRun(userId, sessionId, protocolId, contextData = {}) {
    const info = stmts.addProtocolRun.run(userId, sessionId, protocolId, JSON.stringify(contextData))
    return info.lastInsertRowid
  },

  completeProtocolRun(runId, contextData = {}) {
    stmts.completeProtocolRun.run(JSON.stringify(contextData), runId)
  },

  getUserProtocolRuns(userId) {
    const runs = stmts.getUserProtocolRuns.all(userId)
    return runs.map(r => ({ ...r, context_data: JSON.parse(r.context_data || '{}') }))
  },

  getProtocolRunCount(userId) {
    return stmts.getProtocolRunCount.get(userId)?.count || 0
  },

  addDailyLog(userId, type, content) {
    stmts.addDailyLog.run(userId, type, content)
  },

  getTodayLog(userId, type) {
    return stmts.getTodayLog.get(userId, type)
  },

  getDailyStreak(userId) {
    return stmts.getDailyStreak.get(userId)?.streak || 0
  },

  getJourneySummary(userId) {
    const user = this.getUser(userId)
    const sessions = this.getUserSessions(userId)
    const breakthroughs = this.getUserBreakthroughs(userId)
    const beliefs = this.getUserBeliefs(userId)
    const protocolRuns = this.getProtocolRunCount(userId)
    const streak = this.getDailyStreak(userId)

    return {
      sessionCount: sessions.length,
      protocolsCompleted: protocolRuns,
      dailyStreak: streak,
      initialIntention: user?.initial_intention,
      breakthroughs: breakthroughs.map(b => ({
        description: b.description,
        before: b.belief_before,
        after: b.belief_after,
        date: b.created_at
      })),
      beliefs: beliefs.map(b => ({
        id: b.id,
        belief: b.belief,
        type: b.belief_type,
        category: b.category,
        intensity: b.intensity,
        status: b.status,
        identified: b.identified_at,
        transformed: b.transformed_at
      })),
    }
  }
}

export default store
