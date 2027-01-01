'use strict'

// Public OAuth identifier; no secret and no persistent access/refresh tokens.
const DRIVE_CLIENT_ID = '1065145655466-gv15dem1afn06adtndeg8rpldfu5duq1.apps.googleusercontent.com'
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file'
const FIELD_MARK = 'visualNotesProgress'
const MIRROR_MARK = 'visual-notes.drive.active-file'
const PREFIX = 'visual-notes.progress.v1.'
const HEADER = ['Key','Status','ChangedAt','EventId']
const KEY = /^(topic:[1-9]\d*|exercise:(?!000)\d{3}|exercise:[1-9]\d{3,})$/
const STATES = new Set(['new','learning','review','done'])
const bookFrame = document.getElementById('book')
const gate = document.getElementById('drive-gate')
const connectButton = document.getElementById('drive-connect')
const gateStatus = document.getElementById('drive-status')
const notice = document.getElementById('drive-notice')
const message = document.getElementById('drive-message')
const retryButton = document.getElementById('drive-retry')
let token = '', expiresAt = 0, fileId = '', active = false, busy = false, connecting = false
let pending = [], mirrorFile = '', started = false
const readerSession = crypto.randomUUID()

function validEntry(key, status, changedAt) {
  return KEY.test(key) && STATES.has(status) && Number.isSafeInteger(changedAt) &&
    changedAt > 0 && changedAt <= 8640000000000000
}

function parseProgressRows(rows) {
  if (!rows.length || JSON.stringify(rows[0]) !== JSON.stringify(HEADER)) throw Error('Progress sheet headers do not match')
  const entries = new Map(), events = new Map()
  for (const row of rows.slice(1)) {
    if (!row.length || row.every(v => v === '')) continue
    const [key, status, at, eventId] = row
    const changedAt = Number(at)
    if (!validEntry(key, status, changedAt) || typeof eventId !== 'string' || !eventId) throw Error('Invalid progress row')
    const item = {key, status, changedAt, eventId}
    const previous = events.get(eventId)
    if (previous) {
      if (JSON.stringify(previous) !== JSON.stringify(item)) throw Error('Conflicting progress event')
      continue
    }
    events.set(eventId, item)
    entries.set(key, item) // append order, not browser clock, determines last committed change
  }
  return { entries, events }
}

function setNotice(text, reconnect = true) {
  message.textContent = text
  retryButton.hidden = !reconnect
  notice.hidden = false
}
function clearNotice() { notice.hidden = true }
function tokenReady() { return Boolean(token) && Date.now() < expiresAt - 30000 }
async function api(url, options = {}) {
  if (!tokenReady()) throw Error('Reconnect to Google Drive to continue')
  const response = await fetch(url, {...options, headers:{
    Authorization:'Bearer '+token, 'Content-Type':'application/json', ...(options.headers||{})
  }})
  if (response.status === 401) { token = ''; expiresAt = 0; throw Error('Google session expired. Reconnect to continue.') }
  if (!response.ok) throw Error('Google API error '+response.status)
  return response.status === 204 ? {} : await response.json()
}

const driveApi = 'https://www.googleapis.com/drive/v3/files'
const sheetsApi = 'https://sheets.googleapis.com/v4/spreadsheets'
const valueUrl = (id, range) => sheetsApi+'/'+encodeURIComponent(id)+'/values/'+encodeURIComponent(range)

async function findOrCreate() {
  const query = "trashed = false and mimeType = 'application/vnd.google-apps.spreadsheet' and 'me' in owners and appProperties has { key='visualNotesProgress' and value='1' }"
  const found = await api(driveApi+'?'+new URLSearchParams({q:query,fields:'nextPageToken,files(id,name)',pageSize:'100'}))
  const files = found.files || []
  if (found.nextPageToken || files.length > 1) throw Error('More than one progress sheet found. Please resolve duplicate files in Drive.')
  if (files.length) return files[0].id
  const created = await api(driveApi+'?fields=id', {method:'POST',body:JSON.stringify({
    name:'Learning Progress (Visual Notes)',mimeType:'application/vnd.google-apps.spreadsheet',
    appProperties:{[FIELD_MARK]:'1'}
  })})
  if (!created.id) throw Error('Could not create the progress sheet')
  return created.id
}

