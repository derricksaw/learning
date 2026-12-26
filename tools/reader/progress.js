'use strict'

function createStudyLog(validKeys, onExternalChange) {
  const keys = new Set(validKeys)
  const records = new Map()
  const prefix = 'visual-notes.progress.v1.'
  const format = 'visual-notes-progress'
  const states = ['new', 'learning', 'review', 'done']
  const maxTime = 8640000000000000 // Last epoch millisecond representable by Date.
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

  function valid(record, fields) {
    return (
      states.includes(record?.status) &&
      Number.isSafeInteger(record.changedAt) &&
      record.changedAt > 0 &&
      record.changedAt <= maxTime &&
      Object.keys(record).length === fields
    )
  }

  function read(key) {
    if (!storage) return
    try {
      const record = parse(storage.getItem(prefix + key))
      if (valid(record, 2)) records.set(key, record)
      else records.delete(key)
    } catch {
      storage = null
    }
  }

  function write(key, status, changedAt) {
    // Keep explicit resets so an older backup cannot bring back cleared progress.
    const record = { status, changedAt }
    records.set(key, record)
    try {
      storage?.setItem(prefix + key, JSON.stringify(record))
    } catch {
      // After a failed write, preserve this session's changes for export.
      storage = null
    }
  }

  keys.forEach(read)
  if (storage) {
    window.addEventListener('storage', (event) => {
      if (!storage || (event.storageArea && event.storageArea !== storage)) return
      if (event.key === null) keys.forEach(read)
      else {
        if (!event.key.startsWith(prefix)) return
        const key = event.key.slice(prefix.length)
        if (!keys.has(key)) return
        read(key)
      }
      onExternalChange?.()
    })
  }

  const changedAt = (key) => records.get(key)?.changedAt ?? 0
  return {
    status: (key) => records.get(key)?.status ?? 'new',
    changedAt,
    get memoryOnly() {
      return !storage
    },
    mark(key, status) {
      if (!keys.has(key) || !states.includes(status)) throw new Error('Invalid progress update.')
      read(key)
      const time = Math.max(Date.now(), changedAt(key) + 1)
      write(key, status, Math.min(time, maxTime))
    },
    backup() {
      const entries = Array.from(records, ([key, record]) => ({ key, ...record }))
      return JSON.stringify({ format, version: 1, entries }, null, 2)
    },
    restore(text) {
      const invalid = new Error('Choose a valid Visual Notes progress backup (version 1).')
      if (typeof text !== 'string' || text.length > 1024 * 1024) throw invalid
      const data = parse(text)
      if (
        data?.format !== format ||
        data.version !== 1 ||
        !Array.isArray(data.entries) ||
        Object.keys(data).length !== 3
      )
        throw invalid

      // Validate the whole file, including unknown items, before touching any progress.
      const seen = new Set()
      for (const entry of data.entries) {
        if (
          !valid(entry, 3) ||
          typeof entry.key !== 'string' ||
          !/^(topic:[1-9]\d*|exercise:(?!000)\d{3}|exercise:[1-9]\d{3,})$/.test(entry.key) ||
          seen.has(entry.key)
        )
          throw invalid
        seen.add(entry.key)
      }

      let updated = 0
      for (const { key, status, changedAt: time } of data.entries) {
        if (!keys.has(key)) continue
        read(key)
        if (time <= changedAt(key)) continue
        write(key, status, time)
        updated++
      }
      return { updated, skipped: data.entries.length - updated }
    },
  }
}
