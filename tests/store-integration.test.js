import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import Database from 'better-sqlite3'
import { mkdirSync, rmSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'url'
import { v4 as uuidv4 } from 'uuid'

const __dirname = dirname(fileURLToPath(import.meta.url))
const TEST_DIR = join(__dirname, '__test_data__')

// Recreate the store logic with a test DB for isolated testing
function createStore(db) {
  db.pragma('journal_mode = WAL')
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
    getUserSessions: db.prepare('SELECT * FROM sessions WHERE user_id = ? ORDER BY started_at DESC'),
    endSession: db.prepare('UPDATE sessions SET ended_at = CURRENT_TIMESTAMP, summary = ? WHERE id = ?'),
    addBreakthrough: db.prepare('INSERT INTO breakthroughs (user_id, session_id, description, belief_before, belief_after) VALUES (?, ?, ?, ?, ?)'),
    getUserBreakthroughs: db.prepare('SELECT * FROM breakthroughs WHERE user_id = ? ORDER BY created_at DESC'),
    addBelief: db.prepare('INSERT INTO beliefs (user_id, belief, belief_type, category, intensity) VALUES (?, ?, ?, ?, ?)'),
    getUserBeliefs: db.prepare('SELECT * FROM beliefs WHERE user_id = ? ORDER BY identified_at DESC'),
    transformBelief: db.prepare('UPDATE beliefs SET status = ?, transformed_at = CURRENT_TIMESTAMP WHERE id = ?'),
    addProtocolRun: db.prepare('INSERT INTO protocol_runs (user_id, session_id, protocol_id, context_data) VALUES (?, ?, ?, ?)'),
    completeProtocolRun: db.prepare('UPDATE protocol_runs SET completed_at = CURRENT_TIMESTAMP, context_data = ? WHERE id = ?'),
    getProtocolRunCount: db.prepare('SELECT COUNT(*) as count FROM protocol_runs WHERE user_id = ? AND completed_at IS NOT NULL'),
    addDailyLog: db.prepare('INSERT INTO daily_log (user_id, type, content) VALUES (?, ?, ?)'),
    getDailyStreak: db.prepare("SELECT COUNT(DISTINCT date(created_at)) as streak FROM daily_log WHERE user_id = ? AND created_at >= date('now', '-30 days')"),
  }

  return {
    createUser(name) {
      const id = uuidv4()
      stmts.createUser.run(id, name || null)
      return { id, name }
    },
    getUser(id) {
      const user = stmts.getUser.get(id)
      if (user) {
        try { user.profile_data = JSON.parse(user.profile_data || '{}') } catch { user.profile_data = {} }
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
    getUserSessions(userId) { return stmts.getUserSessions.all(userId) },
    endSession(id, summary) { stmts.endSession.run(summary || null, id) },
    addBreakthrough(userId, sessionId, description, beliefBefore, beliefAfter) {
      stmts.addBreakthrough.run(userId, sessionId, description, beliefBefore || null, beliefAfter || null)
    },
    getUserBreakthroughs(userId) { return stmts.getUserBreakthroughs.all(userId) },
    addBelief(userId, belief, type = 'limiting', category = null, intensity = 5) {
      stmts.addBelief.run(userId, belief, type, category, intensity)
    },
    getUserBeliefs(userId) { return stmts.getUserBeliefs.all(userId) },
    transformBelief(beliefId, newStatus = 'transformed') { stmts.transformBelief.run(newStatus, beliefId) },
    addProtocolRun(userId, sessionId, protocolId, contextData = {}) {
      const info = stmts.addProtocolRun.run(userId, sessionId, protocolId, JSON.stringify(contextData))
      return info.lastInsertRowid
    },
    completeProtocolRun(runId, contextData = {}) {
      stmts.completeProtocolRun.run(JSON.stringify(contextData), runId)
    },
    getProtocolRunCount(userId) { return stmts.getProtocolRunCount.get(userId)?.count || 0 },
    addDailyLog(userId, type, content) { stmts.addDailyLog.run(userId, type, content) },
    getDailyStreak(userId) { return stmts.getDailyStreak.get(userId)?.streak || 0 },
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
        breakthroughs,
        beliefs,
      }
    },
  }
}

