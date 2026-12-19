// Offline logic tests without a browser; run: node test-delete-all.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
class E{constructor(){this.value='';this.textContent='';this.hidden=false;this.style={};this.dataset={};this.classList={toggle(){},add(){},remove(){}};this.handlers={};this.children=[];}addEventListener(n,f){(this.handlers[n]??=[]).push(f)}fire(n,e={}){for(const f of this.handlers[n]??[])f({preventDefault(){},target:this,...e})}append(...v){this.children.push(...v)}replaceChildren(){this.children=[]}setAttribute(){} showModal(){this.open=true}close(){this.open=false}focus(){} }
const els=new Map(),get=id=>{if(!els.has(id))els.set(id,new E());return els.get(id)},store=new Map(),presets=[100,200,300,500].map(n=>Object.assign(new E(),{dataset:{set:String(n)}})),deltas=[-100,100,-10,10,-1,1].map(n=>Object.assign(new E(),{dataset:{delta:String(n)}}));
const document={getElementById:get,createElement:()=>new E(),querySelectorAll:s=>s==='[data-set]'?presets:deltas,addEventListener(){}};
const context=vm.createContext({document,window:{addEventListener(){},scrollTo(){}},navigator:{},location:{protocol:'file:'},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},crypto:crypto.webcrypto,confirm:()=>true,setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},console});
const script=fs.readFileSync(__dirname+'/index.html','utf8').split('<script>')[1].split('</script>')[0];vm.runInContext(script,context);
const run=s=>vm.runInContext(s,context),click=e=>e.fire('click',{detail:1});

const key='cash-expense-memo-v1';
const fixture={id:'cash-11111111-1111-4111-8111-111111111111',date:'2026-12-18',category:'駐車場',amount:530,memo:'架空のテスト',revision:2,createdAt:'2026-12-18T00:00:00Z'};
context.fixtures=[fixture,{...fixture,id:'cash-22222222-2222-4222-8222-222222222222',date:'2026-11-17',amount:200}];
const html=fs.readFileSync(__dirname+'/index.html','utf8');
assert(!html.includes('id="copyRequest"'));assert(!script.includes("$('copyRequest')"));assert(html.includes('id="prepareUpload"'));
const start=()=>click(get('deleteAll')),next=()=>click(get('deleteAllContinue')),cancel=()=>click(get('deleteAllCancel'));
assert(get('deleteAll').disabled);start();assert(!get('deleteAllDialog').open);
assert(run('persist(fixtures)'));assert(!get('deleteAll').disabled);
store.set('unrelated-key','keep');const before=store.get(key);
get('from').value='2026-12-18';get('to').value='2026-12-18';run('renderExport()');
start();assert(get('deleteAllDialog').open);assert(get('deleteAllMessage').textContent.includes('2件'));assert(get('deleteAllMessage').textContent.includes('730円'));cancel();assert.equal(store.get(key),before);
start();next();assert.equal(get('deleteAllTitle').textContent,'最終確認（2/2）');assert.equal(store.get(key),before);cancel();assert.equal(store.get(key),before);
start();next();get('deleteAllDialog').fire('cancel');assert.equal(store.get(key),before);assert(!get('deleteAllDialog').open);
start();next();const changed=JSON.stringify({schema:1,records:[{...fixture,amount:900}]});store.set(key,changed);next();assert.equal(store.get(key),changed);assert(get('toast').textContent.includes('別の画面'));
assert(run('persist(fixtures)'));run('startEdit(records[0])');start();next();next();
assert.deepEqual(JSON.parse(store.get(key)),{schema:1,records:[]});assert.equal(store.get('unrelated-key'),'keep');assert.equal(run('read().length'),0);
assert.equal(get('todayTotal').textContent,'0円');assert.equal(get('todayCount').textContent,'0件');assert.equal(get('amountText').textContent,'0');assert(get('editing').hidden);assert.equal(get('memo').value,'');
assert(get('deleteAll').disabled);assert(get('prepareUpload').disabled);assert(get('exportCsv').disabled);assert(get('toast').textContent.includes('全削除しました'));next();assert.equal(run('read().length'),0);
assert(run('persist(fixtures)'));const saved=store.get(key);start();next();context.localStorage.setItem=()=>{throw Error('write failure')};next();assert.equal(store.get(key),saved);assert(get('toast').textContent.includes('保存できませんでした'));
console.log('PASS: copy button removed, all dates counted, cancellation at either stage and Escape, stale snapshot rejected, successful deletion and reset, other storage preserved, empty range buttons, failed write protected');
