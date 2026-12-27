'use strict'
const el = (id) => document.getElementById(id)
const { topics, areas, routes, labs, plans } = JSON.parse(el('catalog').textContent)
const pages = JSON.parse(el('pages').textContent)
const references = [...el('references').querySelectorAll('a[data-file]')]
let reference
const ids = Object.keys(topics).map(Number)
const number = (n) => String(n).padStart(2, '0')
const escapeText = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const github = (file) =>
  'https://github.com/derricksaw/learning/blob/master/' +
  file.split('/').map(encodeURIComponent).join('/')
const urlFor = (id, route) => '#lesson-' + id + (route ? '/' + route : '')
const saved = new Set()
const storageKey = 'visual-notes.saved.v1'
let ephemeral = false
function readSaved() {
  if (ephemeral) return
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '[]')
    saved.clear()
    if (Array.isArray(stored))
      stored.forEach((id) => {
        if (ids.includes(id)) saved.add(id)
      })
  } catch {
    ephemeral = true
  }
}
readSaved()
window.addEventListener('storage', (e) => {
  if (e.key === storageKey || e.key === null) {
    readSaved()
    updateSave()
    refresh()
  }
})

let view = 'topics',
  subject = '',
  selectedRoute = null,
  active = 0
let frame = el('reader').querySelector('iframe'),
  currentFile = '',
  loaded = false
let anchor = '',
  lastButton,
  steps = ids
const bookmark =
  '<svg aria-hidden="true" width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 2h12v14l-6-4-6 4z" stroke-linejoin="round"/></svg>'
const counts = {
  topics: ids.length,
  practice: labs.length,
  planned: plans.reduce((n, p) => n + p.items.length, 0),
}
const topicKey = (id) => 'topic:' + id
const exerciseKey = (id) => 'exercise:' + id
const topicKeys = ids.map(topicKey)
const exerciseKeys = labs.map((lab) => exerciseKey(lab.id))
const trackKeys = [...topicKeys, ...exerciseKeys]
const statusLabels = { new: 'Not started', learning: 'In progress', review: 'Review', done: 'Done' }
let shelfStale = false
let returnToChallenge = false
let refreshTimer
const study = createStudyLog(trackKeys, () => {
  // A backup imported by another tab can generate one event per item.
  clearTimeout(refreshTimer)
  refreshTimer = setTimeout(progressChanged, 50)
})
const stateOf = (id) => study.status(topicKey(id))
const completed = (keys) => keys.filter((key) => study.status(key) === 'done').length
const newest = (a, b) => study.changedAt(b) - study.changedAt(a)
const updatedDate = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function statusOptions(state) {
  return Object.entries(statusLabels)
    .map(
      ([value, label]) =>
        `<option value="${value}" ${value === state ? 'selected' : ''}>${label}</option>`,
    )
    .join('')
}

function statusPicker(key, label) {
  const state = study.status(key)
  return `<select class="study-status" aria-label="Progress for ${escapeText(label)}"
    data-track="${key}" data-state="${state}">${statusOptions(state)}</select>`
}

function syncToolbar() {
  if (!active) return
  const picker = el('topic-progress')
  // A single lesson can contain multiple topics. Make the target explicit.
  for (const option of picker.options)
    option.textContent = number(active) + ' · ' + statusLabels[option.value]
  picker.value = picker.dataset.state = stateOf(active)
  picker.setAttribute(
    'aria-label',
    'Progress for topic ' + number(active) + ' · ' + topics[active].title,
  )
}

const taskDialog = el('task')
const taskStatus = el('task-status')
taskStatus.innerHTML = statusOptions('new')
function syncTask() {
  taskStatus.value = taskStatus.dataset.state = study.status(exerciseKey(taskDialog.dataset.id))
  el('task-warning').hidden = !study.memoryOnly
}

function showTask(lab) {
  taskDialog.dataset.id = lab.id
  const sheet = lab.target.endsWith('.md')
  const label = sheet ? 'Worksheet' : lab.target.endsWith('.py') ? 'Python' : 'Java'
  el('task-label').textContent = 'Order Lab · ' + lab.id + ' / ' + label
  el('task-title').textContent = lab.title
  el('task-goal').textContent = lab.goal
  el('task-before').textContent = lab.before
  el('task-work').textContent = lab.task
  el('task-review').open = false
  el('task-check').textContent = lab.check
  el('task-brief').href = github(lab.href)
  el('task-source').href = github(lab.target)
  el('task-source').textContent = sheet ? 'Worksheet' : 'Source file'
  el('task-file').textContent = lab.target.replace('practice/order-service/', '')
  syncTask()
  if (!taskDialog.open) taskDialog.showModal()
  taskDialog.scrollTop = 0
}

