'use strict'

// The hosted entry point imports the public status-only backup into the same
// origin storage used by the independent offline reader. No data is uploaded.
const frame = document.getElementById('book')
const status = document.getElementById('sync-status')
const syncButton = document.getElementById('sync')
let running = false

function trackFrameHash() {
  try {
    const hash = frame.contentWindow.location.hash
    if (location.hash !== hash) history.replaceState(null, '', location.pathname + location.search + hash)
  } catch {
    // The reader links to external sources; never access an external frame.
  }
}
frame.addEventListener('load', () => {
  try {
    if (frame.contentWindow.location.origin !== location.origin) return
    frame.contentWindow.addEventListener('hashchange', trackFrameHash)
    trackFrameHash()
  } catch {}
})
frame.src = 'learning-path.html' + location.hash
window.addEventListener('hashchange', () => {
  try {
    if (frame.contentWindow.location.hash !== location.hash)
      frame.contentWindow.location.hash = location.hash
  } catch {}
})

async function syncProgress() {
  if (running) return
  running = true
  syncButton.disabled = true
  status.textContent = 'Reading shared progress…'
  try {
    const response = await fetch('study-progress.json', { cache: 'no-store', credentials: 'omit' })
    if (!response.ok) throw new Error('HTTP ' + response.status)
    const raw = await response.text()
    if (raw.length > 1024 * 1024) throw new Error('Backup too large')
    const backup = JSON.parse(raw)
    if (backup?.format !== 'visual-notes-progress' || backup.version !== 1 || !Array.isArray(backup.entries))
      throw new Error('Expected public status-only backup')
    const log = createStudyLog(backup.entries.map(record => record.key))
    // restore validates the entire backup and merges strictly newer records.
    const { updated } = log.restore(raw)
    if (log.memoryOnly) throw new Error('Browser storage unavailable')
    // The iframe already observes same-origin storage events and refreshes
    // its progress display. The latest local marks remain intact.
    status.textContent = updated
      ? 'Shared progress synced (' + updated + ' updated)'
      : 'Shared progress up to date'
  } catch {
    status.textContent = 'Shared sync unavailable · local progress kept'
  } finally {
    running = false
    syncButton.disabled = false
  }
}
syncButton.addEventListener('click', syncProgress)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') syncProgress()
})
syncProgress()
