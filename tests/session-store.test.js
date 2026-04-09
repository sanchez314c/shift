import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { BELIEF_CATEGORIES, SCANNER_QUESTIONS, PROTOCOLS, DAILY_PRACTICES, DAILY_AI_PROMPTS } from '../server/protocols.js'

describe('protocols.js — static data integrity', () => {
  describe('BELIEF_CATEGORIES', () => {
    it('has 6 categories', () => {
      assert.equal(BELIEF_CATEGORIES.length, 6)
    })

    it('each category has required fields', () => {
      for (const cat of BELIEF_CATEGORIES) {
        assert.ok(cat.id, `category missing id: ${JSON.stringify(cat)}`)
        assert.ok(cat.label, `category missing label: ${cat.id}`)
        assert.ok(cat.icon, `category missing icon: ${cat.id}`)
        assert.ok(cat.description, `category missing description: ${cat.id}`)
      }
    })

    it('category IDs match expected set', () => {
      const ids = new Set(BELIEF_CATEGORIES.map(c => c.id))
      const expected = new Set(['self_worth', 'relationships', 'abundance', 'fear_safety', 'purpose', 'control'])
      assert.deepEqual(ids, expected)
    })
  })

  describe('SCANNER_QUESTIONS', () => {
    it('has 16 questions', () => {
      assert.equal(SCANNER_QUESTIONS.length, 16)
    })

    it('each question has required fields', () => {
      for (const q of SCANNER_QUESTIONS) {
        assert.ok(q.category, `question missing category`)
        assert.ok(q.prompt, `question missing prompt`)
        assert.ok(['open', 'scale', 'choice'].includes(q.type), `invalid type: ${q.type}`)
      }
    })

    it('scale questions have scale config', () => {
      for (const q of SCANNER_QUESTIONS) {
        if (q.type === 'scale') {
          assert.ok(q.scale, `scale question missing scale config`)
          assert.ok(q.scale.min !== undefined)
          assert.ok(q.scale.max !== undefined)
          assert.ok(q.scale.minLabel)
          assert.ok(q.scale.maxLabel)
        }
      }
    })

    it('choice questions have options', () => {
      for (const q of SCANNER_QUESTIONS) {
        if (q.type === 'choice') {
          assert.ok(Array.isArray(q.options), `choice question missing options`)
          assert.ok(q.options.length >= 2, `choice question needs at least 2 options`)
        }
      }
    })

    it('all question categories are valid', () => {
      const validCats = new Set(BELIEF_CATEGORIES.map(c => c.id))
      for (const q of SCANNER_QUESTIONS) {
        assert.ok(validCats.has(q.category), `invalid category: ${q.category}`)
      }
    })
  })

  describe('PROTOCOLS', () => {
    it('has 4 protocols', () => {
      assert.equal(PROTOCOLS.length, 4)
    })

    it('each protocol has required fields', () => {
      for (const p of PROTOCOLS) {
        assert.ok(p.id)
        assert.ok(p.name)
        assert.ok(p.icon)
        assert.ok(p.duration)
        assert.ok(p.description)
        assert.ok(p.category)
        assert.ok(Array.isArray(p.steps))
        assert.ok(p.steps.length >= 2, `${p.id} has too few steps`)
      }
    })

    it('protocol IDs are unique', () => {
      const ids = PROTOCOLS.map(p => p.id)
      assert.equal(new Set(ids).size, ids.length)
    })

    it('each step has id and title', () => {
      for (const p of PROTOCOLS) {
        for (const s of p.steps) {
          assert.ok(s.id, `${p.id} step missing id`)
          assert.ok(s.title, `${p.id} step missing title`)
          assert.ok(s.type, `${p.id}/${s.id} step missing type`)
        }
      }
    })

    it('each protocol has at least 3 steps and a final integration/check step', () => {
      for (const p of PROTOCOLS) {
        assert.ok(p.steps.length >= 3, `${p.id} should have at least 3 steps`)
        const lastStep = p.steps[p.steps.length - 1]
        assert.ok(
          ['complete', 'check', 'integration'].includes(lastStep.id),
          `${p.id} last step should be integration/check/goodbye, got: ${lastStep.id}`
        )
      }
    })

    it('steps with ai_prompt have valid templates', () => {
      for (const p of PROTOCOLS) {
        for (const s of p.steps) {
          if (s.ai_prompt) {
            assert.equal(typeof s.ai_prompt, 'string', `${p.id}/${s.id} ai_prompt must be string`)
            assert.ok(s.ai_prompt.length > 20, `${p.id}/${s.id} ai_prompt too short`)
          }
        }
      }
    })
  })

  describe('DAILY_PRACTICES', () => {
    it('has morning and evening', () => {
      assert.ok(DAILY_PRACTICES.morning)
      assert.ok(DAILY_PRACTICES.evening)
    })
  })

  describe('DAILY_AI_PROMPTS', () => {
    it('has morning and evening templates', () => {
      assert.ok(DAILY_AI_PROMPTS.morning)
      assert.ok(DAILY_AI_PROMPTS.evening)
      assert.ok(DAILY_AI_PROMPTS.morning.includes('{focus}'))
      assert.ok(DAILY_AI_PROMPTS.evening.includes('{focus}'))
    })
  })
})

describe('fillTemplate — prompt variable interpolation', () => {
  // Re-implement the function from server/index.js for unit testing
  function fillTemplate(template, vars) {
    let result = template
    for (const [key, value] of Object.entries(vars)) {
      result = result.replace(new RegExp('\\{' + key + '\\}', 'g'), value ?? '')
    }
    return result
  }

  it('replaces single variable', () => {
    const result = fillTemplate('Hello {name}', { name: 'World' })
    assert.equal(result, 'Hello World')
  })

  it('replaces multiple variables', () => {
    const result = fillTemplate('{a} and {b}', { a: 'X', b: 'Y' })
    assert.equal(result, 'X and Y')
  })

  it('replaces repeated variables', () => {
    const result = fillTemplate('{x} + {x}', { x: '1' })
    assert.equal(result, '1 + 1')
  })

  it('leaves unreferenced vars as-is (only replaces keys present in vars)', () => {
    const result = fillTemplate('{missing} text', {})
    assert.equal(result, '{missing} text')
  })

  it('handles null values', () => {
    const result = fillTemplate('{val} text', { val: null })
    assert.equal(result, ' text')
  })

  it('does not double-replace', () => {
    const result = fillTemplate('{a}', { a: '{b}' })
    assert.equal(result, '{b}')
  })
})
