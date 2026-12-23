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
let state={log:{},saved:[],sessions:{}}, persistent=true;
try{const data=JSON.parse(localStorage.getItem(key)); if(data) state=data;}catch{persistent=false}
function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}catch{persistent=false}
}
function shuffle(arr){
  const a=arr.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
// Keep the original storage key and the attempts made in the former daily sets.
if(state.daily){
  if(state.daily.day===day()){
    for(const id of state.daily.ids.slice(0,state.daily.done))if(state.log[id])state.log[id].date=day();
  }
  delete state.daily;
  delete state.sessions.daily;
  save();
}
const statusLabels={all:'全部',pass:'已通过',review:'待复习',new:'未做'};
const statusOf=id=>!state.log[id]?'new':state.log[id].wrong||state.log[id].flag?'review':'pass';
const byStatus=k=>questions.filter(q=>k==='all'||statusOf(q.id)===k).map(q=>q.id);
const missed=()=>byStatus('review');
let listFilter='all';
function counts(){
  return `<div class="card stats">${['pass','review','new'].map(k=>button('list:'+k,stat(byStatus(k).length,statusLabels[k]),'center')).join('')}</div>`;
}
let page='home',session,active,from='home',filter='all',query='';
const tabs=[['home','练习'],['book','题库'],['case','疑难案例'],['pen','文书'],['review','清单']];
const button=(act,body,cls='btn')=>`<button class="${cls}" data-go="${act}">${body}</button>`;
const iconBtn=(act,k,label,cls='')=>`<button class="icon ${cls}" aria-label="${label}" title="${label}" data-go="${act}">${ico(k)}</button>`;
const track=(a,b)=>`<div class="track"><i style="width:${100*a/b}%"></i></div>`;
const stat=(n,l)=>`<div><strong>${n}</strong><small>${l}</small></div>`;
const section=(title,more='')=>`<div class="row section"><h2>${title}</h2>${more}</div>`;
const heading=(tag,title,desc='')=>`<div class="cap">${tag}</div><h1>${title}</h1><p class="small">${desc}</p>`;
const line=(act,k,title,desc)=>button(act,`<span class="sym">${icons[k]?ico(k):k}</span><span class="grow"><b>${title}</b><small>${desc}</small></span>${ico('right',18)}`,'line');
const tile=(act,k,l,d)=>button(act,`<span class="row full"><span class="sym">${ico(k)}</span>${ico('right',17)}</span><strong>${l}</strong><small>${d}</small>`,'tile');
// Question IDs are zero-based, shared with the progress log.
const sections={
  Guide:[
    [[2],'after-2009','Violence after 2009','For acts of violence that happened after'],
    [[7,67],'aggravation','Aggravation of pre-existing conditions','or disability that was made worse'],
    [[12],'witness','Witnesses','A witness is a person who was injured'],
    [[14],'related','Related victims','A related victim is the close family member'],
    [[19],'parent','Parent secondary victims','other than a temporary carer'],
    [[20],'all','Reporting · All victims','must report the violence to police'],
    [[22],'special-primary','Reporting · Special primary victims','Special primary victim can report the violence'],
    [[29],'before-2009','Violence before 2009','For acts of violence that happened before'],
    [[53],'time-limit-requirements','Time limit requirements','Extra time can only be given'],
    [[169],'offender-debt-recovery-scheme','Offender debt recovery','we can ask the offender to pay'],
    [[189],'offender-debt-recovery-scheme','Safety issues','Safety issues']
  ],
  Apply:[
    [[1],'who-cannot-apply','Who cannot apply','the act of violence did not happen in Queensland'],
    [[30],'in-short','Online eligibility','Only primary or related victims can apply online'],
    [[34],'collapse-accordion-881472-1','Apply online · Steps 5–6'],
    [[18,31,32,33,39],'collapse-accordion-881472-2','Apply by post or email · Step 1'],
    [[188],'how-long-it-takes','How long it takes','Once you receive an email remittance']
  ],
  ID:[
    [[35],'component_876753','List A / B','Applicants making a claim for financial assistance'],
    [[36],'component_876753','Posting copies','If you are posting your application'],
    [[37],'component_876753','Digital licence','an image of the digital licence showing all information'],
    [[47,208],'content','Child application','If the application is for a child'],
    [[48],'content','Child Safety','If a government worker is making an application']
  ],
  Docs:[
    [[67,102],'component_876783','Injuries','Documents and information about your injuries'],
    [[68,122,216],'component_876783','Receipts & invoices','Documents and information about your recovery expenses']
  ],
  Earnings:[
    [[39],'collapse-accordion-904967-2','Request by email · Part B'],
    [[100,103,105],'collapse-accordion-904967-1','Gather your documents']
  ],
  Legal:[
    [[108],'who-can-use-this-service','Who cannot apply · $500'],
    [[109],'who-can','Who can apply'],
    [[194],'should-know','What you should know']
  ],
  Other:[
    [[115],'should-know','What you should know'],
    [[116,117],'should-know','Household items','Claim limits for eligible household items']
  ],
  Role:[
    [[170],'','Appointment','The Assessor will be appointed'],
    [[179,187,220],'','Culture','Demonstrate cultural capability'],
    [[181,182,183,184,180,211],'','Case management','Responsible for the case-management of applications'],
    [[185],'','Service improvement','Identifies and implements ways to continually improve services'],
    [[207,213],'','Decisions','Undertakes evidence-based decision making'],
    [[223],'','Supervision','seeks guidance when required'],
    [[186,188,189,200,201,210,221],'','Client service','Delivers quality and responsive services'],
    [[174,203,204,219,222],'','Stakeholders','Communicates effectively and creates trusting relationships']
  ]
};
const pdfFiles={
  G1:'guideline-1-financial-assistance-for-counselling.pdf',
  G2:'guideline-2-medical-treatments-and-financial-assistance.pdf',
  G3:'guideline-3-financial-assistance-for-medical-and-counselling.pdf',
  G4:'guideline-4-financial-assistance-for-travel-expenses.pdf',
  G5:'guideline-5-loss-or-damage-to-cothing.pdf',
  G6:'guideline-6-granting-financial-assistance-for-security-under-exceptional-circumstances.pdf',
  G7:'guideline-7-granting-financial-assistance-for-loss-of-earnings.pdf',
  G8:'guideline-8-granting-assistance-for-relocation-under-exceptional-circumstances.pdf',
  G10:'guideline-10-granting-financial-assistance-for-cultural-expenses.pdf',
  G11:'guideline-11-granting-financial-assistance-for-applicants-in-remote-communities.pdf'
};
const groups={
  'ss 59–60':[60,59], 'ss 38–39':[38,39], 'ss 41–42':[41,42],
  'ss 38, 41, 44, 48':[44,38,41,48], 'ss 97–98':[97,98], 'ss 31–34':[31,32,33,34],
  'ss 36E–36F':['36E','36F'], 'ss 36G–36J':['36G','36H','36I','36J'],
  'ss 121–123':[121,122,123], 'ss 102–103':[102,103], 'ss 109–110A':['110A',109,110],
  'ss 65–66':[65,66], 'ss 93–94':[93,94]
};
const definitions={
  's 26(1)':'sec.26-def.primaryvictim', 's 26(3)':'sec.26-def.parentsecondaryvictim',
  's 26(4)':'sec.26-def.witnesssecondaryvictim', 's 26(5)':'sec.26-def.relatedvictim',
  's 26(5),(7)':'sec.26-def.relatedvictim','s 26(7)':'sec.26-ssec.7-def.closefamilymember',
  's 81(2)':'sec.81-ssec.2-def.specialprimaryvictim','s 81(2)(b)':'sec.81-ssec.2-def.specialprimaryvictim',
  'Sch 3':'sch.3-def.moreseriousactofviolence'
};
// Centre short provisions below the sticky government toolbar. The named
// anchor still works when text fragments are unsupported or wording changes.
const focusText={
  's 25':'An act of violence is a crime','s 25(2)':'an act of violence is domestic violence',
  's 25A':'A crime is an act or omission','s 25B':'A series of related crimes is',
  's 26':'A primary victim, of','s 26(1)':'who dies or is injured',
  's 26(3)':'A parent secondary victim, of','s 26(4)':'direct result of witnessing the act',
  's 26(5)':'A related victim, of','s 26(5),(7)':'A related victim, of',
  's 26(6)':'a kind mentioned in subsections','s 26(7)':'had a genuine personal relationship',
  's 27':'In this chapter, injury','s 27(1)(f)':'the following adverse impacts',
  's 27(2)–(3)':'injury also includes an aggravation','s 28':'For this chapter, exceptional',
  's 39':'granted under section 38','s 39(f)':'damage to clothing the victim was wearing',
  's 51(2)':'child is at least 12','s 51(2)–(3)':'child is at least 12',
  's 51(3)':'granted guardianship of a child','s 51(4)':'victim is an adult with an impaired capacity',
  's 54(1)':'must be made within 3 years','s 54(1)(b)':'for an application by a related victim',
  's 54(1)(c)':'the day the child turns 18','s 54(2)':'extend the time for the person making',
  's 54(4)':'not to extend the','s 59':'withdraw the application',
  's 64(3)':'within 42 days after the government assessor','s 73':'to undergo an examination','s 78':'The government assessor may grant assistance to a person only',
  's 81':'the act of violence has not been reported','s 81(1)':'the act of violence has not been reported',
  's 81(2)':'special primary victim means','s 81(2)(b)':'whether or not it existed',
  's 82':'the police investigation (if any)','s 82(1)':'the police investigation (if any)',
  's 88':'proposes to refuse','s 88(1)–(2)':'proposes to refuse',
  's 88(2)':'proposing to refuse','s 88(2),(4)':'an oral or written submission',
  's 88(3)':'The stated time must be reasonable','s 88(4)':'consider any submission made',
  's 88(5)':'Despite subsections','s 90':'each component',
  's 124':'state in detail the basis','s 124(4)':'or prevent the decision being implemented',
  's 124(4)–(5)':'or prevent the decision being implemented','s 128':'government assessors as are required',
  'Sch 2 s 1':'the amount stated for the act','Sch 3':'more serious act of violence means'
};
const focus=phrase=>phrase?':~:text='+encodeURIComponent(phrase).replace(/-/g,'%2D'):'';
const refLink=(url,label)=>`<a class="ref" href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
function source(code,id){
  if(id===undefined)return refLink(sources[code][1],sources[code][0]);
  if(groups[code])return groups[code].map(n=>source('s '+n,id)).join('');
  if(code==='Sch 2 ss 2–3')return source('Sch 2 s 3',id)+source('Sch 2 s 2',id);
  if(code.startsWith('HRA '))return refLink(sources.HRA[1]+'#sec.'+code.slice(4),code);
  if(!sources[code]){
    let anchor=definitions[code]||code.replace(/\(.*/,'').replace(/^s /,'sec.').replace(/^Ch /,'ch.').replace(/^Sch /,'sch.').replace(' s ','-sec.');
    let label=code,phrase=focusText[code];
    if(code==='Ch 6'){anchor='sec.153';label+=' · s 153'}
    if(code==='Sch 2 s 2')label+=' · 金额';
    if(code==='Sch 2 s 3'){
      const category=['A','B','C','D','B'][id-80];
      if(category){
        anchor+='-def.category'+category+'actofviolence';
        label+=' · 类别 '+category;
        phrase='A category '+category+' act of violence is';
      }
    }
    if(id===88&&code==='Sch 2 s 1(3)'){
      anchor+='-ssec.3-def.seriousinjury';
      phrase='serious injury means an injury involving';
    }
    return refLink(sources.Act[1]+'#'+anchor+focus(phrase),'VOCAA · '+label);
  }
  const [name,url]=sources[code];
  const location=sections[code]?.find(([ids])=>ids.includes(id));
  if(location){
    const [,anchor,title,phrase]=location;
    return refLink(url+'#'+anchor+focus(phrase),name.split(' · ')[0]+' · '+title);
  }
  if(pdfFiles[code]){
    const page=[91,100,102,103,104,105,112,118,204,205,206,221].includes(id)?2:1;
    const file=url.replace('victim-assist-queensland-guidelines','956e3189-a55f-4957-bd08-a6c1275d060f')+'/download/'+pdfFiles[code];
    return refLink(file+'#page='+page,name+' · p. '+page);
  }
  if(code==='Urgent')return refLink(url+'#page=1',name+' · p. 1');
  if(code==='Police')return refLink(url,name+' · p. 5');
  return refLink(url,name);
}
const refs=q=>`<div class="tags">${q.r.split(';').map(code=>source(code,q.id)).join('')}</div>`;
const disclaimer='个人备考练习 · 虚构案例 · 请勿输入真实个案资料';
function home(){
  const seen=Object.keys(state.log).length;
  const today=Object.values(state.log).filter(entry=>entry.date===day()).length;
  const goal=state.goal!==false;
  const finished=seen===questions.length;
  return `<div class="hero">${art}<div class="cap">VAQ · Practice deck</div>
  <h1>${finished?'全题库已练完':seen?'继续刷题':'自由刷题'}</h1>
  <small>已练 ${seen} / ${questions.length} 题 · 进度自动保存</small>
  ${button(finished?'review':'start:flow',(finished?'查看清单':seen?'接着上次练':'开始练习')+ico('arrow',19))}</div>
  <div class="row goal"><span class="small">今天已练 ${today} 题${goal?today>=20?' · 已达目标':' · 目标 20 题':''}</span>${button('goal',goal?'隐藏目标':'显示每日目标','link')}</div>
  ${counts()}
  ${button('review','查看全部刷题清单 '+ico('right',16),'link full centerLink')}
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
  const list=byStatus(listFilter),count=missed().length;
  return heading('Progress list','刷题清单','答错自动加入复习，重答正确即通过。点击「已通过」也能手动标记复习。')+
    `<div class="tags filters">${Object.entries(statusLabels).map(([k,label])=>button('list:'+k,label+' '+byStatus(k).length,'chip '+(listFilter===k?'on':''))).join('')}</div>`+
    (count?button('start:wrong','集中复习 '+count+' 题 '+ico('arrow',16),'btn full'):'')+
    (state.saved.length?button('start:saved',ico('star',16)+' 收藏夹 · '+state.saved.length,'link'):'')+
    `<p class="small">点击题目可重新练习 · 进度保存在当前设备的浏览器</p>`+
    (list.length?list.map(i=>{
      const q=questions[i],status=statusOf(i);
      return `<div class="item"><button class="grow" data-go="start:q${i}"><small>${String(i+1).padStart(3,'0')} · ${topics[q.t][1]}</small><b>${q.en} · ${q.zh}</b><span class="small preview" lang="en">${q.p}</span></button>${status==='new'?'<span class="badge">未做</span>':button('mark:'+i,statusLabels[status],'badge '+status)}</div>`;
    }).join(''):'<p class="card center">当前没有这一类题目。</p>');
}
function info(){
  return heading('Sources · 23 Dec 2026','依据与使用说明','个人学习工具，与昆州政府无隶属关系。')+
    `<div class="note">${disclaimer}。所有例题按题设作答，金额为澳元。练习不代替个案判断、法律意见或部门指引。</div>
    <p>以昆州现行法及公开指引为基础，默认近期新申请。旧案须核对过渡条款，办理时重新检查费率、表格、时限、授权及政策。链接需要联网。</p>
    <p>VOCAA 指 Victims of Crime Assistance Act 2009。HRA 指 Human Rights Act 2019。点解析下的链接可直达对应条文或指南小节。s 为条，括号为款项，Sch 为附表。若手机未自动定位，请按按钮上的小节名或 PDF 页码查找。</p>
    <p>岗位练习参考 AO4 Assessor QLD/706073/26 的公开职责。工作沟通、优先级及文书是示范，不代表内部系统流程、官方文书或授权指令。</p>
    <p>iPhone 使用 Safari 分享菜单中的“添加到主屏幕”。联网完成首次缓存后可离线练习，进度保存在设备上。</p>
    <p class="small" id="offline">${offlineText}</p>${section('官方资料')}${Object.keys(sources).map(k=>'<div class="line">'+source(k)+'</div>').join('')}`;
}
const kinds={flow:'自由刷题',exam:'模拟测验',talk:'协作沟通',wrong:'集中复习',saved:'收藏夹',...labels};
function start(mode){
  if(page!=='summary')from=page;
  active=mode;let ids;
  if(mode==='flow')ids=byStatus('new');
  else if(mode==='exam')ids=shuffle(allIds).slice(0,30);
  else if(mode==='talk')ids=shuffle(questions.filter(q=>q.sample||q.t===18||[174,176,177,179].includes(q.id)).map(q=>q.id));
  else if(mode==='wrong')ids=missed();
  else if(mode==='saved')ids=state.saved.slice();
  else if(/^[tqw]\d+$/.test(mode)){
    const i=Number(mode.slice(1));
    ids=mode[0]==='q'?[i]:questions.filter(q=>q.t===i&&(mode[0]!=='w'||state.log[q.id]?.wrong)).map(q=>q.id);
  }else ids=shuffle(core.filter(q=>q.type===mode).map(q=>q.id));
  const prior=state.sessions[mode];
  if(prior&&!['wrong','saved'].includes(mode)&&!mode.startsWith('w')&&!mode.startsWith('q')){
    session=prior;
    if(mode==='flow'&&(session.graded||state.log[session.ids[session.pos]]))return advance(1);
  }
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
  entry.tries++;entry.wrong=!ok;entry.flag=false;entry.date=day();
  if(ok)entry.hits++;
  state.log[id]=entry;
  save();render();
  $('feedback').scrollIntoView({block:'start'});
}
function quiz(){
  const {ids,pos,choices,graded,order}=session,q=questions[ids[pos]],multi=q.type==='multi',ok=correct(q,choices);
  const title=kinds[active]||topics[q.t][1];
  const head=`<div class="row">${button('exit',ico('back',17)+title,'link')}<b>${pos+1} / ${ids.length}</b></div>
    ${track(pos+Number(graded),ids.length)}<div class="row"><div class="end"><span class="tag">${labels[q.type]}</span><small>${q.sample?topics[q.t][1]+' · 第 '+(q.id%4+1)+' 步':topics[q.t][1]}</small></div>
    ${iconBtn('star','star',state.saved.includes(q.id)?'取消收藏':'收藏',state.saved.includes(q.id)?'star':'')}</div>
    <div class="row pagetip"><small>第 ${q.id+1} 题 · ${graded||active==='flow'?'右滑下一题 →':'答完可右滑 →'}</small>${button('review','清单','link')}</div>
    <h1 class="question" lang="en">${q.p}</h1>${multi?'<p class="small">选择所有适用项，再提交。多选或漏选均不计分。</p>':''}`;
  const options=order.map((i,j)=>{
    const chosen=choices.includes(i),right=i<q.n;
    const cls=graded?right?'good':chosen?'bad':'':chosen?'selected':'';
    const desc=graded?right?chosen?'✓ 选择正确':'✓ 正确答案 · 你漏选了':chosen?'✕ 你的选择':'':chosen?'已选':'';
    return `<button data-go="pick:${i}" class="choice ${cls}" aria-pressed="${chosen}" ${graded?'disabled':''}><span class="letter">${'ABCD'[j]}</span><span class="grow"><span lang="en">${q.a[i]}</span><small>${desc}</small></span></button>`;
  }).join('');
  const prev=pos>0&&session.history?button('prev',ico('back',17)+'上一题','link'):'<span></span>';
  const skip=active==='flow'&&choices.length===0?button('next','跳过，保留未做 '+ico('arrow',17),'link'):'';
  if(!graded)return head+options+(multi?`<button data-go="grade" class="btn full" ${choices.length?'':'disabled'}>提交答案 · ${choices.length} 项</button>`:'')+`<div class="row">${prev}${skip}</div>`;
  const traps=choices.filter(i=>i>=q.n&&q.reason[i]).map(i=>`<p class="why"><b>${'ABCD'[order.indexOf(i)]} 项的问题</b>　${q.reason[i]}</p>`).join('');
  const missedText=order.filter(i=>i<q.n&&!choices.includes(i)).map(i=>q.a[i]).join(' · ');
  return head+options+`<div id="feedback" role="status" class="card result ${ok?'':'miss'}"><h2>${ok?'✓ 答对了':'再看一下判断依据'}</h2>
    <p class="small">正确答案　${order.map((i,j)=>i<q.n?'ABCD'[j]:'').filter(Boolean).join(' · ')}　｜　${q.en} · ${q.zh}</p>
    ${traps}${!ok&&multi&&missedText?'<p class="why">漏选了 '+missedText+'</p>':''}<p>${q.why}</p>
    ${q.sample?'<details open><summary>'+q.sample[0]+' · 英文示例</summary>'+sample(q)+'</details>':''}
    ${refs(q)}${q.r.includes('Role')?'<small>岗位情境示例，具体处理请遵循部门流程。</small>':''}</div>`+
    `<div class="row">${prev}<small>左右滑动翻页</small></div>`+
    `<div class="pager sticky">${ok?button('mark:'+q.id,state.log[q.id].flag?'已标复习 ✓':'标记复习','btn ghost'):'<span class="tag peach">已加入复习</span>'}${button('next',(pos+1===ids.length?'本轮清单':'下一题')+ico('arrow',18),'btn grow')}</div>`;
}
function summary(){
  const s=session,n=s.score+s.incorrect.length;
  return heading('Session list','本轮清单',`本轮作答 ${n} 题，答对 ${s.score} 题。下方显示每道题的最新状态。`)+
    button('review','完整刷题清单 '+ico('arrow'),'btn full')+
    (s.incorrect.length?button('retry','重练本轮错题','btn ghost full space'):'')+
    button(from,'返回练习','link')+
    s.ids.map(id=>{const q=questions[id];return `<details class="entry"><summary><span class="badge ${statusOf(id)}">${statusLabels[statusOf(id)]}</span> ${id+1} · ${q.zh}</summary>${q.p}${state.log[id]?'<p>✓ '+q.a.slice(0,q.n).join(' · ')+'</p><p>'+q.why+'</p>'+refs(q):''}${button('start:q'+id,'练习这道题','link')}</details>`}).join('');
}
function advance(direction){
  const s=session;
  if(direction<0&&(!s.history||!s.pos))return;
  if(direction>0&&!s.graded&&(active!=='flow'||s.choices.length))return;
  s.history??={};
  s.history[s.pos]={choices:s.choices,graded:s.graded,order:s.order};
  let pos=s.pos+direction;
  if(direction<0){while(pos>=0&&!s.history[pos])pos--;if(pos<0)return}
  // A new question may already have been completed in a different chapter.
  while(active==='flow'&&direction>0&&pos<s.ids.length&&!s.history[pos]&&state.log[s.ids[pos]])pos++;
  if(pos===s.ids.length){
    delete state.sessions[active];save();return go('summary');
  }
  s.pos=pos;
  if(s.history[pos])Object.assign(s,s.history[pos]);else prepare();
  save();go('quiz');
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){
    $('main').animate?.([{transform:'translateX('+(-direction*36)+'px)',opacity:.6},{transform:'none',opacity:1}],{duration:180,easing:'ease-out'});
  }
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
  document.body.classList.toggle('practising',page==='quiz');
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
  if(act==='next'||act==='prev')return advance(act==='next'?1:-1);
  if(act==='goal'){state.goal=state.goal===false;save();return render()}
  if(act==='list'){listFilter=arg;return go('review')}
  if(act==='review'){listFilter='all';return go('review')}
  if(act==='mark'){
    const entry=state.log[arg];
    if(!entry)return;
    if(entry.wrong)return start('q'+arg);
    entry.flag=!entry.flag;save();return render();
  }
  if(act==='retry'){
    active='retry';session={ids:session.incorrect.slice(),pos:0,score:0,incorrect:[]};prepare();
    return go('quiz');
  }
  go(act);
}
let finger;
document.addEventListener('touchstart',e=>{
  finger=page==='quiz'&&e.touches.length===1&&e.touches[0].clientX>22?e.touches[0]:null;
},{passive:true});
document.addEventListener('touchcancel',()=>{finger=null});
document.addEventListener('touchend',e=>{
  const a=finger;finger=null;
  if(!a||page!=='quiz'||e.touches.length)return;
  const b=e.changedTouches[0],dx=b.clientX-a.clientX,dy=b.clientY-a.clientY;
  if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.6)return;
  if(e.cancelable)e.preventDefault();
  advance(dx>0?1:-1);
},{passive:false});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-go]');if(b&&!b.disabled)action(b.dataset.go)});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;$('matches').innerHTML=results()}});
let offlineText='当前为单文件或在线模式。';
if('serviceWorker' in navigator&&location.protocol==='https:'){
  offlineText='正在准备离线内容…';
  const offline=t=>{offlineText=t;if($('offline'))$('offline').textContent=t};
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>offline('离线学习已就绪。')).catch(()=>offline('本次未能准备离线内容，联网时仍可使用。'));
}
render();