function openTasks(choices, selected = choices[0]) {
  if (!selected) return
  const menu = el('choose-task')
  el('task-options').hidden = choices.length < 2
  menu.replaceChildren(...choices.map((lab) => new Option(lab.id + ' · ' + lab.title, lab.id)))
  menu.value = selected.id
  menu.onchange = () => showTask(choices[menu.selectedIndex])
  showTask(selected)
}

el('lesson-practice').onclick = () => openTasks(labs.filter((lab) => lab.ids.includes(active)))
el('close-task').onclick = () => taskDialog.close()
taskStatus.onchange = () => markProgress(exerciseKey(taskDialog.dataset.id), taskStatus.value)

function progressChanged() {
  if (taskDialog.open) syncTask()
  if (!active) return refresh()
  shelfStale = true
  syncToolbar()
}

function markProgress(key, state) {
  if (study.status(key) === state) return
  study.mark(key, state)
  progressChanged()
  if (study.memoryOnly && active)
    hint('Progress lasts only on this page. Export it from Progress before leaving.')
}
el('topic-progress').innerHTML = statusOptions('new')
el('topic-progress').onchange = (e) => markProgress(topicKey(active), e.target.value)
el('collection').addEventListener('change', (e) => {
  const key = e.target.dataset.track
  if (key) markProgress(key, e.target.value)
})
el('progress-filter').onchange = () => refresh()

function meter(name, label, keys) {
  const tally = { done: 0, learning: 0, review: 0, new: 0 }
  for (const key of keys) tally[study.status(key)]++
  const segments = Object.entries(tally)
    .map(([state, count]) => `<i data-state="${state}" style="flex:${count}"></i>`)
    .join('')
  return `<div class="metric" id="progress-${name}">
    <div class="eyebrow">${label}</div>
    <p><strong>${tally.done} / ${keys.length}</strong> done</p>
    <div class="segments" aria-hidden="true">${segments}</div>
    <div class="legend"><span>${tally.learning} in progress</span><span>${tally.review} for review</span></div>
  </div>`
}

function updateOverview() {
  recall.updateQueue()
  const showing = view === 'progress'
  el('temporary').hidden = !study.memoryOnly
  el('overview').hidden = el('progress-filter').hidden = !showing
  counts.progress = completed(topicKeys) + '/' + topicKeys.length
  if (showing) {
    el('meters').innerHTML =
      meter('topics', 'Topics', topicKeys) + meter('exercises', 'Order Lab exercises', exerciseKeys)
  }
  const pending = trackKeys
    .filter((key) => ['learning', 'review'].includes(study.status(key)))
    .sort(newest)[0]
  el('resume').hidden = !pending
  if (pending) {
    const [kind, id] = pending.split(':')
    const title =
      kind === 'topic'
        ? number(id) + ' · ' + topics[id].title
        : 'Exercise ' + id + ' · ' + labs.find((lab) => lab.id === id).title
    el('resume').textContent =
      (study.status(pending) === 'review' ? 'Review ' : 'Continue ') + title + ' →'
    el('resume').onclick = () => {
      if (kind === 'exercise') return change('practice', '', null, id)
      change('progress')
      lastButton = '[data-num="' + id + '"] .go'
      routeTo(Number(id))
    }
  }
  syncToolbar()
}

