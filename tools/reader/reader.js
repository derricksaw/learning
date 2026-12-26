'use strict'
const el = (id) => document.getElementById(id)
const { topics, areas, routes, labs, plans } = JSON.parse(el('catalog').textContent)
const pages = JSON.parse(el('pages').textContent)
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
  ' lessons · Choose a short route or explore by subject.'
el('routes').innerHTML = routes
  .map(
    (r, i) =>
      '<button data-route="' +
      i +
      '">' +
      escapeText(r.title) +
      '<span class="sequence" aria-hidden="true">' +
      r.ids.map((id) => '<b>' + number(id) + '</b>').join('') +
      '</span></button>',
  )
  .join('')
const choices = [{ key: '', label: 'All topics', ids }, ...areas]
el('filters').innerHTML = choices
  .map(
    (a) =>
      '<button data-area="' +
      escapeText(a.key) +
      '">' +
      escapeText(a.label) +
      '<span>' +
      a.ids.length +
      '</span></button>',
  )
  .join('')
for (const a of choices) el('subject').add(new Option(a.label + ' (' + a.ids.length + ')', a.key))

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
    '<div class="actions"><button class="go" aria-label="Read ' +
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
    '</div><a target="_blank" rel="noopener noreferrer" href="' +
    github(lab.href) +
    '">Exercise ' +
    lab.id +
    ' on GitHub ↗</a></div></article>'
  )
}

function refresh() {
  counts.saved = saved.size
  for (const b of el('views').children) {
    b.setAttribute('aria-pressed', b.dataset.view === view)
    b.querySelector('span').textContent = counts[b.dataset.view]
  }
  for (const b of el('routes').children)
    b.setAttribute('aria-pressed', routes[b.dataset.route] === selectedRoute)
  for (const b of el('filters').children)
    b.setAttribute('aria-pressed', b.dataset.area === subject && !selectedRoute)
  el('subject').value = subject
  el('subjects').hidden = view !== 'topics' || !!selectedRoute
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
  if (view === 'practice') {
    guide =
      '<p>Predict the outcome first. The numbered buttons open related lessons offline. The full tasks and starter code live in Order Lab.</p>'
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
    guide =
      '<div class="eyebrow">What to produce</div><p>' +
      escapeText(r.result) +
      '</p><p><b>Then change the case.</b> ' +
      escapeText(r.change) +
      '</p><button data-related="' +
      r.ids[0] +
      '">Start at ' +
      number(r.ids[0]) +
      ' →</button>'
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
  el('guide').innerHTML = guide
  el('results').innerHTML = markup
  el('count').textContent = total + (total === 1 ? ' match' : ' matches')
  el('empty').hidden = total !== 0
  el('empty').textContent =
    view === 'saved' && !saved.size
      ? 'No saved topics yet. Choose Topics and use the bookmark icon.'
      : 'No matches in this view. Reset to browse all available topics.'
}

function change(next, area = '', route = null, query = '') {
  view = next
  subject = area
  selectedRoute = route
  el('search').value = query
  el('search').placeholder =
    view === 'practice'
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
el('filters').onclick = (e) => {
  const b = e.target.closest('button')
  if (b) change('topics', b.dataset.area)
}
el('subject').onchange = (e) => change('topics', e.target.value)
el('search').oninput = refresh
el('reset').onclick = () => {
  change('topics')
  el('search').focus()
}
el('collection').onclick = (e) => {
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
  const hit = location.hash.match(/^#lesson-(\d+)(?:\/(.+))?$/)
  active = hit ? Number(hit[1]) : 0
  if (!topics[active]) {
    active = 0
    el('shelf').inert = false
    el('reader').hidden = true
    document.body.classList.remove('reading')
    if (lastButton)
      (document.querySelector(lastButton) || el('search')).focus({ preventScroll: true })
    return
  }
  const [file, section] = topics[active].href.split('#')
  try {
    anchor = hit[2] ? decodeURIComponent(hit[2]) : section
  } catch {
    anchor = section
  }
  const inRoute = selectedRoute?.ids.includes(active)
  steps = inRoute ? selectedRoute.ids : ids
  const step = steps.indexOf(active)
  el('shelf').inert = true
  el('reader').hidden = false
  document.body.classList.add('reading')
  el('msg').hidden = true
  el('position').textContent = inRoute
    ? selectedRoute.title + ' · ' + (step + 1) + ' of ' + steps.length
    : ''
  el('trail').textContent = number(active) + ' · ' + topics[active].title
  el('trail').title = el('trail').textContent
  el('library').textContent =
    '← ' + { topics: 'Topics', practice: 'Practice', planned: 'Planned', saved: 'Saved' }[view]
  el('prior').disabled = step === 0
  el('later').disabled = step === steps.length - 1
  updateSave()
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
  frame.title = topics[active].title
  if (!el('reader').contains(document.activeElement)) el('library').focus({ preventScroll: true })
}
window.addEventListener('message', (e) => {
  if (e.source !== frame.contentWindow || !e.data?.lesson) return
  const data = e.data
  if (data.ready) {
    loaded = true
    if (active) jump()
    return
  }
  if (!active) return
  if (data.close) return routeTo(0)
  if (data.jumped !== undefined) {
    if (data.jumped !== anchor) return
    frame.dataset.section = data.ok ? anchor : 'missing'
    if (!data.ok) hint('This section could not be found. Open the original lesson.', currentFile)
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
  if (file === 'learning-path.md' || file === 'README.md') return routeTo(0)
  const related = ids.filter((id) => topics[id].href.split('#')[0] === file)
  if (!related.length) return hint('Additional material · ' + file, file)
  const exact = related.find((id) => topics[id].href === file + '#' + section)
  if (exact || !section) return routeTo(exact || related[0])
  routeTo(file === currentFile ? active : related[0], section)
})
el('save').onclick = () => toggleSaved(active)
el('library').onclick = () => routeTo(0)
el('prior').onclick = () => routeTo(steps[steps.indexOf(active) - 1])
el('later').onclick = () => routeTo(steps[steps.indexOf(active) + 1])
window.addEventListener('keydown', (e) => {
  if (active && e.key === 'Escape') routeTo(0)
})
window.addEventListener('hashchange', fromHash)
refresh()
if (location.hash) fromHash()