async function initFile(id) {
  const meta = await api(sheetsApi+'/'+encodeURIComponent(id)+'?fields=sheets(properties(sheetId,title))')
  let progress = meta.sheets.find(s=>s.properties.title==='Progress')
  if (!progress) {
    if (meta.sheets.length!==1) throw Error('Unrecognised progress spreadsheet layout')
    const props = meta.sheets[0].properties
    const initial = await api(valueUrl(id,"'"+props.title.replace(/'/g,"''")+"'!A1:D1"))
    if (initial.values?.length) throw Error('Progress sheet is not empty')
    await api(sheetsApi+'/'+encodeURIComponent(id)+':batchUpdate',{method:'POST',body:JSON.stringify({
      requests:[{updateSheetProperties:{properties:{sheetId:props.sheetId,title:'Progress',gridProperties:{frozenRowCount:1}},fields:'title,gridProperties.frozenRowCount'}}]
    })})
  }
  const top = await api(valueUrl(id,'Progress!A1:D1'))
  if (!top.values?.length) {
    await api(valueUrl(id,'Progress!A1:D1')+'?valueInputOption=RAW',{method:'PUT',body:JSON.stringify({values:[HEADER]})})
  } else if (JSON.stringify(top.values[0])!==JSON.stringify(HEADER)) throw Error('Unexpected progress header')
}
async function readSheet(id) {
  const result = await api(valueUrl(id,'Progress!A1:D')+'?valueRenderOption=UNFORMATTED_VALUE')
  return parseProgressRows(result.values || [])
}
async function appendEvent(id,item) {
  await api(valueUrl(id,'Progress!A:D')+':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS',
    {method:'POST',body:JSON.stringify({values:[[item.key,item.status,item.changedAt,item.eventId]]})})
}

// The legacy reader internally uses its storage adapter. Materialize ONLY the
// authenticated Sheet into that cache before opening it; never read old local
// marks as a source of truth, never fetch the old GitHub progress backup.
// Keep the previous-device legacy marks in a local backup without uploading.
function materialize(records) {
  if (!started) {
    const legacy = {}
    for(let i=0;i<localStorage.length;i++) {
      const key=localStorage.key(i)
      if(key?.startsWith(PREFIX)) legacy[key]=localStorage.getItem(key)
    }
    if(Object.keys(legacy).length && !localStorage.getItem('visual-notes.drive.legacy-backup'))
      localStorage.setItem('visual-notes.drive.legacy-backup',JSON.stringify(legacy))
  }
  const remove=[]
  for(let i=0;i<localStorage.length;i++) {
    const key=localStorage.key(i);if(key?.startsWith(PREFIX)&&!records.has(key.slice(PREFIX.length)))remove.push(key)
  }
  for(const key of remove)localStorage.removeItem(key)
  for(const [key,item] of records)
    localStorage.setItem(PREFIX+key,JSON.stringify({status:item.status,changedAt:item.changedAt}))
}
function trackHash() {
  try {
    const hash=bookFrame.contentWindow.location.hash
    if(location.hash!==hash)history.replaceState(null,'',location.pathname+location.search+hash)
  } catch {}
}
bookFrame.addEventListener('load',()=>{
  try {
    if(bookFrame.contentWindow.location.origin!==location.origin)return
    bookFrame.contentWindow.addEventListener('hashchange',trackHash);trackHash()
  }catch{}
})
window.addEventListener('hashchange',()=>{
  if(!started)return
  try { if(bookFrame.contentWindow.location.hash!==location.hash)bookFrame.contentWindow.location.hash=location.hash }catch{}
})

async function flush() {
  if(busy||!active)return
  if(localStorage.getItem(MIRROR_MARK)!==fileId){active=false;setNotice('Another Google account connected in this browser. Reconnect before continuing.');return}
  busy=true
  try {
    let remote=await readSheet(fileId)
    while(pending.length) {
      const item=pending[0]
      if(!remote.events.has(item.eventId)) {
        await appendEvent(fileId,item)
        remote=await readSheet(fileId)
        if(!remote.events.has(item.eventId))throw Error('Could not verify that progress was saved')
      }
      pending.shift()
    }
    materialize(remote.entries)
    clearNotice()
  } catch(e) {
    setNotice(pending.length ? 'Progress not yet verified. Reconnect to finish saving.' : 'Unable to refresh progress. Reconnect to Google Drive.')
  } finally {busy=false}
}
async function authorized(response) {
  if(response.error||!response.access_token)throw Error(response.error==='access_denied'?'Google Drive authorization was declined.':'Google Drive authorization failed.')
  if(!String(response.scope||'').split(' ').includes(DRIVE_SCOPE))throw Error('The required file permission was not granted.')
  token=response.access_token;expiresAt=Date.now()+Number(response.expires_in||3600)*1000
  const foundId=await findOrCreate()
  if(pending.length && mirrorFile && foundId!==mirrorFile)throw Error('Unsaved changes belong to another Google account. Connect that account first.')
  if(started && mirrorFile && foundId!==mirrorFile)throw Error('Different Google account selected. Reload the page before switching.')
  await initFile(foundId)
  const remote=await readSheet(foundId)
  fileId=mirrorFile=foundId;localStorage.setItem(MIRROR_MARK,foundId);active=true
  if(!pending.length) materialize(remote.entries)
  // Don't show the reader until the authenticated file has been loaded.
  if(!started){started=true;bookFrame.src='learning-path.html?driveSession='+encodeURIComponent(readerSession)+location.hash}
  gate.hidden=true;bookFrame.hidden=false
  await flush()
}
function connect() {
  if(connecting)return
  if(!window.google?.accounts?.oauth2){gateStatus.textContent='Google sign-in is loading. Try again in a moment.';return}
  connecting=true;connectButton.disabled=true;retryButton.disabled=true
  gateStatus.textContent='Connecting to Google Drive…'
  const finish=()=>{connecting=false;connectButton.disabled=false;retryButton.disabled=false}
  try {
    window.google.accounts.oauth2.initTokenClient({
      client_id:DRIVE_CLIENT_ID,scope:DRIVE_SCOPE,include_granted_scopes:false,
      callback:async response=>{
        try{await authorized(response);gateStatus.textContent=''}
        catch(e){token='';expiresAt=0;active=false;if(started)setNotice(e.message);else gateStatus.textContent=e.message}
        finally{finish()}
      },
      error_callback:()=>{gateStatus.textContent='Google sign-in window closed or did not open. Try again.';if(started)setNotice('Reconnect to Google Drive to save progress.');finish()}
    }).requestAccessToken({prompt:''})
  }catch(e){gateStatus.textContent='Could not start Google sign-in. Please try again.';finish()}
}
connectButton.addEventListener('click',connect)
retryButton.addEventListener('click',connect)
window.addEventListener('storage',e=>{
  if(e.key===MIRROR_MARK && started && mirrorFile && e.newValue!==mirrorFile){active=false;token='';expiresAt=0;bookFrame.hidden=true;gate.hidden=false;gateStatus.textContent='Another Google account connected in this browser. Reconnect to your Drive.';return}
  if(!started||!mirrorFile||!e.key?.startsWith(PREFIX)||!e.newValue)return
  if(localStorage.getItem(MIRROR_MARK)!==mirrorFile){active=false;setNotice('Another Google account connected in this browser. Reconnect before continuing.');return}
  // Only a user mark in the reader, not materialization by a host tab.
  try{const url=new URL(e.url);if(url.origin!==location.origin||!url.pathname.endsWith('/learning-path.html')||url.searchParams.get('driveSession')!==readerSession)return}catch{return}
  try {
    const key=e.key.slice(PREFIX.length), {status,changedAt}=JSON.parse(e.newValue)
    if(!validEntry(key,status,changedAt))return
    pending.push({key,status,changedAt,eventId:crypto.randomUUID()})
    if(!active||!tokenReady()){active=false;setNotice('Reconnect to save your new progress.');return}
    setNotice('Saving progress…',false)
    flush()
  } catch {setNotice('Could not prepare progress to save.')}
})
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible'&&active&&tokenReady())flush()
})
window.addEventListener('beforeunload',e=>{if(pending.length){e.preventDefault();e.returnValue=''}})