el('export-progress').onclick = () => {
  const url = URL.createObjectURL(new Blob([study.backup()], { type: 'application/json' }))
  const download = document.createElement('a')
  download.download = 'learning-progress-' + new Date().toISOString().slice(0, 10) + '.json'
  download.href = url
  download.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
  el('backup-result').textContent = 'Backup prepared. Keep the JSON file to restore your progress.'
}
el('choose-backup').onclick = () => el('import-progress').click()
el('import-progress').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  e.target.value = ''
  try {
    if (file.size > 1024 * 1024) throw new Error('File too large')
    const { updated, skipped } = study.restore(await file.text())
    refresh()
    el('backup-result').textContent =
      `Imported ${updated} changes. Skipped ${skipped} older, unchanged or unavailable items.`
  } catch {
    el('backup-result').textContent =
      'Could not import this file. Choose a valid progress backup under 1 MB.'
  }
}
const normalized = (s) =>
  s
    .toLowerCase()
    .replace(/[-–—/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

el('volume').textContent =
  ids.length +
  ' topics · ' +
  Object.keys(pages).length +
  ' lessons · Choose a route or explore by subject.'
el('routes').innerHTML = routes
  .map(
    (r, i) =>
      '<button data-route="' +
      i +
      '">' +
      escapeText(r.title) +
      '<span class="sequence" aria-hidden="true">' +
      r.ids.map((id) => '<b data-step="' + id + '">' + number(id) + '</b>').join('') +
      '</span></button>',
  )
  .join('')
function showRoutes(expanded) {
  const toggle = el('more-routes')
  toggle.hidden = routes.length <= 3
  toggle.setAttribute('aria-expanded', expanded)
  toggle.textContent = expanded ? 'Show fewer ↑' : 'Show all ' + routes.length + ' ↓'
  for (const button of el('routes').children)
    button.hidden = !expanded && Number(button.dataset.route) >= 3
}
el('more-routes').onclick = () =>
  showRoutes(el('more-routes').getAttribute('aria-expanded') !== 'true')
showRoutes(false)

function showSubjects() {
  const progress = view === 'progress'
  el('subjects').hidden = (!progress && view !== 'topics') || !!selectedRoute
  if (el('subjects').hidden) return
  const choices = [
    {
      key: '',
      label: progress ? 'All items' : 'All topics',
      keys: progress ? trackKeys : topicKeys,
    },
    ...(progress ? [{ key: 'exercises', label: 'Order Lab', keys: exerciseKeys }] : []),
    ...areas.map((a) => ({ ...a, keys: a.ids.map(topicKey) })),
  ]
  const buttons = [],
    options = []
  for (const a of choices) {
    const done = completed(a.keys)
    const count = progress ? done + '/' + a.keys.length : a.keys.length
    const bar = progress ? `<i style="width:${(done / a.keys.length) * 100}%"></i>` : ''
    buttons.push(`<button data-area="${escapeText(a.key)}" aria-pressed="${a.key === subject}">
      ${escapeText(a.label)}<span>${count}</span>${bar}</button>`)
    options.push(`<option value="${escapeText(a.key)}">${escapeText(a.label)} (${count})</option>`)
  }
  const focused = document.activeElement.dataset.area
  el('filters').innerHTML = buttons.join('')
  el('subject').innerHTML = options.join('')
  el('subject').value = subject
  if (focused !== undefined)
    el('filters')
      .querySelector('[data-area="' + focused + '"]')
      ?.focus({ preventScroll: true })
}

function toggleSaved(id) {
  readSaved()
  if (saved.has(id)) saved.delete(id)
  else saved.add(id)
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]))
  } catch {
    ephemeral = true
  }
  updateSave()
  const focused = document.activeElement
  refresh()
  if (focused?.hasAttribute('data-save')) {
    const next = el('results').querySelector('[data-save="' + id + '"]') || el('search')
    next.focus({ preventScroll: true })
  }
  if (ephemeral && active) hint('Saved topics are available only while this page is open.')
}

function topicCard(id) {
  const item = topics[id]
  const label = number(id) + ' · ' + escapeText(item.title)
  const related = labs.filter((lab) => lab.ids.includes(id))
  const practice = related.length
    ? '<button class="link" data-practice="' +
      id +
      '">Order Lab · ' +
      related.map((l) => l.id).join(', ') +
      ' →</button>'
    : ''
  return (
    '<article id="topic-' +
    number(id) +
    '" data-num="' +
    id +
    '"><span class="number">' +
    number(id) +
    '</span><div><h3>' +
    escapeText(item.title) +
    '</h3><p>' +
    escapeText(item.goal) +
    '</p>' +
    practice +
    '</div>' +
    '<div class="actions">' +
    statusPicker(topicKey(id), number(id) + ' · ' + item.title) +
    '<button class="go" aria-label="Read ' +
    label +
    '">Read →</button>' +
    '<button class="mark" data-save="' +
    id +
    '" aria-label="Save ' +
    label +
    '" aria-pressed="' +
    saved.has(id) +
    '" title="Save for later">' +
    bookmark +
    '</button></div></article>'
  )
}

