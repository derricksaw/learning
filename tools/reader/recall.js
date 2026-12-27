'use strict'

// The card is independent of progress. Reading and revealing never schedule anything.
function setupRecall() {
  const dialog = el('recall')
  const levels = {
    explored: 'Explored · I recognise it',
    understood: 'Understood · I can explain it',
    reconstructed: 'Reconstructed · I can recreate it',
    applied: 'Applied · I can solve a new case',
    defended: 'Defended · I can justify my choice',
  }
  const when = new Intl.DateTimeFormat(undefined, {
    day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
  })
  let key, original, answer
  for (const menu of [el('card-level'), el('edit-level')]) {
    for (const [id, label] of Object.entries(levels)) menu.add(new Option(label, id))
  }

  function item(k) {
    const [kind, id] = k.split(':')
    if (kind === 'topic') {
      const topic = topics[id]
      return { label: 'Topic ' + number(id), title: topic.title, pair: topic.recall }
    }
    const lab = labs.find((entry) => entry.id === id)
    return { label: 'Order Lab ' + id, title: lab.title, pair: [lab.before + ' ' + lab.task, lab.check] }
  }

  const queue = () => trackKeys
    .map((id) => ({ id, card: study.recall(id) }))
    .filter((row) => row.card)
    .sort((a, b) => a.card.dueAt - b.card.dueAt || b.card.lapses - a.card.lapses)
  const isDue = ({ card }) => card.dueAt <= Date.now()
  function summary(card) {
    if (!card) return 'Try it once or save your own question.'
    const stage = levels[card.level].split(' · ')[0]
    const due = card.dueAt <= Date.now() ? 'Due now' : 'Next ' + when.format(card.dueAt)
    return [stage, due, card.lapses ? card.lapses + (card.lapses === 1 ? ' miss' : ' misses') : '']
      .filter(Boolean).join(' · ')
  }

  function updateQueue() {
    const all = queue()
    const due = all.filter(isDue)
    const quick = el('due-now')
    quick.hidden = !due.length
    quick.textContent = 'Recall · ' + due.length + ' due'
    const first = due[0] || all[0]
    el('queue-title').textContent = !first ? 'What can you still do tomorrow?'
      : due.length ? due.length + ' due now' : 'All caught up'
    el('queue-summary').textContent = !first
      ? 'Answer a question from memory. Rate the attempt to schedule another try, or bring a correction from an interview.'
      : all.length + (all.length === 1 ? ' card' : ' cards') + ' scheduled. ' +
        (due.length ? 'Start with ' + item(first.id).title + '.' : 'Next review ' + when.format(first.card.dueAt) + '.')
    const begin = el('start-review')
    begin.hidden = !!first && !due.length
    begin.textContent = first ? 'Review now' : 'Try domain modelling'
    quick.onclick = begin.onclick = () => openCard(first?.id ?? topicKey(4))
    el('card-list').hidden = !all.length
    el('upcoming').innerHTML = all.map(({ id, card }) => {
      const { label, title } = item(id)
      return '<button data-recall="' + id + '"><strong>' + label + ' · ' + escapeText(title) +
        '</strong><span>' + escapeText(summary(card)) + '</span></button>'
    }).join('')
  }

  function show(panel) {
    for (const id of ['card-test', 'card-form', 'card-finish']) el(id).hidden = panel !== id
    el('card-error').hidden = true
    el('card-warning').hidden = !study.memoryOnly
    el('remove-card').hidden = !original || panel !== 'card-form'
    el('remove-card').textContent = 'Remove from schedule'
    dialog.scrollTop = 0
  }

  function openCard(id) {
    key = id
    el('practice-command').open = false
    el('practice-mode').value = 'interview'
    el('practice-mode').querySelector('[value="learn-review"]').disabled = key.startsWith('exercise:')
    command()
    el('card-attempt').value = ''
    el('scratch').open = false
    original = study.recall(id)
    const { label, title, pair } = item(id)
    el('card-label').textContent = label + ' · Recall'
    el('recall-title').textContent = title
    el('card-schedule').textContent = summary(original)
    el('card-question').textContent = original?.cue || pair[0]
    answer = original?.correction || pair[1]
    el('card-answer').textContent = ''
    el('card-level').value = original?.level || 'explored'
    el('card-result').hidden = true
    el('recall-tip').hidden = el('reveal-card').hidden = false
    el('edit-card').textContent = original ? 'Edit card or mastery' : 'Add my own correction'
    show('card-test')
    if (!dialog.open) dialog.showModal()
    el('recall-title').focus({ preventScroll: true })
  }

  function error(message) {
    el('card-error').textContent = message
    el('card-error').hidden = false
    el('card-error').scrollIntoView({ block: 'nearest' })
  }

  // Only public topic or exercise metadata goes into the command.
  function command() {
    const [kind, id] = key.split(':')
    const target = kind === 'topic' ? 'path ' + number(id) : 'Order Lab exercise ' + id + ' · ' + item(key).title
    el('command-text').value = '$' + el('practice-mode').value + ' ' + target
    el('copy-result').textContent = 'Paste this command in Codex with the learning repository open.'
  }
  el('practice-mode').onchange = command
  el('command-text').onclick = (e) => e.target.select()
  el('copy-command').onclick = async () => {
    const input = el('command-text')
    try {
      await navigator.clipboard.writeText(input.value)
      el('copy-result').textContent = 'Copied. Paste in Codex with the learning repository open.'
    } catch {
      input.focus()
      input.select()
      el('copy-result').textContent = 'Copy the selected command and paste it in Codex.'
    }
  }

  function unchanged() {
    if (study.recall(key, true)?.changedAt === original?.changedAt) return true
    error('This card changed in another tab. Reopen it to see the latest version.')
    return false
  }

  el('reveal-card').onclick = () => {
    el('card-answer').textContent = answer
    el('card-result').hidden = false
    el('recall-tip').hidden = el('reveal-card').hidden = true
    el('card-answer').focus()
  }
  el('edit-card').onclick = () => {
    show('card-form')
    el('card-cue').value = original?.cue || ''
    el('card-correction').value = original?.correction || ''
    el('edit-level').value = el('card-level').value
    el('card-cue').focus()
  }
  el('cancel-card').onclick = () => openCard(key)
  el('card-form').onsubmit = (event) => {
    event.preventDefault()
    if (!unchanged()) return
    const cue = el('card-cue').value.trim()
    const correction = el('card-correction').value.trim()
    if (!!cue !== !!correction) return error('Enter both your question and its answer, or clear both for the built-in pair.')
    try {
      study.saveRecall(key, { cue, correction, level: el('edit-level').value })
    } catch {
      return error('Use plain text up to 240 characters for the question and 500 for the answer.')
    }
    progressChanged()
    openCard(key)
  }
  el('remove-card').onclick = (event) => {
    if (!unchanged()) return
    if (event.target.textContent === 'Remove from schedule') {
      event.target.textContent = 'Confirm removal of card and review history'
      return
    }
    study.clearRecall(key)
    dialog.close()
    progressChanged()
  }

  function rate(rating) {
    if (!unchanged()) return
    const early = rating === 'good' && original?.dueAt > Date.now()
    const level = el('card-level').value
    if (!original || original.level !== level) study.saveRecall(key, { ...original, level })
    study.rateRecall(key, rating)
    progressChanged()
    const current = study.recall(key)
    el('card-schedule').textContent = summary(current)
    show('card-finish')
    el('card-feedback').textContent = rating === 'again'
      ? 'Hide the answer and repeat the missing step once. Try it again tomorrow.'
      : early ? 'You practised early. The next review date stays the same.'
      : 'Next time, change one assumption and check whether your answer still holds.'
    el('card-feedback').focus()
    const next = queue().find(isDue)
    el('card-next').textContent = next ? 'Next due card' : 'Finish review'
    el('card-next').onclick = () => next ? openCard(next.id) : dialog.close()
  }
  el('card-again').onclick = () => rate('again')
  el('card-good').onclick = () => rate('good')
  el('close-card').onclick = () => dialog.close()
  dialog.onclose = () => {
    el('card-attempt').value = ''
    el('card-form').reset()
  }
  el('lesson-recall').onclick = () => openCard(topicKey(active))
  el('task-recall').onclick = () => openCard(exerciseKey(taskDialog.dataset.id))

  // A tab can stay open overnight. Refresh dates without replacing focused controls.
  const refreshDates = () => {
    if (!active && !document.hidden && !dialog.open && !el('upcoming').contains(document.activeElement))
      updateQueue()
  }
  window.addEventListener('focus', refreshDates)
  setInterval(refreshDates, 60000)
  return { openCard, updateQueue, dialog }
}
