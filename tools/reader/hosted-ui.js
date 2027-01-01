'use strict'

// Hosted presentation only. Keep the offline reader and its actions intact.
const hostedBook = document.getElementById('book')
const icon = (body) => 'url("data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>'
) + '")'

function improveToolbar() {
  let doc
  try { doc = hostedBook.contentDocument } catch { return }
  if (!doc || !doc.getElementById('toolbar') || doc.getElementById('host-toolbar-style')) return

  const buttons = [
    ['library', 'All topics', '<path d="M9 5h11M9 12h11M9 19h11"/><path d="M4 5h.1M4 12h.1M4 19h.1" stroke-width="3"/>'],
    ['save', 'Bookmark this note', '<path d="M6 4h12v16l-6-4-6 4z"/>'],
    ['lesson-practice', 'Practice exercise', '<path d="m9 6-6 6 6 6m6-12 6 6-6 6"/>'],
    ['lesson-recall', 'Recall question', '<path d="M20 11a8 8 0 1 1-2.4-5.7L21 9M21 4v5h-5"/>'],
  ]
  for (const [id, label, path] of buttons) {
    const button = doc.getElementById(id)
    if (!button) continue
    button.setAttribute('aria-label', label)
    button.title = label
    button.style.setProperty('--host-icon', icon(path))
  }
  const progress = doc.getElementById('topic-progress')
  if (progress) progress.title = 'Learning progress: Not started, In progress, Review or Done'
  const style = doc.createElement('style')
  style.id = 'host-toolbar-style'
  style.textContent = `
    #toolbar #library:not([hidden]),#toolbar #save:not([hidden]) {
      font-size:0; min-width:40px; min-height:38px; padding:6px; display:inline-grid; place-items:center
    }
    #toolbar #library::before,#toolbar #save::before {
      content:''; display:block; width:20px; height:20px; background:currentColor;
      mask:var(--host-icon) center / contain no-repeat;
      -webkit-mask:var(--host-icon) center / contain no-repeat
    }
    #toolbar #save[aria-pressed="true"] { background:#e7efda; color:#325621; border-color:#9fb881 }
    #toolbar #save[aria-pressed="true"]::before {
      mask:${icon('<path d="M6 4h12v16l-6-4-6 4z" fill="black"/>')} center / contain no-repeat;
      -webkit-mask:${icon('<path d="M6 4h12v16l-6-4-6 4z" fill="black"/>')} center / contain no-repeat
    }
    #toolbar #topic-progress { max-width:100% }
    #toolbar button:focus-visible,#toolbar select:focus-visible { outline:2px solid #426fa1; outline-offset:2px }
    @media(max-width:730px) {
      /* Scale lesson content only; keep toolbar touch targets unchanged. */
      #reader > iframe { zoom: 0.92; }
      #toolbar:not(:has(#lesson-recall[hidden])) {
        display:grid;grid-template-columns:40px minmax(0,1fr) 12px 40px 40px 40px;gap:5px;
        padding:7px 10px;align-items:center
      }
      #toolbar:not(:has(#lesson-recall[hidden])) #library {grid-row:1;grid-column:1;justify-self:stretch;margin:0}
      #toolbar:not(:has(#lesson-recall[hidden])) #context,
      #toolbar:has(#lesson-practice:not([hidden])):not(:has(#lesson-recall[hidden])) #context {
        grid-row:1;grid-column:2/5;width:auto;min-width:0;max-width:none;margin:0;justify-self:stretch;
        overflow:hidden;text-align:left
      }
      #toolbar:not(:has(#lesson-recall[hidden])) #trail {display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      #toolbar #lesson-practice:not([hidden]), #toolbar #lesson-recall:not([hidden]) {
        font-size:0;min-width:40px;min-height:38px;padding:6px;display:inline-grid;place-items:center
      }
      #toolbar #lesson-practice:not([hidden])::before,#toolbar #lesson-recall:not([hidden])::before {
        content:'';width:20px;height:20px;background:currentColor;mask:var(--host-icon) center / contain no-repeat;
        -webkit-mask:var(--host-icon) center / contain no-repeat
      }
      #toolbar #lesson-practice:not([hidden]) {grid-row:1;grid-column:5;justify-self:stretch}
      #toolbar #lesson-recall:not([hidden]) {grid-row:1;grid-column:6;justify-self:stretch}
      #toolbar:not(:has(#lesson-recall[hidden])) #topic-progress {grid-row:2;grid-column:1/4;width:100%;min-width:0;max-width:none}
      #toolbar:not(:has(#lesson-recall[hidden])) #save {grid-row:2;grid-column:4}
      #toolbar:not(:has(#lesson-recall[hidden])) #prior {grid-row:2;grid-column:5;min-height:38px}
      #toolbar:not(:has(#lesson-recall[hidden])) #later {grid-row:2;grid-column:6;min-height:38px}
    }
  `
  doc.head.append(style)
}
hostedBook.addEventListener('load', improveToolbar)
improveToolbar()
