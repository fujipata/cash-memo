// Offline logic tests without a browser; run: node test-logic.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
class E{constructor(){this.value='';this.textContent='';this.hidden=false;this.style={};this.dataset={};this.classList={toggle(){},add(){},remove(){}};this.handlers={};this.children=[];}addEventListener(n,f){(this.handlers[n]??=[]).push(f)}fire(n,e={}){for(const f of this.handlers[n]??[])f({preventDefault(){},target:this,...e})}append(...v){this.children.push(...v)}replaceChildren(){this.children=[]}setAttribute(n,v){(this.attrs??={})[n]=v}getAttribute(n){return this.attrs?.[n]??null} }
const els=new Map(),get=id=>{if(!els.has(id))els.set(id,new E());return els.get(id)},store=new Map(),presets=[100,200,300,500].map(n=>Object.assign(new E(),{dataset:{set:String(n)}})),deltas=[-100,100,-10,10,-1,1].map(n=>Object.assign(new E(),{dataset:{delta:String(n)}}));
const document={getElementById:get,createElement:()=>new E(),querySelectorAll:s=>s==='[data-set]'?presets:deltas,addEventListener(){}};
const context=vm.createContext({document,window:{addEventListener(){},scrollTo(){}},navigator:{},location:{protocol:'file:'},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},crypto:crypto.webcrypto,confirm:()=>true,setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},console});
const script=fs.readFileSync(__dirname+'/index.html','utf8').split('<script>')[1].split('</script>')[0];vm.runInContext(script,context);
const run=s=>vm.runInContext(s,context),click=e=>e.fire('click',{detail:1});

(async()=>{
  const a={id:'cash-11111111-1111-4111-8111-111111111111',date:'2026-12-18',category:'駐車場',amount:530,memo:'架空, "試験"',revision:2,createdAt:'2026-12-18T00:00:00Z'};
  const b={...a,id:'cash-22222222-2222-4222-8222-222222222222',date:'2026-12-17',amount:200,revision:1};
  assert(get('prepareUpload').disabled);
  context.fixtures=[a,b];assert(run('persist(fixtures)'));
  get('from').value='2026-12-18';get('to').value='2026-12-18';run('renderExport()');assert(!get('prepareUpload').disabled);
  const before=store.get('cash-expense-memo-v1');
  let clipboard='',opened=[],navigation=[];
  context.navigator.clipboard={writeText:async t=>{clipboard=t}};
  const newTab={opener:{},location:{replace:u=>opened.push(u)}};
  context.window.open=(u,target)=>{assert.equal(u,'about:blank');assert.equal(target,'_blank');assert(clipboard);return newTab};
  context.location.assign=u=>navigation.push(u);
  const prepare=()=>get('prepareUpload').handlers.click[0]();
  await prepare();
  assert(clipboard.startsWith('暮らしの台帳にアップロードして。'));
  assert(clipboard.includes('対象：1件・合計 530円'));
  assert(clipboard.includes('"現金","'+a.id+'"'));
  assert(clipboard.includes('"2","現金支出メモ'));
  assert(clipboard.includes('駐車場：架空, ""試験""'));
  assert(!clipboard.includes(b.id));assert(!clipboard.includes('\uFEFF'));
  assert.deepEqual(opened,['https://chatgpt.com/']);assert.equal(newTab.opener,null);
  assert(get('toast').textContent.includes('コピーしました'));
  assert.equal(store.get('cash-expense-memo-v1'),before);
  context.window.open=()=>null;await prepare();assert.deepEqual(navigation,['https://chatgpt.com/']);
  context.navigator.clipboard.writeText=async()=>{throw Error('denied')};
  document.activeElement=null;document.body={append(){}};document.createElement=()=>({style:{},focus(){},select(){},setSelectionRange(){},remove(){}});
  document.execCommand=cmd=>{assert.equal(cmd,'copy');return true};
  await prepare();assert.equal(navigation.length,2);
  document.execCommand=()=>false;await prepare();assert.equal(navigation.length,2);assert(get('toast').textContent.includes('コピーできませんでした'));
  get('from').value='2026-12-19';get('to').value='2026-12-18';run('renderExport()');assert(get('prepareUpload').disabled);await prepare();assert.equal(navigation.length,2);
  get('from').value='2026-12-19';get('to').value='2026-12-19';run('renderExport()');assert(get('prepareUpload').disabled);await prepare();assert.equal(navigation.length,2);
  assert.equal(store.get('cash-expense-memo-v1'),before);
  console.log('PASS: upload copy content, selected period, stable IDs/revision, launch, popup fallback, copy fallback/error, invalid/empty range and unchanged records');
})().catch(e=>{console.error(e);process.exitCode=1});