describe('session-store (integration)', () => {
  let store
  let db

  before(() => {
    mkdirSync(TEST_DIR, { recursive: true })
    db = new Database(join(TEST_DIR, 'test.db'))
    store = createStore(db)
  })

  after(() => {
    db.close()
    if (existsSync(TEST_DIR)) {
      rmSync(TEST_DIR, { recursive: true, force: true })
    }
  })

  describe('user CRUD', () => {
    it('creates a user with name', () => {
      const user = store.createUser('Alice')
      assert.ok(user.id)
      assert.equal(user.name, 'Alice')
    })

    it('creates a user without name', () => {
      const user = store.createUser(null)
      assert.ok(user.id)
      assert.equal(user.name, null)
    })

    it('retrieves a user by id', () => {
      const created = store.createUser('Bob')
      const found = store.getUser(created.id)
      assert.equal(found.name, 'Bob')
      assert.equal(found.id, created.id)
    })

    it('returns undefined for non-existent user', () => {
      const found = store.getUser('00000000-0000-4000-8000-000000000000')
      assert.equal(found, undefined)
    })

    it('updates user fields', () => {
      const user = store.createUser('Charlie')
      const updated = store.updateUser(user.id, {
        name: 'Charles',
        onboarding_complete: 1,
        initial_intention: 'Transform my self-worth',
        profile_data: { test: true },
      })
      assert.equal(updated.name, 'Charles')
      assert.equal(updated.onboarding_complete, 1)
      assert.equal(updated.initial_intention, 'Transform my self-worth')
      assert.deepEqual(updated.profile_data, { test: true })
    })

    it('returns null when updating non-existent user', () => {
      const result = store.updateUser('00000000-0000-4000-8000-000000000000', { name: 'Ghost' })
      assert.equal(result, null)
    })
  })

  describe('beliefs', () => {
    it('adds and retrieves beliefs', () => {
      const user = store.createUser('BeliefUser')
      store.addBelief(user.id, 'I am not enough', 'limiting', 'self_worth', 8)
      store.addBelief(user.id, 'Money is scarce', 'limiting', 'abundance', 6)

      const beliefs = store.getUserBeliefs(user.id)
      assert.equal(beliefs.length, 2)
    })

    it('transforms belief status', () => {
      const user = store.createUser('TransformUser')
      store.addBelief(user.id, 'I cannot trust anyone', 'limiting', 'relationships', 7)
      const beliefs = store.getUserBeliefs(user.id)
      const beliefId = beliefs[0].id

      store.transformBelief(beliefId, 'transforming')
      const updated = store.getUserBeliefs(user.id)
      assert.equal(updated[0].status, 'transforming')
    })

    it('isolates beliefs per user', () => {
      const user1 = store.createUser('Isolated1')
      const user2 = store.createUser('Isolated2')
      store.addBelief(user1.id, 'Belief A', 'limiting', 'self_worth', 5)
      store.addBelief(user2.id, 'Belief B', 'limiting', 'abundance', 3)

      assert.equal(store.getUserBeliefs(user1.id).length, 1)
      assert.equal(store.getUserBeliefs(user2.id).length, 1)
      assert.equal(store.getUserBeliefs(user1.id)[0].belief, 'Belief A')
    })
  })

  describe('sessions', () => {
    it('creates and retrieves sessions', () => {
      const user = store.createUser('SessionUser')
      const session = store.createSession(user.id, 'protocol', 'belief_rewrite')
      assert.ok(session.id)

      const sessions = store.getUserSessions(user.id)
      assert.equal(sessions.length, 1)
    })

    it('ends a session with summary', () => {
      const user = store.createUser('EndSessionUser')
      const session = store.createSession(user.id, 'protocol')
      store.endSession(session.id, 'Completed')

      const sessions = store.getUserSessions(user.id)
      assert.ok(sessions[0].ended_at)
      assert.equal(sessions[0].summary, 'Completed')
    })
  })

  describe('breakthroughs', () => {
    it('records and retrieves breakthroughs', () => {
      const user = store.createUser('BTUser')
      const session = store.createSession(user.id, 'protocol', 'belief_rewrite')

      store.addBreakthrough(
        user.id, session.id,
        'belief_rewrite: I am not enough → I am already enough',
        'I am not enough', 'I am already enough'
      )

      const bts = store.getUserBreakthroughs(user.id)
      assert.equal(bts.length, 1)
      assert.equal(bts[0].belief_before, 'I am not enough')
      assert.equal(bts[0].belief_after, 'I am already enough')
    })
  })

  describe('protocol runs', () => {
    it('tracks protocol runs and counts completions', () => {
      const user = store.createUser('ProtoUser')
      const session = store.createSession(user.id, 'protocol')

      const runId = store.addProtocolRun(user.id, session.id, 'belief_rewrite', { belief: 'test' })
      assert.ok(runId)

      store.completeProtocolRun(runId, { completed: true })
      const count = store.getProtocolRunCount(user.id)
      assert.equal(count, 1)
    })

    it('does not count incomplete runs', () => {
      const user = store.createUser('IncompleteUser')
      const session = store.createSession(user.id, 'protocol')

      store.addProtocolRun(user.id, session.id, 'pattern_interrupt', {})
      const count = store.getProtocolRunCount(user.id)
      assert.equal(count, 0)
    })
  })

  describe('daily log', () => {
    it('logs daily practices and tracks streak', () => {
      const user = store.createUser('DailyUser')

      store.addDailyLog(user.id, 'morning', 'Today I will be present')
      store.addDailyLog(user.id, 'evening', 'I noticed a shift')

      const streak = store.getDailyStreak(user.id)
      assert.ok(streak >= 1)
    })
  })

  describe('journey summary', () => {
    it('aggregates all user journey data', () => {
      const user = store.createUser('JourneyUser')

      store.addBelief(user.id, 'I am stuck', 'limiting', 'control', 5)
      store.addDailyLog(user.id, 'morning', 'test')
      store.addBreakthrough(user.id, null, 'Shift happened', 'old', 'new')

      const journey = store.getJourneySummary(user.id)
      assert.equal(journey.beliefs.length, 1)
      assert.equal(journey.breakthroughs.length, 1)
      assert.ok(journey.dailyStreak >= 1)
      assert.equal(journey.sessionCount, 0) // no sessions created for this user
    })
  })
})
