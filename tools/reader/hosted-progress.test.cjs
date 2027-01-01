const vm = require('node:vm')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const reader = __dirname + '/'
const memory = new Map()
let fixture={format:'visual-notes-progress',version:1,entries:[{key:'topic:1',status:'learning',changedAt:100}]}
const status={textContent:''}, button={disabled:false,addEventListener(){}}
const loc={hash:'#lesson-1',origin:'https://derricksaw.github.io',pathname:'/learning/',search:''}
const frameLoc={hash:'#lesson-1',origin:loc.origin}
const frameWindow={location:frameLoc,addEventListener(){}}
const frame={contentWindow:frameWindow,addEventListener(){}}
const localStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}
const context=vm.createContext({window:{localStorage,addEventListener(){}},document:{getElementById:id=>({book:frame,'sync-status':status,sync:button}[id]),addEventListener(){}},location:loc,history:{replaceState(){}},fetch:async()=>({ok:true,text:async()=>JSON.stringify(fixture)}),console,Date,Map,Set,Error,JSON,Number,Object,Array})
vm.runInContext(fs.readFileSync(reader+'progress.js','utf8')+fs.readFileSync(reader+'hosted-progress.js','utf8'),context)
const key='visual-notes.progress.v1.topic:1'
const tick=()=>new Promise(resolve=>setImmediate(resolve))
;(async()=>{
  await tick()
  assert.equal(frame.src,'learning-path.html#lesson-1')
  assert.equal(JSON.parse(memory.get(key)).status,'learning')
  assert.match(status.textContent,/synced/)
  memory.set(key,JSON.stringify({status:'review',changedAt:200}))
  await vm.runInContext('syncProgress()',context)
  assert.equal(JSON.parse(memory.get(key)).status,'review')
  fixture.entries[0]={key:'topic:1',status:'done',changedAt:300}
  await vm.runInContext('syncProgress()',context)
  assert.equal(JSON.parse(memory.get(key)).status,'done')
  fixture.version=2
  fixture.entries[0].changedAt=400
  await vm.runInContext('syncProgress()',context)
  assert.match(status.textContent,/unavailable/)
  assert.equal(JSON.parse(memory.get(key)).changedAt,300)
  console.log('Hosted sync: valid status, local newer wins, remote newer wins, rejects v2 personal backup.')
})().catch(e=>{console.error(e);process.exitCode=1})

