'use strict'

function createStudyLog(validKeys, onExternalChange) {
  const keys = new Set(validKeys)
  const progress = { prefix: 'visual-notes.progress.v1.', records: new Map(), valid: validStatus }
  const recalls = { prefix: 'visual-notes.recall.v1.', records: new Map(), valid: validRecall }
  const format = 'visual-notes-progress'
  const states = ['new', 'learning', 'review', 'done']
  const levels = ['explored', 'understood', 'reconstructed', 'applied', 'defended']
  const days = [1, 3, 7, 14, 30]
  const maxTime = 8640000000000000 // Last epoch millisecond representable by Date.
  const validTime = (n) => Number.isSafeInteger(n) && n > 0 && n <= maxTime
  const count = (n) => Number.isSafeInteger(n) && n >= 0

  let storage
  try {
    storage = window.localStorage
  } catch {
    // Opening an offline file can block even the storage getter.
  }

  function parse(text) {
    try {
      return JSON.parse(text)
    } catch {
      return null
    }
  }

  function validStatus(record) {
    return (
      states.includes(record?.status) &&
      validTime(record.changedAt) &&
      Object.keys(record).length === 2
    )
  }

  // Even a full set of cards must fit in the reader's 1 MB JSON backup.
  // Unpaired surrogates and non-text controls can expand to six-byte escapes.
  const validText = (value, limit) =>
    typeof value === 'string' &&
    value.length <= limit &&
    !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ud800-\udfff]/u.test(value)

  function validRecall(record) {
    if (!validTime(record?.changedAt)) return false
    if (record.deleted === true) return Object.keys(record).length === 2
    return (
      Object.keys(record).length === 7 &&
      levels.includes(record.level) &&
      validText(record.cue, 240) &&
      validText(record.correction, 500) &&
      validTime(record.dueAt) &&
      count(record.step) &&
      record.step <= days.length &&
      count(record.lapses)
    )
  }

  function read(log, key) {
    if (!storage) return
    try {
      const record = parse(storage.getItem(log.prefix + key))
      if (log.valid(record)) log.records.set(key, record)
      else log.records.delete(key)
    } catch {
      storage = null
    }
  }

  function write(log, key, record) {
    log.records.set(key, record)
    try {
      storage?.setItem(log.prefix + key, JSON.stringify(record))
    } catch {
      // After a failed write, preserve this session's changes for export.
      storage = null
    }
  }

  function reload() {
    for (const key of keys) {
      read(progress, key)
      read(recalls, key)
    }
  }
  reload()
  if (storage) {
    window.addEventListener('storage', (event) => {
      if (!storage || (event.storageArea && event.storageArea !== storage)) return
      if (event.key === null) reload()
      else {
        const log = [progress, recalls].find((item) => event.key.startsWith(item.prefix))
        if (!log) return
        const key = event.key.slice(log.prefix.length)
        if (!keys.has(key)) return
        read(log, key)
      }
      onExternalChange?.()
    })
  }

  function update(log, key, makeRecord) {
    if (!keys.has(key)) throw new Error('Unknown study item.')
    read(log, key)
    const prior = log.records.get(key)
    const next = makeRecord(prior)
    if (next === prior) return
    const changedAt = Math.min(maxTime, Math.max(Date.now(), (prior?.changedAt ?? 0) + 1))
    const record = { ...next, changedAt }
    if (!log.valid(record)) throw new Error('Invalid progress update.')
    write(log, key, record)
  }

  const entries = (log) => Array.from(log.records, ([key, record]) => ({ key, ...record }))
  return {
    status: (key) => progress.records.get(key)?.status ?? 'new',
    changedAt: (key) => progress.records.get(key)?.changedAt ?? 0,
    get memoryOnly() {
      return !storage
    },
    mark(key, status) {
      update(progress, key, () => ({ status }))
    },
    recall(key, fresh = false) {
      // A storage event from another tab may still be waiting when a form is submitted.
      if (fresh && keys.has(key)) read(recalls, key)
      const card = recalls.records.get(key)
      return card && !card.deleted ? { ...card } : null
    },
    saveRecall(key, changes) {
      update(recalls, key, (prior) => {
        const { level, cue = prior?.cue ?? '', correction = prior?.correction ?? '' } = changes
        if (prior?.cue === cue && prior?.correction === correction) return { ...prior, level }
        // A different prompt or answer needs its own first recall.
        return { level, cue, correction, dueAt: Date.now(), step: 0, lapses: 0 }
      })
    },
    rateRecall(key, rating) {
      update(recalls, key, (card) => {
        if (!card || card.deleted || !['again', 'good'].includes(rating))
          throw new Error('Invalid recall rating.')
        const now = Date.now()
        if (rating === 'good' && now < card.dueAt) return card
        const step = rating === 'again' ? 0 : Math.min(card.step + 1, days.length)
        const interval = days[Math.max(step - 1, 0)]
        return {
          ...card,
          step,
          lapses: card.lapses + (rating === 'again' ? 1 : 0),
          dueAt: Math.min(maxTime, now + interval * 86400000),
        }
      })
    },
    clearRecall(key) {
      // Keep a timestamp, without personal text, so old backups cannot undo the reset.
      update(recalls, key, () => ({ deleted: true }))
    },
    backup() {
      const data = { format, version: 1, entries: entries(progress) }
      if (recalls.records.size) {
        data.version = 2
        data.recalls = entries(recalls)
      }
      return JSON.stringify(data, null, 2)
    },
    restore(text) {
      const invalid = new Error('Choose a valid Visual Notes progress backup (version 1 or 2).')
      if (typeof text !== 'string' || text.length > 1024 * 1024) throw invalid
      const data = parse(text)
      if (
        data?.format !== format ||
        ![1, 2].includes(data.version) ||
        Object.keys(data).length !== (data.version === 1 ? 3 : 4)
      )
        throw invalid

      // Validate every entry, including unknown items, before touching either log.
      const pending = []
      function validate(log, items) {
        if (!Array.isArray(items)) throw invalid
        const seen = new Set()
        for (const item of items) {
          if (typeof item?.key !== 'string') throw invalid
          const { key, ...record } = item
          if (
            !/^(topic:[1-9]\d*|exercise:(?!000)\d{3}|exercise:[1-9]\d{3,})$/.test(key) ||
            seen.has(key) ||
            !log.valid(record)
          )
            throw invalid
          seen.add(key)
          pending.push({ log, key, record })
        }
      }
      validate(progress, data.entries)
      if (data.version === 2) validate(recalls, data.recalls)

      let updated = 0
      for (const { log, key, record } of pending) {
        if (!keys.has(key)) continue
        read(log, key)
        if (record.changedAt <= (log.records.get(key)?.changedAt ?? 0)) continue
        write(log, key, record)
        updated++
      }
      return { updated, skipped: pending.length - updated }
    },
  }
}
