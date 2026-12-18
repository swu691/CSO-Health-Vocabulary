const $ = s => document.querySelector(s);
const key = 'cso-health-vocab-v1';
let states = {};
try { states = JSON.parse(localStorage.getItem(key)||'{}') || {}; } catch {}
let mode='browse', index=0, revealed=false;
const content=$('#content'),search=$('#search'),category=$('#category');
const categories=[...new Set(WORDS.map(w=>w.cat))];
categories.forEach(c=>{const o=document.createElement('option');o.value=c;o.textContent=c+' ('+WORDS.filter(w=>w.cat===c).length+')';category.append(o);});
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function updateStats(){const known=WORDS.filter(w=>states[w.id]==='known').length, review=WORDS.filter(w=>states[w.id]==='review').length;$('#total').textContent=WORDS.length;$('#knownCount').textContent=known;$('#reviewCount').textContent=review;$('#newCount').textContent=WORDS.length-known-review;}
function words(){const q=search.value.trim().toLowerCase();return WORDS.filter(w=>(!category.value||category.value===w.cat)&&(!q||[w.term,w.zh,w.definition,w.example].some(s=>s.toLowerCase().includes(q)))&&(mode!=='review'||states[w.id]==='review'));}
function changeMode(m){mode=m;index=0;revealed=false;document.querySelectorAll('.tab').forEach(t=>{t.classList.toggle('active',t.dataset.mode===m);t.setAttribute('aria-selected',String(t.dataset.mode===m));});render();}
function status(w){const s=states[w.id];return '<span class="status '+(s||'')+'">'+(s==='known'?'Mastered':s==='review'?'Review':'New')+'</span>';}
function detail(w){return '<span class="label">Meaning</span><p>'+safe(w.definition)+'</p><span class="label">CSO example</span><p class="example">'+safe(w.example)+'</p>';}
function buttons(w){return '<div class="actions"><button class="review-btn" data-rate="review" data-id="'+w.id+'">Need review</button><button class="primary" data-rate="known" data-id="'+w.id+'">Mastered</button></div>';}
function render(){
 updateStats();const list=words(); index=Math.max(0,Math.min(index,list.length-1));
 if(!list.length){content.innerHTML='<div class="empty"><h2>'+(mode==='review'&&!search.value&&!category.value?'No words to review yet':'No matching terms')+'</h2><p>'+(mode==='review'?'Mark difficult words “Need review” to build your review deck.':'Try a different search or category.')+'</p><button class="secondary" data-clear="1">Show all words</button></div>';return;}
 if(mode==='browse'){
 content.innerHTML='<div class="results"><span>'+list.length+' terms · tap a word to expand</span></div>'+list.map(w=>'<details class="entry" data-word="'+w.id+'"><summary><div><div class="term">'+safe(w.term)+'</div><div class="zh">'+safe(w.zh)+'</div></div>'+status(w)+'</summary><div class="entry-body"><span class="label">'+safe(w.cat)+'</span>'+detail(w)+buttons(w)+'</div></details>').join('');return;
 }
 const w=list[index];content.innerHTML='<div class="results"><span>'+list.length+' '+(mode==='review'?'review':'matching')+' terms</span><button class="secondary" data-shuffle="1">Random</button></div><div class="flashcard"><div class="position"><span>'+safe(w.cat)+'</span><span>'+ (index+1)+' / '+list.length+'</span></div><div class="meter" aria-hidden="true"><div style="width:'+((index+1)/list.length*100)+'%"></div></div><div class="front"><h2>'+safe(w.term)+'</h2>'+ (revealed?'<div class="zh">'+safe(w.zh)+'</div>'+detail(w):'<p class="muted">Recall the meaning and how you would use it.</p>')+'</div>'+ (revealed?buttons(w):'<button class="primary full" data-reveal="1">Reveal meaning & example</button>')+'</div><div class="flash-nav"><button class="secondary" data-step="-1" '+(index===0?'disabled':'')+'>Previous</button><button class="secondary" data-step="1" '+(index===list.length-1?'disabled':'')+'>Next</button></div>';
}
function save(){try{localStorage.setItem(key,JSON.stringify(states));}catch{alert('Progress could not be saved on this browser.');}}
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>changeMode(t.dataset.mode)));
[search,category].forEach(e=>e.addEventListener(e===search?'input':'change',()=>{index=0;revealed=false;render()}));
content.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.rate){const id=Number(b.dataset.id);states[id]=b.dataset.rate;save();if(mode==='browse'){updateStats();const d=b.closest('details');d.querySelector('summary .status').outerHTML=status(WORDS.find(w=>w.id===id));return;}if(mode==='study'||b.dataset.rate==='review')index=(index+1)%Math.max(1,words().length);revealed=false;render();}else if(b.dataset.reveal){revealed=true;render();}else if(b.dataset.step){index+=Number(b.dataset.step);revealed=false;render();}else if(b.dataset.shuffle){const len=words().length;index=len>1?(index+1+Math.floor(Math.random()*(len-1)))%len:0;revealed=false;render();}else if(b.dataset.clear){search.value='';category.value='';changeMode('browse');}});
$('#sourcesBtn').onclick=()=>$('#sources').showModal();$('#closeSources').onclick=()=>$('#sources').close();
$('#reset').onclick=()=>{if(confirm('Reset all mastered and review marks on this device?')){states={};save();$('#sources').close();index=0;revealed=false;render();}};
render();
if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
