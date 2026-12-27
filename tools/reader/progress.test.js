// Run with node --test tools/reader/progress.test.js. No external packages required.
'use strict'

const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { test } = require('node:test')
const { runInNewContext } = require('node:vm')

const source = readFileSync(join(__dirname, 'progress.js'), 'utf8')
const topic = 'topic:15'
const exercise = 'exercise:015'
const example = { level: 'applied', cue: 'Timeout?', correction: 'Check the provider.' }
const day = 86400000

function open(localStorage, keys = [topic, exercise]) {
  const tab = { now: 1700000000000 }
  const window = { localStorage, addEventListener: (_, handler) => { tab.notify = handler } }
  const create = runInNewContext(source + '\ncreateStudyLog', { window, Date: { now: () => tab.now } })
  tab.log = create(keys)
  return tab
}

test('rating changes only recall, mastery keeps the interval, forgetting restarts it', () => {
  const tab = open()
  const { log } = tab
  log.mark(topic, 'done')
  log.saveRecall(topic, example)
  assert.equal(log.recall(topic).dueAt, tab.now)
  for (const days of [1, 3, 7, 14, 30, 30]) {
    log.rateRecall(topic, 'good')
    tab.now += days * day
    assert.equal(log.recall(topic).dueAt, tab.now)
  }
  log.saveRecall(topic, { ...example, level: 'defended' })
  assert.equal(log.recall(topic).step, 5)
  log.rateRecall(topic, 'again')
  assert.equal(log.recall(topic).lapses, 1)
  assert.equal(log.recall(topic).step, 0)
  assert.equal(log.recall(topic).dueAt, tab.now + day)
  assert.equal(log.status(topic), 'done')
  assert.equal(log.recall(exercise), null)
})

test('rapid repeats leave the next review unchanged until its exact due time', () => {
  const tab = open()
  const { log } = tab
  log.saveRecall(topic, example)
  log.rateRecall(topic, 'good')
  const first = log.recall(topic)
  log.rateRecall(topic, 'good')
  tab.now = first.dueAt - 1
  log.rateRecall(topic, 'good')
  assert.deepEqual(log.recall(topic), first)
  tab.now++
  log.rateRecall(topic, 'good')
  assert.equal(log.recall(topic).step, 2)
  assert.equal(log.recall(topic).dueAt, tab.now + 3 * day)
  log.rateRecall(topic, 'again')
  log.rateRecall(topic, 'good')
  assert.equal(log.recall(topic).step, 0)
  assert.equal(log.recall(topic).dueAt, tab.now + day)
})

test('changing either text field resets the schedule, but a new level preserves it', () => {
  for (const edit of [{ cue: 'New question?' }, { correction: 'New answer.' }, { cue: '' }]) {
    const tab = open()
    const { log } = tab
    log.saveRecall(topic, example)
    log.rateRecall(topic, 'again')
    tab.now += day
    log.rateRecall(topic, 'good')
    log.saveRecall(topic, { level: 'defended' })
    const card = log.recall(topic)
    assert.equal(card.cue, example.cue)
    assert.equal(card.correction, example.correction)
    assert.equal(card.dueAt, tab.now + day)
    assert.equal(card.step, 1)
    assert.equal(card.lapses, 1)
    log.saveRecall(topic, { ...card, ...edit })
    assert.equal(log.recall(topic).dueAt, tab.now)
    assert.equal(log.recall(topic).step, 0)
    assert.equal(log.recall(topic).lapses, 0)
  }
})

test('a fresh read sees another tab’s edit or deletion before the storage event', () => {
  const map = new Map()
  const storage = { getItem: (k) => map.get(k), setItem: (k, v) => map.set(k, v) }
  const writer = open(storage).log
  writer.saveRecall(topic, example)
  const reader = open(storage).log
  const before = reader.recall(topic)
  writer.saveRecall(topic, { ...example, cue: 'Another case?' })
  assert.equal(reader.recall(topic).changedAt, before.changedAt)
  assert.equal(reader.recall(topic, true).cue, 'Another case?')
  assert.ok(reader.recall(topic).changedAt > before.changedAt)
  writer.clearRecall(topic)
  assert.equal(reader.recall(topic, true), null)
})

test('v1/v2 imports merge independently and a cleared card stays cleared', () => {
  const { log } = open()
  log.mark(topic, 'learning')
  const v1 = log.backup()
  assert.equal(JSON.parse(v1).version, 1)
  log.saveRecall(topic, example)
  const v2 = log.backup()
  assert.equal(JSON.parse(v2).version, 2)
  const fresh = open().log
  assert.equal(fresh.restore(v1).updated, 1)
  assert.equal(fresh.restore(v2).updated, 1)
  fresh.clearRecall(topic)
  assert.equal(fresh.restore(v2).updated, 0)
  assert.ok(!fresh.backup().includes(example.correction))
  log.restore(fresh.backup())
  assert.equal(log.recall(topic), null)
  assert.equal(log.status(topic), 'learning')
})

test('invalid recall data prevents all updates, even to status', () => {
  const { log } = open()
  log.mark(topic, 'done')
  log.saveRecall(topic, example)
  const data = JSON.parse(log.backup())
  const fresh = open().log
  for (const invalid of [{ dueAt: -1 }, { step: 6 }, { level: 'wrong' }, { cue: 'x'.repeat(241) }]) {
    const recalls = [{ ...data.recalls[0], ...invalid }]
    assert.throws(() => fresh.restore(JSON.stringify({ ...data, recalls })))
    assert.equal(fresh.status(topic), 'new')
  }
  assert.throws(() => fresh.restore(' '.repeat(1024 * 1024 + 1)))
  assert.throws(() => fresh.rateRecall(topic, 'good'))
})

test('other tabs synchronize and failed writes retain an exportable in-memory copy', () => {
  const map = new Map()
  const storage = { getItem: (k) => map.get(k), setItem: (k, v) => map.set(k, v) }
  const tab = open(storage)
  const { log } = open(storage)
  log.saveRecall(exercise, example)
  tab.notify({ key: map.keys().next().value })
  assert.equal(tab.log.recall(exercise).cue, example.cue)
  assert.equal(open(storage).log.recall(exercise).cue, example.cue)
  storage.setItem = () => { throw new Error('Storage full') }
  log.rateRecall(exercise, 'good')
  assert.ok(log.memoryOnly)
  const fresh = open().log
  fresh.restore(log.backup())
  assert.equal(fresh.recall(exercise).step, 1)
})

test('full-size cards with multilingual prompts fit the file limit and round-trip', () => {
  const keys = Array.from({ length: 255 }, (_, i) => 'topic:' + (i + 1))
  const { log } = open(undefined, keys)
  for (const key of keys) {
    log.saveRecall(key, { level: 'understood', cue: '学'.repeat(240), correction: '習'.repeat(500) })
    log.mark(key, 'review')
  }
  const backup = log.backup()
  assert.ok(Buffer.byteLength(backup) < 1024 * 1024)
  const fresh = open(undefined, keys).log
  assert.equal(fresh.restore(backup).updated, 510)
  assert.equal(fresh.recall(topic).cue, '学'.repeat(240))
})