function exerciseCard(lab) {
  const links = lab.ids
    .map(
      (id) =>
        '<button class="related" data-related="' +
        id +
        '" title="' +
        escapeText(topics[id].title) +
        '" aria-label="Read topic ' +
        number(id) +
        ' · ' +
        escapeText(topics[id].title) +
        '">' +
        number(id) +
        '</button>',
    )
    .join('')
  return (
    '<article class="lab"><span class="number">' +
    lab.id +
    '</span><div><h3>' +
    escapeText(lab.title) +
    '</h3><p>' +
    escapeText(lab.goal) +
    '</p><div>Read ' +
    links +
    '</div><button class="link quick-start" aria-haspopup="dialog" data-start="' +
    lab.id +
    '">Quick start</button> <a target="_blank" rel="noopener noreferrer" href="' +
    github(lab.href) +
    '">Exercise ' +
    lab.id +
    ' on GitHub</a></div><div class="actions">' +
    statusPicker(exerciseKey(lab.id), 'exercise ' + lab.id) +
    '</div></article>'
  )
}

function progressEntry(key) {
  const [kind, id] = key.split(':')
  const isTopic = kind === 'topic'
  const name = isTopic ? topics[id].title : labs.find((l) => l.id === id).title
  const label = isTopic ? 'Topic ' + number(id) : 'Exercise ' + id
  const date = study.changedAt(key)
  const tag = isTopic ? `data-num="${id}"` : `data-lab="${id}"`
  return `<article class="entry" ${tag}>
    <div><small>${label}${date ? ' · ' + updatedDate.format(date) : ''}</small>
      <h3><button class="go">${escapeText(name)} →</button></h3>
      <button class="recall-link" data-recall="${key}" aria-label="Recall ${label}">Recall</button></div>
    ${statusPicker(key, label)}
  </article>`
}

