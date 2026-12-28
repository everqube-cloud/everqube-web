'use strict';
const main=document.querySelector('main'), $=id=>document.getElementById(id);
const levels=['Beginner','Advanced','Pro'],roles=[
 ['Java backend',['java','spring','sql','git']],
 ['Full stack',['python','react','sql','docker']],
 ['Frontend',['js','ts','react','git']],
 ['QA automation',['qa','java','sql','git']],
 ['Salesforce developer',['salesforce','js','git','design']],
 ['Platform engineer',['docker','linux','aws','design']],
 ['Go backend',['go','sql','docker','design']],
 ['.NET developer',['csharp','sql','git','dsa']],
 ['C++ developer',['cpp','dsa','linux','git']]
];
const find=id=>catalog.find(t=>t[0]===id);
const icons=['J','Py','JS','TS','C#','C++','Go','~$','AWS','O(n)','SQL','R','SB','Ap','git','D','QA','↔'];
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let id='java',level=0,filter='All',query='',clock,session,draft={},answers={},scores={};
try{scores=JSON.parse(localStorage.getItem('eq-prep-v1')||'{}')||{}}catch{}
const mark=(i,l)=>Number.isInteger(scores?.[i+l])?'Best '+scores[i+l]+'/3':'Start quiz';
const time=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
function view(html){silence();main.innerHTML=html;main.focus({preventScroll:true});window.scrollTo(0,0)}
function pick(){return '<div class="row noprint"><select id="topic" aria-label="Technology">'+catalog.map(([k,,name])=>'<option value="'+k+'" '+(k===id?'selected':'')+'>'+name+'</option>').join('')+'</select>'+levelSelect()+'</div>'}
function levelSelect(){return '<select id="level" aria-label="Experience level">'+levels.map((x,i)=>'<option value="'+i+'" '+(i===level?'selected':'')+'>'+x+'</option>').join('')+'</select>'}
function bind(refresh){if($('topic'))$('topic').onchange=e=>{id=e.target.value;refresh()};$('level').onchange=e=>{level=+e.target.value;refresh()}}
function home(){
 view(`${routine()}<div class="row"><a class="btn primary" href="#guide/dsa">Video lessons · Hinglish & more</a><a class="btn" href="#mock">Try a role-based mock →</a><a class="btn lock" href="#premium">Advanced cases · Paid</a></div><div class="bar"><h2>Browse topics</h2><input type="search" id="search" placeholder="Search Java, SQL, testing…" aria-label="Search topics"></div>
 <div class="row"><select id="group" aria-label="Category">${['All',...new Set(catalog.map(t=>t[1]))].map(x=>'<option value="'+x+'">'+(x==='All'?'All categories':x)+'</option>').join('')}</select>${levelSelect()}</div><small id="count" role="status"></small><div class="grid" id="cards"></div><small>Daily progress and best scores stay in this browser when storage is available. Interview drafts and resumes clear on reload.</small> <button id="clear">Clear progress</button>`);
 $('search').value=query;$('group').value=filter;
 function draw(){
 const matches=catalog.filter(t=>(filter==='All'||filter===t[1])&&(query.trim().toLowerCase()==='go'?t[0]==='go':t.join(' ').toLowerCase().includes(query.trim().toLowerCase())));
 $('count').textContent=matches.length+' topics · '+['Core concepts','Applied scenarios','Trade-offs and failure modes'][level];
 $('cards').innerHTML=matches.map(t=>`<a class="tile" href="#topic/${t[0]}"><div class="row" style="margin:0"><span class="icon">${icons[catalog.indexOf(t)]}</span><small>${t[1]}</small></div><h3>${t[2]}</h3><p>${t.slice(3).join(' · ')}</p><b>${mark(t[0],level)} →</b></a>`).join('')||'<p>No matching topic. Try another category or clear your search.</p>'}
 $('search').oninput=e=>{query=e.target.value;draw()};$('group').onchange=e=>{filter=e.target.value;draw()};bind(draw);draw();
 $('clear').onclick=()=>{if(confirm('Clear your daily streak and saved practice scores on this device?')){scores={};log={};try{localStorage.removeItem('eq-prep-days');localStorage.removeItem('eq-prep-v1')}catch{}home()}}
}
function topic(){
 const t=find(id);
 view(`<div class="narrow"><a href="#home">← Topics</a><div class="bar"><h1>${t[2]}</h1>${levelSelect()}</div><div class="box"><div class="tag">${levels[level]} · ${mark(id,level)}</div><h2>Three-question check</h2><p>${t.slice(3).join(' · ')}</p><button class="primary" id="quiz">Start untimed quiz</button> <a class="btn" href="#guide/${id}">Study guide & video</a> <a class="btn" href="#notes">Read notes</a> <a class="btn lock" href="#premium">Tricky cases · Paid</a></div><div class="box"><div class="tag">Interview rehearsal</div><h2>${esc(bank[id][level][0][0])}</h2><p>Write your answer or practise aloud, then compare it with a checklist.</p><a class="btn" href="#oral">Practise answering →</a></div><a href="#mock">Take a timed mock across four technologies →</a></div>`);bind(topic);$('quiz').onclick=()=>start([id],false)
}
function notes(){notebook()}
function oral(){
 const item=bank[id][level][0],key=id+level;
 view(`<div class="narrow"><div class="tag">Mock interview · Self-review</div><h1>Talk through a decision</h1>${pick()}<div class="box"><h2>${esc(item[0])}</h2><label>Your answer<textarea id="answer" rows="7" placeholder="Describe the situation, your decision and how you would verify it."></textarea></label><small>Use fictional details. Drafts stay in memory until reload.</small></div><details><summary>Compare your answer</summary><p>${esc(item[1])}</p><p>Follow-up: What would go wrong with the simplest alternative? Give a concrete example.</p></details><div class="row"><a href="#notes">Review notes</a><a href="#resume">Build your resume</a></div></div>`);bind(oral);
 $('answer').value=answers[key]||'';$('answer').oninput=e=>answers[key]=e.target.value
}
function mock(){
 view(`<div class="narrow"><div class="tag">Role-based practice</div><h1>Choose your mock test</h1><p>12 questions in 12 minutes. One point per correct answer. Skipped questions score zero. Review your answers before submitting. Leaving the test ends the attempt without a score.</p><div class="row">${levelSelect()}<label><input type="checkbox" id="untimed" style="display:inline;width:auto"> No time limit</label></div><div class="grid">${roles.map(([title,keys],i)=>`<div class="tile"><h3>${title}</h3><p>${keys.map(k=>find(k)[2]).join(' · ')}</p><button data-role="${i}" class="primary">Start mock</button></div>`).join('')}</div></div>`);
 bind(()=>{});main.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>start(roles[b.dataset.role][1],!$('untimed').checked))
}
function mix(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function start(keys,timed){
 clearInterval(clock);session={keys,timed,index:0,deadline:timed?Date.now()+720000:Infinity,questions:keys.flatMap(k=>bank[k][level].slice(1).map((r,i)=>({k,r,subject:find(k)[3+i],opts:mix([1,2,3])})))};
 if(timed)clock=setInterval(tick,250);question()
}
function tick(){if(!session||!session.timed)return;const left=Math.ceil((session.deadline-Date.now())/1000);if(left<=0)return finish(true);if($('timer'))$('timer').textContent=time(left)}
function question(){
 const {questions:qs,index:i,timed}=session,q=qs[i];
 view(`<div class="narrow"><div class="bar"><strong>Question ${i+1} / ${qs.length}</strong><span class="clock" id="timer">${timed?'':'Untimed'}</span></div><div class="box"><div class="tag">${find(q.k)[2]} · ${q.subject}</div><h2>${esc(q.r[0])}</h2>${q.opts.map(n=>`<button class="choice" data-opt="${n}" aria-pressed="${q.a===n}">${esc(q.r[n])}</button>`).join('')}</div><div class="bar"><button id="prev" ${i?'':'disabled'}>Back</button><small id="remaining"></small><button class="primary" id="next">${i===qs.length-1?'Review':'Next'} →</button></div><button id="exit">Exit attempt</button></div>`);
 const count=()=>$('remaining').textContent=qs.filter(x=>!x.a).length+' unanswered';count();
 main.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{if(Date.now()>=session.deadline)return finish(true);q.a=+b.dataset.opt;main.querySelectorAll('.choice').forEach(x=>x.setAttribute('aria-pressed',x===b));count()});
 $('prev').onclick=()=>{session.index--;question()};$('next').onclick=()=>{if(i===qs.length-1)return review();session.index++;question()};$('exit').onclick=()=>{if(confirm('Exit this attempt without saving a score?')){if(location.hash.startsWith('#daily/'))location.hash='home';else route()}};tick()
}
function review(){
 const qs=session.questions;
 view(`<div class="narrow"><h2>Review your answers</h2><div id="timer" class="clock"></div><p>${qs.filter(q=>!q.a).length} unanswered. Select any answer to revisit it.</p>${qs.map((q,i)=>`<button class="choice" data-jump="${i}">${i+1}. ${q.subject} · ${q.a?esc(q.r[q.a]):'Skipped'}</button>`).join('')}<button class="primary" id="submit">Submit answers</button></div>`);
 main.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{session.index=+b.dataset.jump;question()});$('submit').onclick=()=>finish(false);tick()
}
function finish(expired){
 if(!session)return;
 clearInterval(clock);const {questions:qs,keys,timed}=session;session=null;
 const total=qs.filter(q=>q.a===1).length;
 if(qs.every(q=>q.a))complete(2);
 if(keys.length===1){const k=keys[0]+level;scores[k]=Math.max(total,Number(scores[k])||0);try{localStorage.setItem('eq-prep-v1',JSON.stringify(scores))}catch{}}
 const weak=qs.find(q=>q.a!==1);id=weak?.k||keys[0];
 view(`<div class="narrow"><div class="tag">${expired?'Time up':'Practice complete'} · ${levels[level]}</div><h1>${total} / ${qs.length} correct</h1><p>${weak?'Review '+find(id)[2]+' · '+weak.subject:'Try explaining a solution without looking at your notes.'}</p><div class="row"><button class="primary" id="again">Retry</button><button id="study">Study notes</button><a href="#home">All topics</a></div>${qs.map((q,i)=>`<section class="box"><small>${find(q.k)[2]} · ${q.subject}</small><h3>${i+1}. ${esc(q.r[0])}</h3><p class="${q.a===1?'pass':'fail'}">${q.a===1?'Correct':q.a?'Your answer':'Skipped'}${q.a?' · '+esc(q.r[q.a]):''}</p>${q.a===1?'':'<b>Answer · '+esc(q.r[1])+'</b>'}<p>${esc(q.r[4])}</p></section>`).join('')}</div>`);
 $('again').onclick=()=>start(keys,timed);$('study').onclick=()=>location.hash==='#notes'?notes():location.hash='notes'
}
function resume(){builder()}
function route(){clearInterval(clock);session=null;const [page,key]=location.hash.slice(1).split('/');
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+(page||'home'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(page==='topic'&&find(key)){id=key;return topic()}
 if(page==='daily'){
  id=catalog[dayKey()%catalog.length][0];
  if(key==='speak'){lesson=dayKey()%english.length;return communication()}
  if(key==='solve')return start([id],false);
  return notes()
 }
 if(page==='guide'){if(find(key))id=key;return studyGuide()}
 if(page==='premium')return premium();
 if(page==='english')return communication();
 if(page==='resume')return resume();if(page==='notes')return notes();if(page==='mock')return mock();if(page==='oral')return oral();home()
}
window.addEventListener('hashchange',route);document.querySelectorAll('header a').forEach(a=>a.onclick=()=>{if(a.hash===location.hash)route()});route()
