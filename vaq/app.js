"use strict";
const $ = id => document.getElementById(id);
const icons = {
  home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
  book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  case:'M3 7h18v13H3z M8 7V4h8v3 M3 12q9 4 18 0 M12 13v3',
  pen:'M4 16 16 4l4 4L8 20l-5 1z M13 7l4 4M12 21h9',
  review:'M4 5v6h6 M4 11a8 8 0 1 1 2 7 M12 8v5l3 2',
  card:'M5 6h16v14H5z M2 16V3h15 M9 11h8 M9 15h5',
  star:'m12 3 2.8 5.9 6.5.9-4.7 4.5 1.1 6.5-5.7-3-5.7 3 1.1-6.5-4.7-4.5 6.5-.9z',
  info:'M12 3a9 9 0 1 0 .01 0M12 11v5M12 8v.15',
  right:'m9 6 6 6-6 6', back:'m15 6-6 6 6 6',arrow:'M4 12h16m-6-6 6 6-6 6',
  exam:'M5 4h14v17H5zM9 4V2h6v2M8 10h8M8 14h5',
  check:'m5 12 4 4 10-10'
};
const ico=(k,size=21)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const art=`<svg class="art" viewBox="0 0 310 208" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
<circle cx="256" cy="74" r="35" fill="#ffb47b"/><path d="M88 164Q144 83 232 114T335 86V211H88" fill="#24665a"/>
<path d="M174 149V99h15v-9h7v59h6V80h8v-8h8v77h8v-38h11v38h11v-23h28v23h5V93h14v56h15v60H151z" fill="#164f49"/>
<path d="M96 161Q226 139 313 148v62H92" fill="#347b6b"/><path d="M122 184q98-16 155-13t37 3v40H104" fill="#226056"/>
<g stroke="#99ccaf" fill="none" stroke-linejoin="round"><path stroke-width="3" d="M126 153 310 124M174 145v19m14-21v18m83-31v26m11-29v24"/><path stroke-width="2" d="m129 151 49-32 17 13 65-10 18-20 37 20M178 119l10 24 7-11 8 8 9-11 10 8 10-11 9 8 9-10 10 7 18-29 3 26m-107 15 4-24m90 12 10-29"/><path d="m230 159 18-1m-7 7 33-1m-67 24 56-5m9 6 34-3"/></g>
<path d="M177 53q6-3 11 2 2-7 8-7m-35 19q5-2 8 1 2-5 8-5" stroke="#f6edcf" fill="none" stroke-width="1.6"/>
</svg>`;
const key='vaq-prep-v1', core=questions.filter(q=>!q.sample), cases=questions.filter(q=>q.sample);
const labels={single:'单选',multi:'多选',math:'金额计算',tf:'判断'};
const allIds=core.map(q=>q.id);
const day=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000);
let state={log:{},saved:[],sessions:{},daily:null}, persistent=true;
try{const data=JSON.parse(localStorage.getItem(key)); if(data) state=data;}catch{persistent=false}
function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}catch{persistent=false}
}
function shuffle(arr){
  const a=arr.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
const missed=()=>questions.filter(q=>state.log[q.id]?.wrong).map(q=>q.id);
const due=()=>questions.filter(q=>state.log[q.id]?.due<=day()).map(q=>q.id);
function daily(){
  if(state.daily?.day===day())return state.daily;
  const priority=i=>{const v=state.log[i];return !v?1:v.due<=day()?v.wrong?0:2:3};
  const ordered=ids=>shuffle(ids).sort((a,b)=>priority(a)-priority(b));
  const ids=[];
  for(const [kind,count] of Object.entries({single:9,multi:3,tf:2,math:2})){
    ids.push(...ordered(core.filter(q=>q.type===kind).map(q=>q.id)).slice(0,count));
  }
  const groups=shuffle([...new Set(cases.map(q=>q.t))]);
  const seen=t=>cases.filter(q=>q.t===t).reduce((n,q)=>n+(state.log[q.id]?.tries||0),0);
  const next=groups.sort((a,b)=>seen(a)-seen(b))[0];
  state.daily={day:day(),ids:shuffle(ids).concat(cases.filter(q=>q.t===next).map(q=>q.id)),done:0,score:0};
  delete state.sessions.daily;save();return state.daily;
}
let page='home',session,active,from='home',filter='all',query='';
const tabs=[['home','今日'],['book','题库'],['case','疑难案例'],['pen','文书'],['review','复习']];
const button=(act,body,cls='btn')=>`<button class="${cls}" data-go="${act}">${body}</button>`;
const iconBtn=(act,k,label,cls='')=>`<button class="icon ${cls}" aria-label="${label}" title="${label}" data-go="${act}">${ico(k)}</button>`;
const track=(a,b)=>`<div class="track"><i style="width:${100*a/b}%"></i></div>`;
const stat=(n,l)=>`<div><strong>${n}</strong><small>${l}</small></div>`;
const section=(title,more='')=>`<div class="row section"><h2>${title}</h2>${more}</div>`;
const heading=(tag,title,desc='')=>`<div class="cap">${tag}</div><h1>${title}</h1><p class="small">${desc}</p>`;
const line=(act,k,title,desc)=>button(act,`<span class="sym">${icons[k]?ico(k):k}</span><span class="grow"><b>${title}</b><small>${desc}</small></span>${ico('right',18)}`,'line');
const tile=(act,k,l,d)=>button(act,`<span class="row full"><span class="sym">${ico(k)}</span>${ico('right',17)}</span><strong>${l}</strong><small>${d}</small>`,'tile');
function source(code){
  const k=code.startsWith('HRA')?'HRA':sources[code]?code:'Act';
  const [name,url]=sources[k];
  const label=k==='Act'&&code!=='Act'?'VOCAA · '+code:k==='HRA'?code:name;
  return `<a class="ref" href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
}
const refs=q=>`<div class="tags">${q.r.split(';').map(source).join('')}</div>`;
const disclaimer='个人备考练习 · 虚构案例 · 请勿输入真实个案资料';
function home(){
  const d=daily(),done=d.done===20,seen=Object.keys(state.log).length;
  return `<div class="hero">${art}<div class="cap">Daily practice · Queensland</div>
  <h1>${done?'今日已完成':'今日 20 题'}</h1><small>${done?'答对 '+d.score+' 题 · 20 题已完成':d.done?'已完成 '+d.done+' / 20 · 答对 '+d.score+' 题':'16 道专项题 ＋ 1 个四步案例'}</small>
  ${button(done?'review':'start:daily',(done?'查看复习':d.done?'继续练习':'开始练习')+ico('arrow',19))}</div>
  <div class="card stats">${stat(seen+' / 224','已练题目')}${stat(missed().length,'待纠错')}${stat(due().length,'到期复习')}</div>
  ${section('专项训练',button('info','依据与使用说明 '+ico('right',15),'link'))}
  <div class="grid">${tile('book','book','分章刷题','20 章 · 200 题')}${tile('case','case','疑难案例','6 份档案 · 24 步')}${tile('pen','pen','英文文书','邮件、记录和简报')}${tile('start:exam','exam','模拟测验','30 题 · 逐题解析')}</div>
  ${section('快速练习')}<div class="card" style="padding:0 15px">${line('start:math','card','金额与抵扣','分项限额、重复赔付与自付额')}${line('start:talk','pen','Stakeholder engagement','申请人、警方、NGO、诊所与内部协作')}${line('bank','book','双语速查','按词汇、案情或法条找题')}</div>
  <p class="small center">${disclaimer}</p>`;
}
function modules(){
  const asCase=page==='case';
  return heading(asCase?'Case files':'Question bank',asCase?'疑难案例':'分章刷题',asCase?'每案四步。先判断下一步，再对照英文范文。':'按工作流程学习，或直接搜索中英文关键词。')+
    (asCase?'':button('bank','搜索法条、题目和双语词汇  '+ico('arrow'),'btn ghost full')+`<div class="tags">${Object.entries(labels).map(([k,v])=>button('start:'+k,v,'chip')).join('')}</div>`)+
    topics.map(([en,zh],t)=>{
      if((t>=20)!==asCase)return '';
      const group=questions.filter(q=>q.t===t),n=group.filter(q=>state.log[q.id]).length;
      return line('start:t'+t,String(t%20+1).padStart(2,'0'),zh,en+' · '+n+'/'+group.length+' 已练');
    }).join('');
}
const sample=q=>`<div class="sample" lang="en">${q.sample[1]}</div><p class="small">${q.sample[0].startsWith('Notice')?'仅为通知片段。请核对法定要素、送达方式、日期、保密和复核信息，使用部门核准模板。':'示例仅供练习。发送前先核对身份、授权、安全联系方式及部门流程。'}</p>`;
function writing(){
  return heading('Communication lab','英文文书','先想清楚对象、目的、依据和下一步。点击查看范文，或进入对应情境练习。')+
    `<div class="tags">${[['all','全部'],['Email','邮件'],['Phone','电话'],['Note','记录'],['Brief','简报'],['Notice','通知']].map(([k,v])=>button('filter:'+k,v,'chip '+(filter===k?'on':''))).join('')}</div>`+
    cases.filter(q=>filter==='all'||q.sample[0].startsWith(filter)).map(q=>`<details class="entry"><summary>${q.sample[0]}<br><small>${q.en}</small></summary>${sample(q)}${refs(q)}${button('start:q'+q.id,'练习这道题 '+ico('right',17),'link')}</details>`).join('');
}
function results(){
  const normal=s=>s.toLowerCase().replace(/section\s*|\bs+\s*(?=\d)/g,'').replace(/\s/g,'');
  const str=normal(query),arr=questions.filter(q=>normal([q.en,q.zh,q.p,q.why,q.r,...q.a,...topics[q.t]].join(' ')).includes(str));
  return `<p class="small">${arr.length} 项 · 点开看释义、题目和正确答案</p>`+arr.map(q=>`<details class="entry"><summary>${q.en} <small>${q.zh}</small></summary><p>${q.why}</p><p lang="en">${q.p}</p><b>✓ ${q.a.slice(0,q.n).join(' · ')}</b>${refs(q)}${button('start:q'+q.id,'单题练习 '+ico('right',16),'link')}</details>`).join('');
}
function bank(){return heading('Quick reference','双语速查')+'<input id="search" aria-label="搜索题目" placeholder="例如 s 88、误工、consent" type="search" autocomplete="off"><div id="matches">'+results()+'</div>'}
function review(){
  const attempted=Object.values(state.log),n=attempted.reduce((a,t)=>a+t.tries,0),right=attempted.reduce((a,t)=>a+t.hits,0);
  const row=(act,icon,title,ids,empty)=>ids.length?line('start:'+act,icon,title,ids.length+' 题 · 点击练习'):`<div class="line muted">${ico(icon)}<span class="grow">${title}<small>${empty}</small></span></div>`;
  return heading('Recall & repeat','复习记录','错题可立即重练，答对后按 1、3、7、14、30 天循环安排复习。')+
   `<div class="card stats">${stat(n,'作答次数')}${stat(n?Math.round(100*right/n)+'%':'—','累计正确率')}${stat(state.saved.length,'收藏')}</div>`+
   row('wrong','review','错题重练',missed(),'暂无错题')+row('due','card','到期复习',due(),'暂无到期题目')+row('saved','star','收藏夹',state.saved,'答题时点星标收藏')+
   section('按章节查漏')+topics.map((t,i)=>{const ids=questions.filter(q=>q.t===i&&state.log[q.id]?.wrong);return ids.length?line('start:w'+i,String(ids.length),t[1],ids.map(q=>q.en).join(' · ')):''}).join('')+
   (!missed().length?'<p class="small">最近没有答错的题目。</p>':'')+'<p class="small">学习进度仅保存在当前浏览器。清理网站数据或更换设备可能丢失进度。</p>';
}
function info(){
  return heading('Sources · 23 Dec 2026','依据与使用说明','个人学习工具，与昆州政府无隶属关系。')+
    `<div class="note">${disclaimer}。所有例题按题设作答，金额为澳元。练习不代替个案判断、法律意见或部门指引。</div>
    <p>以昆州现行法及公开指引为基础，默认近期新申请。旧案须核对过渡条款，办理时重新检查费率、表格、时限、授权及政策。链接需要联网。</p>
    <p>VOCAA 指 Victims of Crime Assistance Act 2009。s 为条，Sch 为附表。打开法律全文后可用条号查找。HRA 指 Human Rights Act 2019。</p>
    <p>岗位练习参考 AO4 Assessor QLD/706073/26 的公开职责。工作沟通、优先级及文书是示范，不代表内部系统流程、官方文书或授权指令。</p>
    <p>iPhone 使用 Safari 分享菜单中的“添加到主屏幕”。联网完成首次缓存后可离线练习，进度保存在设备上。</p>
    <p class="small" id="offline">${offlineText}</p>${section('官方资料')}${Object.keys(sources).map(k=>'<div class="line">'+source(k)+'</div>').join('')}`;
}
const kinds={daily:'今日练习',exam:'模拟测验',talk:'协作沟通',wrong:'错题重练',due:'到期复习',saved:'收藏夹',...labels};
function start(mode){
  from=page;active=mode;let ids;
  if(mode==='daily'){if(daily().done===20&&!state.sessions.daily)return go('review');ids=daily().ids;}
  else if(mode==='exam')ids=shuffle(allIds).slice(0,30);
  else if(mode==='talk')ids=shuffle(questions.filter(q=>q.sample||q.t===18||[174,176,177,179].includes(q.id)).map(q=>q.id));
  else if(mode==='wrong')ids=missed();
  else if(mode==='due')ids=due();
  else if(mode==='saved')ids=state.saved.slice();
  else if(/^[tqw]\d+$/.test(mode)){
    const i=Number(mode.slice(1));
    ids=mode[0]==='q'?[i]:questions.filter(q=>q.t===i&&(mode[0]!=='w'||state.log[q.id]?.wrong)).map(q=>q.id);
  }else ids=shuffle(core.filter(q=>q.type===mode).map(q=>q.id));
  const prior=state.sessions[mode];
  if(prior&&!['wrong','saved','due'].includes(mode)&&!mode.startsWith('w'))session=prior;
  else{
    if(!ids.length)return go('review');
    session={ids,pos:0,choices:[],score:0,incorrect:[],graded:false};
    prepare();
  }
  state.sessions[active]=session;save();go('quiz');
}
function prepare(){
  const q=questions[session.ids[session.pos]];
  session.order=q.type==='tf'?q.a.map((a,i)=>i).sort((a,b)=>q.a[b].localeCompare(q.a[a])):shuffle(q.a.map((_,i)=>i));
  session.choices=[];session.graded=false;
}
function correct(q,c){return c.length===q.n&&c.every(i=>i<q.n)}
function grade(){
  if(session.graded||!session.choices.length)return;
  const id=session.ids[session.pos],q=questions[id],ok=correct(q,session.choices);
  session.graded=true;
  if(ok)session.score++;else session.incorrect.push(id);
  const entry=state.log[id]||{tries:0,hits:0,level:0};
  entry.tries++;entry.wrong=!ok;
  if(ok){
    entry.hits++;
    if(!entry.due||entry.due<=day())entry.level=Math.min(5,entry.level+1);
    entry.due=day()+[0,1,3,7,14,30][entry.level];
  }else{entry.level=0;entry.due=day()}
  state.log[id]=entry;
  if(active==='daily'){state.daily.done=session.pos+1;state.daily.score=session.score}
  save();render();
  $('feedback').scrollIntoView({block:'start'});
}
function quiz(){
  const {ids,pos,choices,graded,order}=session,q=questions[ids[pos]],multi=q.type==='multi',ok=correct(q,choices);
  const title=kinds[active]||topics[q.t][1];
  const head=`<div class="row">${button('exit',ico('back',17)+title,'link')}<b>${pos+1} / ${ids.length}</b></div>
    ${track(pos+Number(graded),ids.length)}<div class="row"><div class="end"><span class="tag">${labels[q.type]}</span><small>${q.sample?topics[q.t][1]+' · 第 '+(q.id%4+1)+' 步':topics[q.t][1]}</small></div>
    ${iconBtn('star','star',state.saved.includes(q.id)?'取消收藏':'收藏',state.saved.includes(q.id)?'star':'')}</div>
    <h1 class="question" lang="en">${q.p}</h1>${multi?'<p class="small">选择所有适用项，再提交。多选或漏选均不计分。</p>':''}`;
  const options=order.map((i,j)=>{
    const chosen=choices.includes(i),right=i<q.n;
    const cls=graded?right?'good':chosen?'bad':'':chosen?'selected':'';
    const desc=graded?right?chosen?'✓ 选择正确':'✓ 正确答案 · 你漏选了':chosen?'✕ 你的选择':'':chosen?'已选':'';
    return `<button data-go="pick:${i}" class="choice ${cls}" aria-pressed="${chosen}" ${graded?'disabled':''}><span class="letter">${'ABCD'[j]}</span><span class="grow"><span lang="en">${q.a[i]}</span><small>${desc}</small></span></button>`;
  }).join('');
  if(!graded)return head+options+(multi?`<button data-go="grade" class="btn full" ${choices.length?'':'disabled'}>提交答案 · ${choices.length} 项</button>`:'');
  const traps=choices.filter(i=>i>=q.n&&q.reason[i]).map(i=>`<p class="why"><b>${'ABCD'[order.indexOf(i)]} 项的问题</b>　${q.reason[i]}</p>`).join('');
  const missedText=order.filter(i=>i<q.n&&!choices.includes(i)).map(i=>q.a[i]).join(' · ');
  return head+options+`<div id="feedback" role="status" class="card result ${ok?'':'miss'}"><h2>${ok?'✓ 答对了':'再看一下判断依据'}</h2>
    <p class="small">正确答案　${order.map((i,j)=>i<q.n?'ABCD'[j]:'').filter(Boolean).join(' · ')}　｜　${q.en} · ${q.zh}</p>
    ${traps}${!ok&&multi&&missedText?'<p class="why">漏选了 '+missedText+'</p>':''}<p>${q.why}</p>
    ${q.sample?'<details open><summary>'+q.sample[0]+' · 英文示例</summary>'+sample(q)+'</details>':''}
    ${refs(q)}${q.r.includes('Role')?'<small>岗位情境示例，具体处理请遵循部门流程。</small>':''}</div>`+
    button('next',(pos+1===ids.length?'查看成绩':'下一题')+ico('arrow',18),'btn full sticky');
}
function summary(){
  const s=session;
  return heading('Practice complete','本轮完成')+`<div class="hero center"><h1>${s.score} / ${s.ids.length}</h1><p>正确率 ${Math.round(100*s.score/s.ids.length)}% · ${s.incorrect.length} 道待巩固</p></div>`+
    (s.incorrect.length?button('retry','重练本轮错题','btn full space'):'')+button(from,'返回练习','btn ghost full space')+
    s.incorrect.map(id=>{const q=questions[id];return `<details class="entry"><summary>${q.en} · ${q.zh}</summary>${q.p}<p>✓ ${q.a.slice(0,q.n).join(' · ')}</p><p>${q.why}</p>${refs(q)}</details>`}).join('');
}
function go(next){
  if(next==='pen'&&page!=='quiz'&&page!=='summary')filter='all';
  page=next;render();window.scrollTo(0,0);
}
function render(){
  $('tools').innerHTML=(page==='home'?iconBtn('info','info','资料来源'):iconBtn(page==='quiz'?'exit':page==='bank'?'book':'home','back','返回'));
  $('nav').innerHTML=tabs.map(([k,t])=>button(k,ico(k)+t,(page===k||page==='quiz'&&from===k)?'on':'')).join('');
  const view={home,book:modules,case:modules,quiz,review,pen:writing,info,summary,bank}[page];
  $('main').innerHTML=(!persistent?'<p class="note">浏览器存储不可用，进度暂时只在本次打开时保留。</p>':'')+view();
  if(page==='bank')$('search').value=query;
}
function action(code){
  const [act,arg]=code.split(':');
  if(act==='start')return start(arg);
  if(act==='filter'){filter=arg;return render()}
  if(act==='exit')return go(from);
  if(act==='pick'){
    if(session.graded)return;
    const i=Number(arg),q=questions[session.ids[session.pos]];
    if(q.type!=='multi'){session.choices=[i];return grade()}
    session.choices=session.choices.includes(i)?session.choices.filter(n=>n!==i):session.choices.concat(i);
    save();render();return;
  }
  if(act==='grade')return grade();
  if(act==='star'){
    const id=session.ids[session.pos];
    state.saved=state.saved.includes(id)?state.saved.filter(i=>i!==id):state.saved.concat(id);save();return render();
  }
  if(act==='next'&&session.graded){
    if(++session.pos===session.ids.length){delete state.sessions[active];save();return go('summary')}
    prepare();save();return go('quiz');
  }
  if(act==='retry'){
    active='retry';session={ids:session.incorrect.slice(),pos:0,score:0,incorrect:[]};prepare();
    return go('quiz');
  }
  go(act);
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-go]');if(b&&!b.disabled)action(b.dataset.go)});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;$('matches').innerHTML=results()}});
let offlineText='当前为单文件或在线模式。';
if('serviceWorker' in navigator&&location.protocol==='https:'){
  offlineText='正在准备离线内容…';
  const offline=t=>{offlineText=t;if($('offline'))$('offline').textContent=t};
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>offline('离线学习已就绪。')).catch(()=>offline('本次未能准备离线内容，联网时仍可使用。'));
}
render();