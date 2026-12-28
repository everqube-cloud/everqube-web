'use strict';
const english=[
 ['Introduce yourself','Tell me about yourself.','I work on order processing. I like finding out why a process breaks.','I develop order processing services. In my last project, I traced duplicate orders to a retry problem. I added a check for repeated requests and tested the fix with delayed responses. I want to work on larger systems where reliability matters.','I am working here since 2023.','I have worked here since 2023.','Use the present perfect for an activity that started earlier and continues today.','Write three sentences about your role, one example and what you want next.'],
 ['Clarify requirements','How do you respond to an unclear request?','I ask for an example before I start.','When someone asks for a faster report, I ask which report, how long it takes today and what would be acceptable. I repeat the target back and agree on a test before changing the query.','Can you explain me the issue?','Can you explain the issue to me?','Use explain followed by the thing, then to and the person.','Ask a manager two concrete questions about a slow report.'],
 ['Describe a project','What did you personally contribute?','I owned the import feature and its tests.','The support team entered new orders by hand. I built a file checker that showed errors before import. I tested missing fields and repeated rows with a teammate. The team could then correct the file before running the import.','We discussed about the problem.','We discussed the problem.','Discuss takes a direct object. You can also say talked about.','Describe the problem, your action and an outcome in three short sentences.'],
 ['Handle disagreement','Tell me about a technical disagreement.','We tested both options on the same example.','A teammate wanted to refresh every record. I suggested refreshing only records that changed. We compared both methods on the same input and checked the results together. We kept the simpler method for small updates.','I did not agreed with him.','I did not agree with him.','After did not, use the base form of the verb.','Explain a disagreement without criticising the other person.'],
 ['Explain a delay','How would you tell a client the release is delayed?','We found a problem. I will update you at four.','We found a problem in the last payment check, so we paused the release. Existing orders still work. I am testing a fix now and will send the next update at four, even if testing is still in progress.','I will revert back with an update.','I will send an update by four.','Use a clear action and a specific time when you can commit to one.','Write a status update with the impact, owner and next update time.'],
 ['Admit uncertainty','What if you do not know the answer?','I have not used that tool yet. Here is how I would check.','I have not used that feature in production. I have worked with a similar queue. I would check how this one handles retries, then run a small example with a failed message before recommending it.','I am not knowing that tool.','I do not know that tool yet.','Use the simple present for knowledge. Give a next step instead of guessing.','State one gap honestly and explain how you would verify an assumption.'],
 ['Recover from a mistake','What did you learn from a mistake?','I missed an edge case. I added a test for it.','I assumed every order had a delivery date. One import failed because the date was missing. I fixed the validation, added a test and shared a checklist with my team. I now ask which fields can be empty before I start.','Yesterday I have fixed a bug.','Yesterday I fixed a bug.','Use the simple past with a finished time such as yesterday.','Describe a mistake, how you repaired it and one change to prevent it happening again.'],
 ['Explain a technical idea','How would you explain caching to a client?','We keep a copy nearby so the next request is faster.','Think of a price list at the counter. The cashier can answer quickly without calling the warehouse. The risk is an old price, so we replace the list whenever prices change. A cache needs a similar refresh rule.','The data are more faster now.','The report loads faster now.','Use one comparative form. Name the result that actually improved.','Explain a technical term in plain English with one everyday example.']
];
const dayKey=(offset=0)=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()+offset)/86400000};
let log={},writing={},lesson=dayKey()%english.length,spoken=0,pace=0.88,mode='detail';
try{const old=JSON.parse(localStorage.getItem('eq-prep-days')||'{}');if(old&&typeof old==='object'&&!Array.isArray(old))log=old}catch{}
function complete(bit){
 const d=dayKey();log[d]=(Number(log[d])||0)|bit;
 for(const k of Object.keys(log))if(+k<d-365)delete log[k];
 try{localStorage.setItem('eq-prep-days',JSON.stringify(log))}catch{}
}
function routine(){
 const d=dayKey(),v=log[d]||0;let streak=0;
 for(let i=log[d]===7?d:d-1;log[i]===7;i--)streak++;
 const k=catalog[d%catalog.length],done=[1,2,4].filter(b=>v&b).length;
 return `<section class="daily"><div><div class="tag">Today's practice · ${done}/3 complete</div><h1>${done===3?'That’s a wrap.':'One topic. Three steps.'}</h1><p>${done===3?'Come back tomorrow for another topic, or explore a mock interview now.':'Today’s pick is '+k[2]+'. Any topic counts. Finish all three steps to build your streak.'}</p>
 <div class="steps">${[['read','Read notes'],['solve','Finish a quiz'],['speak','Practise English']].map(([r,name],i)=>`<a class="btn" href="#daily/${r}">${v&(1<<i)?'✓ ':i+1+'. '}${name}</a>`).join('')}</div></div>
 <aside><b>${streak} day${streak===1?'':'s'} in a row</b><div class="week">${Array.from({length:7},(_,i)=>{const n=d+i-6;return '<span class="'+(log[n]===7?'full':log[n]?'some':'')+'" title="'+new Date(n*86400000).toISOString().slice(0,10)+'">'+['S','M','T','W','T','F','S'][new Date(n*86400000).getUTCDay()]+'</span>'}).join('')}</div><small>Last seven days · on this device</small></aside></section>`
}
function diagram(a,b,c){
 return `<div class="trace" role="img" aria-label="${esc([a,b,c].join(' then '))}">${[a,b,c].map((s,i)=>`<span class="sketch s${i}">${esc(s)}</span>`).join('<svg aria-hidden="true" viewBox="0 0 50 30"><path d="M2 19 Q18 5 44 15 M34 5 L46 15 L31 22" fill="none" stroke="#314e99" stroke-width="3" stroke-linecap="round"/></svg>')}</div>`
}
function speechUI(){return '<div class="row voice"><label>Voice speed <select id="pace"><option value="0.7">Slow</option><option value="0.88">Practice</option><option value="1">Natural</option></select></label><button id="silence">Stop voice</button><small role="status" id="sound"></small></div>'}
function silence(){spoken++;if(window.speechSynthesis)window.speechSynthesis.cancel()}
function speaker(){
 if(!$('pace'))return;
 $('pace').value=String(pace);$('pace').onchange=e=>pace=Number(e.target.value);
 $('silence').onclick=()=>{silence();$('sound').textContent='Stopped'};
 const synth=window.speechSynthesis;
 if(!synth||!window.SpeechSynthesisUtterance){$('sound').textContent='Voice is unavailable in this browser. Read the examples aloud instead.';main.querySelectorAll('[data-say]').forEach(b=>b.disabled=true);return}
 main.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>{
  silence();const seq=spoken,words=$(b.dataset.say).innerText;
  const u=new SpeechSynthesisUtterance(words);u.lang='en-US';u.rate=pace;
  const local=synth.getVoices().find(v=>v.localService&&v.lang.startsWith('en'));if(local){u.voice=local;u.lang=local.lang}
  const state=t=>{if(seq===spoken&&$('sound'))$('sound').textContent=t};
  u.onend=()=>state('Your turn. Repeat it aloud.');u.onerror=()=>state('Voice unavailable. Check your English voice settings.');state('Preparing audio…');u.onstart=()=>state('Playing…');synth.speak(u)
 })
}
function switches(){return '<div class="row"><button id="brief" aria-pressed="'+(mode==='brief')+'">Short answer</button><button id="long" aria-pressed="'+(mode==='detail')+'">Detailed answer</button></div>'}
function bindMode(refresh){$('brief').onclick=()=>{mode='brief';refresh()};$('long').onclick=()=>{mode='detail';refresh()};speaker()}
function communication(){
 const [name,q,short,full,wrong,right,rule,task]=english[lesson];
 const lines=(mode==='brief'?short:full).match(/[^.!?]+[.!?]+/g)||[short];
 view(`<div class="narrow"><div class="tag">Communication interview · English</div><h1>Say it in your own words</h1>
 <label>Lesson <select id="lesson">${english.map((r,i)=>`<option value="${i}" ${i===lesson?'selected':''}>${i+1}. ${r[0]}</option>`).join('')}</select></label>
 ${switches()}${speechUI()}<section class="box"><div class="tag">01 / Listen and repeat</div><h2 id="ask">${q}</h2>
 <button data-say="ask">Hear question</button> <button class="primary" data-say="model">Hear answer</button>
 <div id="model">${lines.map((s,i)=>`<p id="phrase${i}">${esc(s.trim())}</p>`).join('')}</div>
 <div class="row">${lines.map((s,i)=>`<button data-say="phrase${i}">▶ Line ${i+1}</button>`).join('')}</div>
 <small>Illustrative answer. Use your own experience. Voice plays the examples only. No microphone or recording.</small></section>
 <section class="box"><div class="tag">02 / Fix the sentence</div><p>${wrong}</p><label>Your correction<input id="fix" autocomplete="off"></label><button id="compare">Check sentence</button><div id="result" role="status"></div></section>
 <section class="box"><div class="tag">03 / Interview writing</div><h3>${task}</h3><textarea id="practice" rows="5" aria-label="Practice answer" placeholder="Use fictional details. This draft clears on reload."></textarea><p id="feedback" role="status"></p><button id="done" class="primary">Finish practice</button> <a href="#home">Today’s progress</a></section></div>`);
 const w=writing[lesson]??={};$('fix').value=w.fix||'';$('practice').value=w.text||'';
 $('lesson').onchange=e=>{lesson=+e.target.value;communication()};bindMode(communication);
 $('fix').oninput=e=>{w.fix=e.target.value;$('result').textContent=''};
 const norm=s=>s.trim().toLowerCase().replace(/[.!?]$/,'').replace(/\s+/g,' ');
 $('compare').onclick=()=>{$('result').innerHTML='<p class="pass">'+(norm($('fix').value)===norm(right)?'Matches the example.':'One possible correction:')+' <b>'+right+'</b></p><p>'+rule+'</p>'};
 function feedback(){
 const t=$('practice').value.trim(),wc=t?t.split(/\s+/).length:0;
 $('feedback').textContent=wc+' words · '+(wc<6?'Write at least six words.':!/[.!?]$/.test(t)?'End with punctuation.':t.split(/[.!?]/).some(x=>x.trim().split(/\s+/).length>24)?'Try splitting your longest sentence.':'Read it aloud. Does each sentence add a concrete detail?');
 return wc>=6&&/[.!?]$/.test(t)
 }
 $('practice').oninput=e=>{w.text=e.target.value;feedback()};feedback();
 $('done').onclick=()=>{if(feedback()){complete(4);$('done').textContent='✓ Practice complete';$('done').disabled=true}else $('practice').focus()}
}
function notebook(){
 const t=find(id),items=bank[id][level],l=lessons[id][level];
 view(`<div class="narrow"><div class="tag">Interview notebook · ${levels[level]}</div><h1>${t[2]}</h1>${pick()}${switches()}${speechUI()}
 <section class="paper"><div class="tag">Worked example · ${t[3+level]}</div>${diagram(...l)}<div id="example">${esc(mode==='detail'?l[3]:l[3].split('. ')[0]+(l[3].includes('. ')?'.':''))}</div><div class="row"><button data-say="example">▶ Listen</button><button id="type">Switch handwriting</button></div><small>Follow-up · ${esc(l[4])}</small></section>
 ${items.slice(1).map((r,i)=>`<article class="box"><div class="tag">${t[i+3]}</div><h3>${esc(r[0])}</h3><div id="note${i}"><p><b>${esc(r[1])}</b></p>${mode==='detail'?'<p>'+esc(r[4])+'</p>':''}</div><button data-say="note${i}">▶ Hear answer</button></article>`).join('')}
 <div class="box"><h3>Now explain it without looking</h3><p>${esc(items[0][0])}</p><details><summary>Check your reasoning</summary><p>${esc(items[0][1])}</p></details><a href="#oral">Rehearse your answer</a></div>
 <div class="row"><button id="read">Mark as read</button><button class="primary" id="quiz">Test yourself</button><button id="print">Download notes · Paid</button></div><div id="paidMessage" role="status"></div><a href="#home">Back to today’s goals</a></div>`);
 bind(notebook);bindMode(notebook);$('type').onclick=()=>main.querySelector('.paper').classList.toggle('typed');
 $('read').onclick=()=>{complete(1);$('read').textContent='✓ Read today'};
 $('quiz').onclick=()=>{complete(1);start([id],false)};$('print').onclick=()=>paidExport('notes')
}