function refresh() {
  shelfStale = false
  const focusedKey = document.activeElement.dataset.track
  const nextKey =
    focusedKey &&
    document.activeElement.closest('article')?.nextElementSibling?.querySelector('[data-track]')
      ?.dataset.track
  updateOverview()
  counts.saved = saved.size
  for (const b of el('views').children) {
    b.setAttribute('aria-pressed', b.dataset.view === view)
    b.querySelector('span').textContent = counts[b.dataset.view]
  }
  for (const b of el('routes').children) {
    const route = routes[b.dataset.route]
    const n = completed(route.ids.map(topicKey))
    b.setAttribute('aria-label', `${route.title} · ${n} of ${route.ids.length} done`)
    for (const step of b.querySelectorAll('[data-step]'))
      step.dataset.state = stateOf(step.dataset.step)
    b.setAttribute('aria-pressed', routes[b.dataset.route] === selectedRoute)
  }
  showSubjects()
  const query = normalized(el('search').value)
  const input = query.replace(/^(?:#|path\s+|topic\s+)/, '')
  const match = (id, ...fields) => {
    if (/^\d+$/.test(input)) return Number(id) === Number(input)
    const corpus = normalized(fields.join(' '))
    return input.split(' ').every((term) => corpus.includes(term))
  }
  let total = 0,
    markup = '',
    guide = ''
  function group(label, title, cards) {
    if (!cards.length) return
    total += cards.length
    markup +=
      '<section><div class="eyebrow">' +
      escapeText(label) +
      '</div><h2>' +
      escapeText(title) +
      '</h2>' +
      cards.join('') +
      '</section>'
  }
  function topicGroup(label, title, list) {
    group(
      label,
      title,
      list.filter((id) => match(id, title, topics[id].title, topics[id].goal)).map(topicCard),
    )
  }
  if (view === 'progress') {
    const state = el('progress-filter').value
    const selected = areas.find((a) => a.key === subject)
    const list = []
    if (subject !== 'exercises' && !/^exercise\s+/.test(query)) {
      for (const area of selected ? [selected] : areas) {
        for (const id of area.ids) {
          if (match(id, area.title, topics[id].title, topics[id].goal)) list.push(topicKey(id))
        }
      }
    }
    if (!selected && !/^(?:topic|path)\s+/.test(query)) {
      for (const lab of labs) {
        if (match(lab.id, 'Order Lab exercise ' + lab.id, lab.title, lab.goal))
          list.push(exerciseKey(lab.id))
      }
    }
    for (const status of ['review', 'learning', 'done', 'new']) {
      if (state !== 'all' && status !== state) continue
      const items = list.filter((key) => study.status(key) === status)
      if (status !== 'new') items.sort(newest)
      group('Matching items · ' + items.length, statusLabels[status], items.map(progressEntry))
    }
  } else if (view === 'practice') {
    guide =
      '<p>Open a quick start for an offline prompt, or choose a topic number to read the lesson. Full briefs and starter files open on GitHub.</p>'
    const byTopic = /^(?:topic|path) \d+$/.test(query)
    group(
      'Order Lab',
      'Practice questions',
      labs
        .filter((l) =>
          byTopic
            ? l.ids.includes(Number(input))
            : match(l.id, l.title, l.goal, ...l.ids.map((id) => topics[id].title)),
        )
        .map(exerciseCard),
    )
  } else if (view === 'planned') {
    guide =
      '<p>These outlines describe future lessons. Use Topics for lessons available to read now.</p>'
    for (const plan of plans)
      group(
        'Planned',
        plan.title,
        plan.items
          .filter((x) => match(x.id, plan.title, x.title, x.goal))
          .map(
            (x) =>
              '<article><span class="number">' +
              x.id +
              '</span><div><h3>' +
              escapeText(x.title) +
              '</h3><p>' +
              escapeText(x.goal) +
              '</p></div></article>',
          ),
      )
  } else if (view === 'saved') {
    guide =
      '<p>' +
      (ephemeral
        ? 'Browser storage is unavailable. Bookmarks last until you close or reload the page.'
        : 'Bookmarks stay in this browser when storage is available. Save a topic from the list or inside a lesson.') +
      '</p>'
    topicGroup('Reading list', 'Saved topics', [...saved])
  } else if (selectedRoute) {
    const r = selectedRoute
    const done = completed(r.ids.map(topicKey))
    const next = r.ids.find((id) => stateOf(id) !== 'done') ?? r.ids[0]
    const action =
      done === r.ids.length
        ? 'Revisit '
        : r.ids.some((id) => stateOf(id) !== 'new')
          ? 'Continue at '
          : 'Start at '
    guide =
      '<div class="eyebrow">What to produce · ' +
      done +
      ' of ' +
      r.ids.length +
      ' done</div><p>' +
      escapeText(r.result) +
      '</p><button data-related="' +
      next +
      '">' +
      action +
      number(next) +
      ' →</button><details id="challenge"><summary>Try the follow-up</summary>' +
      '<p>' +
      escapeText(r.change) +
      '</p><p>Say your next sentence aloud before checking.</p>' +
      '<details><summary>Compare a reply</summary><p>' +
      escapeText(r.reply) +
      '</p></details></details>'
    topicGroup('Short route', r.title, r.ids)
  } else {
    areas.forEach((a, i) => {
      if (!subject || a.key === subject)
        topicGroup(
          'Area ' + number(i + 1) + ' · ' + number(a.ids[0]) + '–' + number(a.ids.at(-1)),
          a.title,
          a.ids,
        )
    })
  }
  const keepChallenge =
    selectedRoute && el('challenge')?.open && el('challenge').dataset.route === selectedRoute.title
  const keepReply = keepChallenge && el('challenge').querySelector('details').open
  el('guide').innerHTML = guide
  if (selectedRoute) {
    el('challenge').dataset.route = selectedRoute.title
    el('challenge').open = Boolean(keepChallenge)
    el('challenge').querySelector('details').open = Boolean(keepReply)
  }
  el('results').innerHTML = markup
  if (focusedKey) {
    const rowControl = (key) => el('results').querySelector('[data-track="' + key + '"]')
    const same = rowControl(focusedKey)
    const next = rowControl(nextKey)
    // Keep the learner's place if the edited row moved to another group.
    const box = same?.getBoundingClientRect()
    const moved = !box || box.bottom < 0 || box.top > innerHeight
    const target =
      (moved && next) ||
      same ||
      el('results').querySelector('[data-track]') ||
      el('progress-filter')
    target.focus({ preventScroll: view !== 'progress' })
  }
  el('count').textContent = total + (total === 1 ? ' match' : ' matches')
  el('empty').hidden = total !== 0
  el('empty').textContent =
    view === 'saved' && !saved.size
      ? 'No saved topics yet. Choose Topics and use the bookmark icon.'
      : view === 'progress'
        ? 'No items match these filters. Clear filters to see all topics and exercises.'
        : 'No matches in this view. Reset to browse all available topics.'
}

function change(next, area = '', route = null, query = '') {
  el('progress-filter').value = 'all'
  el('reset').textContent = next === 'progress' ? 'Clear filters' : 'Reset'
  view = next
  subject = area
  selectedRoute = route
  el('search').value = query
  el('search').placeholder =
    view === 'progress'
      ? 'Search topics or exercises'
      : view === 'practice'
        ? 'Search exercises or IDs'
        : view === 'planned'
          ? 'Search future topics'
          : 'Search topics or IDs'
  refresh()
  el('views').scrollIntoView({ block: 'start' })
  if (route) el('guide').querySelector('button').focus({ preventScroll: true })
  else if (query) el('search').focus({ preventScroll: true })
}
el('routes').onclick = (e) => {
  const b = e.target.closest('button')
  if (b) change('topics', '', routes[b.dataset.route])
}
el('views').onclick = (e) => {
  const b = e.target.closest('button')
  if (b) change(b.dataset.view)
}
function chooseSubject(key) {
  if (view !== 'progress') return change(view, key)
  subject = key
  refresh()
  el('views').scrollIntoView({ block: 'start' })
}
el('filters').onclick = (e) => {
  const b = e.target.closest('button')
  if (b) chooseSubject(b.dataset.area)
}
el('subject').onchange = (e) => chooseSubject(e.target.value)
el('search').oninput = refresh
el('reset').onclick = () => {
  change(view === 'progress' ? 'progress' : 'topics')
  el('search').focus()
}
el('collection').onclick = (e) => {
  if (e.target.closest('select')) return
  const cardButton = e.target.closest('[data-recall]')
  if (cardButton) return recall.openCard(cardButton.dataset.recall)
  const start = e.target.closest('[data-start]')
  if (start) return openTasks(labs.filter((lab) => lab.id === start.dataset.start))
  const lab = e.target.closest('[data-lab]')
  if (lab) return change('practice', '', null, lab.dataset.lab)
  const practice = e.target.closest('[data-practice]')
  if (practice) return change('practice', '', null, 'topic ' + number(practice.dataset.practice))
  const save = e.target.closest('[data-save]')
  if (save) return toggleSaved(Number(save.dataset.save))
  const card = e.target.closest('[data-num],[data-related]')
  if (!card || window.getSelection().toString()) return
  lastButton = card.dataset.num
    ? '[data-num="' + card.dataset.num + '"] .go'
    : '[data-related="' + card.dataset.related + '"]'
  routeTo(Number(card.dataset.num || card.dataset.related))
}

// This function runs only in the sandboxed lesson, without access to the parent DOM.
function lessonBridge() {
  const send = (data) => parent.postMessage({ lesson: true, ...data }, '*')
  const jump = (id) => {
    if (!id) {
      window.scrollTo(0, 0)
      return true
    }
    let node = document.getElementById(id)
    if (!node) return false
    for (let ancestor = node.parentElement; ancestor; ancestor = ancestor.parentElement)
      if (ancestor.tagName === 'DETAILS') ancestor.open = true
    if (node.matches('a:empty') && node.nextElementSibling) node = node.nextElementSibling
    for (const menu of document.querySelectorAll('select')) {
      if (Array.from(menu.options).some((option) => option.value === '#' + id))
        menu.value = '#' + id
    }
    node.scrollIntoView({ block: 'start', behavior: 'instant' })
    return true
  }
  document.addEventListener(
    'change',
    (e) => {
      if (!e.target.matches('select') || !e.target.value.startsWith('#')) return
      e.stopPropagation()
      if (e.target.value === '#top') window.scrollTo(0, 0)
      else send({ href: e.target.value })
    },
    true,
  )
  for (const control of document.querySelectorAll('figure[data-diagram] .zoom-toggle')) {
    const image = control.parentElement.querySelector('img')
    control.addEventListener('click', () => {
      const large = image.classList.toggle('zoom')
      control.setAttribute('aria-pressed', large)
      if (!large) image.parentElement.scrollTo(0, 0)
    })
    image.addEventListener('click', () => control.click())
  }
  document.addEventListener(
    'click',
    (e) => {
      const link = e.target.closest('a[href]')
      if (!link || link.hasAttribute('download')) return
      const href = link.getAttribute('href')
      if (link.closest('.order-lab')) {
        e.preventDefault()
        const row = link.closest('.order-lab')
        send({ exercise: href, topic: Number(row.dataset.topic) })
        return
      }
      if (/^(https?:|mailto:)/i.test(href)) {
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        return
      }
      e.preventDefault()
      if (href === '#top' || href === '#') window.scrollTo(0, 0)
      else send({ href })
    },
    true,
  )
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]') && !e.defaultPrevented)
      send({ close: true })
  })
  window.addEventListener('message', (e) => {
    if (e.source === parent && typeof e.data?.go === 'string')
      send({ jumped: e.data.go, ok: jump(e.data.go) })
  })
  window.addEventListener('load', () => send({ ready: true }))
}

function hint(message, file = '') {
  const box = el('msg')
  box.querySelector('span').textContent = message
  box.querySelector('a').hidden = !file
  if (file) box.querySelector('a').href = github(file)
  box.hidden = false
}
el('msg').querySelector('button').onclick = () => {
  el('msg').hidden = true
}
function updateSave() {
  el('save').setAttribute('aria-pressed', saved.has(active))
  el('save').textContent = saved.has(active) ? 'Saved' : 'Save'
}
function routeTo(id, section = '') {
  const tag = id ? urlFor(id, section && encodeURIComponent(section)) : '#topics'
  if (location.hash === tag) fromHash()
  else location.hash = tag
}
function jump() {
  frame.contentWindow.postMessage({ go: anchor }, '*')
}

function fromHash() {
  if (recall.dialog.open) recall.dialog.close()
  if (taskDialog.open) taskDialog.close()
  const hit = location.hash.match(/^#lesson-(\d+)(?:\/(.+))?$/)
  active = hit ? Number(hit[1]) : 0
  const [refHash, refAnchor] = location.hash.split('/')
  reference = references.find((link) => link.hash === refHash)
  if (!reference && !topics[active]) {
    active = 0
    el('shelf').inert = false
    el('reader').hidden = true
    document.body.classList.remove('reading')
    if (shelfStale) refresh()
    if (returnToChallenge && selectedRoute) {
      returnToChallenge = false
      const challenge = el('challenge')
      challenge.open = true
      challenge.querySelector('details').open = false
      challenge.querySelector('summary').focus({ preventScroll: true })
      challenge.scrollIntoView({ block: 'center' })
      return
    }
    if (lastButton) {
      const target = document.querySelector(lastButton) || el('search')
      target.focus({ preventScroll: view !== 'progress' })
    }
    return
  }
  const [file, section] = reference ? [reference.dataset.file, ''] : topics[active].href.split('#')
  const fragment = reference ? refAnchor : hit[2]
  try {
    anchor = fragment ? decodeURIComponent(fragment) : section
  } catch {
    anchor = section
  }
  const inRoute = !reference && selectedRoute?.ids.includes(active)
  steps = inRoute ? selectedRoute.ids : ids
  const step = steps.indexOf(active)
  el('shelf').inert = true
  el('reader').hidden = false
  document.body.classList.add('reading')
  el('msg').hidden = true
  el('position').textContent = inRoute
    ? selectedRoute.title + ' · ' + (step + 1) + ' of ' + steps.length
    : ''
  for (const control of ['lesson-recall', 'topic-progress', 'save', 'prior', 'later'])
    el(control).hidden = !!reference
  if (reference) {
    el('references').open = true
    lastButton = '#references a[href="' + reference.hash + '"]'
  }
  el('trail').textContent = reference ? reference.textContent : number(active) + ' · ' + topics[active].title
  el('trail').title = el('trail').textContent
  const count = labs.filter((lab) => lab.ids.includes(active)).length
  el('lesson-practice').hidden = count === 0
  el('lesson-practice').title = 'Practice topic ' + number(active) + ' · ' + count +
    (count === 1 ? ' exercise' : ' exercises')
  el('library').textContent =
    '← ' +
    {
      topics: 'Topics',
      practice: 'Practice',
      planned: 'Planned',
      saved: 'Saved',
      progress: 'Progress',
    }[view]
  el('prior').disabled = step === 0
  el('later').disabled = step === steps.length - 1
  if (inRoute) el('library').textContent = el('later').disabled ? '← Follow-up' : '← Route'
  updateSave()
  syncToolbar()
  delete frame.dataset.section
  if (currentFile !== file) {
    currentFile = file
    loaded = false
    // A new frame prevents an old page's delayed load from handling the next request.
    const next = frame.cloneNode(false)
    next.srcdoc = pages[file].replace(
      /<\/body>/i,
      () => '<script>(' + lessonBridge.toString() + ')()<\/script></body>',
    )
    frame.replaceWith(next)
    frame = next
  } else if (loaded) jump()
  frame.title = reference ? reference.textContent : topics[active].title
  if (!el('reader').contains(document.activeElement)) el('library').focus({ preventScroll: true })
}
window.addEventListener('message', (e) => {
  if (e.source !== frame.contentWindow || !e.data?.lesson) return
  const data = e.data
  if (data.ready) {
    loaded = true
    if (active || reference) jump()
    return
  }
  if (!active && !reference) return
  if (data.close) return routeTo(0)
  if (data.jumped !== undefined) {
    if (data.jumped !== anchor) return
    frame.dataset.section = data.ok ? anchor : 'missing'
    if (!data.ok) hint('This section could not be found. Open the original lesson.', currentFile)
    return
  }
  // A reader can scroll to a different section without changing the toolbar topic.
  // Accept only known exercises associated with the visible document.
  if (typeof data.exercise === 'string') {
    const id = data.topic
    if (!ids.includes(id) || topics[id].href.split('#')[0] !== currentFile) return
    const choices = labs.filter((lab) => lab.ids.includes(id))
    const selected = choices.find(
      (lab) => github(lab.href) === data.exercise || '../' + lab.href === data.exercise,
    )
    if (selected) openTasks(choices, selected)
    return
  }
  if (typeof data.href !== 'string') return
  let file, section
  try {
    const url = new URL(data.href, 'https://local.invalid/' + currentFile)
    if (url.origin !== 'https://local.invalid') return
    file = decodeURIComponent(url.pathname.slice(1))
    section = decodeURIComponent(url.hash.slice(1))
  } catch {
    return hint('This link is invalid. Open the source lesson.', currentFile)
  }
  const task = labs.find((lab) => lab.href === file)
  if (task) {
    const choices = labs.filter((lab) => lab.ids.includes(active))
    return openTasks(choices.includes(task) ? choices : [task], task)
  }
  if (file === 'learning-path.md' || file === 'README.md') return routeTo(0)
  const guide = references.find((link) => link.dataset.file === file)
  if (guide) {
    const hash = guide.hash + (section ? '/' + encodeURIComponent(section) : '')
    if (location.hash === hash) fromHash()
    else location.hash = hash
    return
  }
  const related = ids.filter((id) => topics[id].href.split('#')[0] === file)
  if (!related.length) return hint('Additional material · ' + file, file)
  const exact = related.find((id) => topics[id].href === file + '#' + section)
  if (exact || !section) return routeTo(exact || related[0])
  const owner = related.find((id) => topics[id].sections?.includes(section))
  routeTo(owner || (file === currentFile ? active : related[0]), section)
})
el('save').onclick = () => toggleSaved(active)
el('library').onclick = () => {
  returnToChallenge = selectedRoute?.ids.at(-1) === active
  routeTo(0)
}
el('prior').onclick = () => routeTo(steps[steps.indexOf(active) - 1])
el('later').onclick = () => routeTo(steps[steps.indexOf(active) + 1])
window.addEventListener('keydown', (e) => {
  if ((active || reference) && !taskDialog.open && !recall.dialog.open && e.key === 'Escape') routeTo(0)
})
window.addEventListener('hashchange', fromHash)
const recall = setupRecall()
refresh()
if (location.hash) fromHash()
