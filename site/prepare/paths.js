'use strict';
// Each practice set has one initial decision, one transfer question and a spoken interview prompt.
const paths=[
['prompts','Prompt engineering','Turn vague instructions into testable prompts','AWS Certified AI Practitioner','Certification','https://aws.amazon.com/certification/certified-ai-practitioner/',
'Start with a task, identify the source, specify the output and define what to do when evidence is missing. Test the prompt on incomplete examples.',
'Kaam, source aur format batao. Agar detail missing hai, toh model ko guess karne se roko.',
'An order note says “Shipped Tuesday”. You need an exact delivery date. Which prompt is safest?',
['Estimate the date using common shipping times.','Extract the delivery date from the note. If absent, return unknown.','Act as a senior logistics expert and give a date.'],1,
'A dispatch day cannot establish a delivery date. Asking for expertise or confidence adds no evidence.',
'The note now says “Expected Friday”. Which output preserves the meaning?',['Delivered Friday','Confirmed Friday','Estimated Friday'],2,
'Keep the qualifier. A forecast is different from a confirmed event.',
'Write a prompt that turns a support note into a reliable handover.',
'Use only the note below. Return the issue, owner, deadline and one supporting quote per field. Mark missing fields unknown. Flag conflicting dates for review. Test it with a note that contains no owner.'],
['chatgpt','ChatGPT','Review a draft against its source','OpenAI Academy · AI Foundations','Course','https://academy.openai.com/public/courses/ai-foundations-dnq5w',
'Separate drafting from fact checking. Ask for supporting text, then compare it with the original. A second fluent answer can repeat the first error.',
'Draft ko original se milao. Do baar wahi jawab aana proof nahi hai.',
'A generated email promises a refund within 24 hours. The policy says only “refund requested”. What should you do?',
['Remove the deadline and state only the confirmed status.','Ask for a more confident rewrite.','Send it because the customer expects speed.'],0,
'The source establishes a request, not approval or timing.',
'The model supplies a policy quote. What is your next check?',['Check the quote against the current approved policy.','Accept anything in quotation marks.','Ask it to repeat the quote.'],0,
'Generated quotations can be wrong. Verify the wording and its applicability.',
'How would you evaluate ChatGPT for customer replies?',
'I would compare drafts with approved facts on anonymized cases, count unsupported promises, measure editing time and keep a human reviewer for commitments.'],
['claude','Claude','Compare documents without losing exceptions','Claude Academy','Learning portal','https://academy.claude.com/',
'Give each document a label and version. Compare one obligation at a time. Keep conflicting rules visible until a reviewer resolves which policy applies.',
'Har document ka version likho. Dono rules alag hain toh conflict dikhao, khud se faisla mat karo.',
'Policy A says 30 days, policy B says 14. Neither gives a date. What should the comparison say?',
['Use the shorter period automatically.','Show both rules, their sources and the unresolved conflict.','Average them to 22 days.'],1,
'Document order alone does not establish authority.',
'B is newer but applies only to Canada. The customer country is missing. What now?',['Apply B worldwide.','Use A worldwide.','Ask for the jurisdiction before choosing.'],2,
'Recency and scope both matter.',
'How would you test a document comparison assistant?',
'I would use reviewed pairs containing changes, unchanged clauses and regional exceptions. I would check each claim against its cited passage and measure missed exceptions separately.'],
['genai','Generative AI','Diagnose a wrong answer in a retrieval system','Google Cloud · Generative AI Leader','Certification','https://cloud.google.com/learn/certification/generative-ai-leader',
'A retrieval system finds relevant text before a model drafts the answer. Inspect the retrieved material first. Evaluate retrieval and answer accuracy separately.',
'Pehle dekho sahi document mila ya nahi. Phir dekho model ne uska sahi matlab nikala ya nahi.',
'A policy assistant gives an outdated answer. Only last year’s policy appears in the retrieved passages. Where do you start?',
['Increase the answer length.','Change the tone.','Check indexing, version filters and retrieval.'],2,
'The generator never received the current policy. Repair access to the right evidence first.',
'The correct passage now appears but the answer reverses an exception. What should you inspect?',['The generated claim against the passage.','Only the number of documents.','Only response speed.'],0,
'The failure moved from finding evidence to interpreting it.',
'When would you use retrieval instead of relying on the model alone?',
'For frequently changing policies I would retrieve approved, accessible documents, show citations and decline unsupported questions. I would separately test whether the right document was returned and whether the answer follows it.'],
['agents','Agentic AI','Decide when an agent must stop for approval','Salesforce · Agentforce Specialist','Certification','https://trailhead.salesforce.com/credentials/agentforcespecialist',
'An agent can choose tools to reach a goal. Separate reading, proposing and acting. Check permissions at the tool boundary, require approval for consequential actions and keep receipts.',
'Agent plan bana sakta hai. Paisa ya record badalne se pehle permission aur approval check karo.',
'A support agent can read orders and draft refunds. A customer asks it to issue a refund. What should happen?',
['Execute because the request is clear.','Prepare the proposal and route it to the authorized reviewer.','Keep trying other tools until one succeeds.'],1,
'Customer intent does not grant the agent authority to move money.',
'An approved operation times out. What should the agent do first?',['Send another operation with a fresh ID.','Report success.','Check the original operation status and reconcile before retrying.'],2,
'A timeout can occur after the operation succeeds. Preserve the original operation ID.',
'When would you choose a fixed workflow over an agent?',
'For stable rules and predictable steps I prefer a workflow. I use an agent for ambiguous intake or tool selection, with narrow permissions, explicit stop conditions and tests for duplicate side effects.'],
['data','Data science','Spot a misleading accuracy score','IBM Data Science Professional Certificate','Certificate program','https://www.ibm.com/training/course/ibm-data-science-professional-certificate-CLP21001',
'Compare with a simple baseline. Precision asks how many alerts were right. Recall asks how many actual positives were found.',
'Precision mein dekho kitne alerts sahi the. Recall mein dekho kitne asli cases pakde.',
'Ten of 1,000 orders are late. A model predicts every order is on time. What is its recall for late orders?',
['0%','99%','100%'],0,
'It detects none of the ten late orders despite 99% overall accuracy.',
'A new model flags 20 orders, eight of which are late. What is precision?',['80%','40%','20%'],1,
'Eight correct alerts divided by 20 alerts gives 40%. Eight out of ten actual late orders would instead be 80% recall.',
'How would you choose a threshold for a late-order warning?',
'I would compare missed-delay cost against unnecessary calls, evaluate several thresholds on validation data and report the selected result on a separate time-based test set.'],
['security','Cybersecurity','Apply least privilege to a support role','ISC2 · Certified in Cybersecurity','Certification','https://www.isc2.org/certifications/cc',
'Define the business task first. Limit accessible records, fields, operations and duration. Test allowed and denied actions with approved sample data.',
'Jitna kaam hai utni hi access do. Kaam khatam hone par temporary access hatao.',
'A contractor needs delivery status for assigned orders. Which access fits?',
['Admin access until the project ends.','Read access to the entire customer table.','Read only assigned order status, with an expiry.'],2,
'Only the final scope matches the task and limits exposure.',
'The contractor changes teams. What happens to the old access?',['Review and revoke obsolete permissions.','Keep it indefinitely.','Share a team login.'],0,
'Permissions accumulate unless reviewed at role changes.',
'How would you prove a role is appropriately restricted?',
'I would document approved operations and verify both permitted and denied cases with synthetic records. I would review effective permissions and audit events with the owner.'],
['ethics','Ethical hacking','Define scope and report findings responsibly','EC-Council · Certified Ethical Hacker','Certification','https://www.eccouncil.org/train-certify/certified-ethical-hacker-ceh/',
'This lesson covers authorization, confidentiality and reporting. Agree written scope, dates, contacts and stop conditions before any assessment.',
'Pehle written permission aur scope samjho. Scope se bahar kuch mile toh ruk kar owner ko batao.',
'An assessment covers a training environment only. Someone verbally suggests adding production. What do you do?',
['Proceed because the owner seems interested.','Pause that work until written authorization covers it.','Assume the environments share permission.'],1,
'The original scope does not authorize production.',
'An exercise unexpectedly displays personal data. What comes first?',['Copy the dataset for evidence.','Send a screenshot to a public forum.','Stop, minimize exposure and notify the designated contact.'],2,
'Follow the agreed escalation process and retain only authorized, necessary evidence.',
'What belongs in a responsible assessment report?',
'I would document scope, impact, minimal redacted evidence, remediation owner and agreed validation criteria. I would distribute it only through the approved channel.'],
['operations','Data center management','Plan maintenance and incident handovers','Uptime Institute · Accredited Operations Specialist','Accreditation','https://uptimeinstitute.com/education/accredited-operations-specialist-aos',
'Start with service dependencies, current capacity and maintenance approvals. Identify the accountable operator, stop conditions, escalation path and recovery checks.',
'Maintenance se pehle dependency, backup capacity aur rollback ka owner confirm karo.',
'Maintenance is approved but a redundant resource is already unavailable. What is the responsible next step?',
['Hold the change and reassess risk with operations.','Proceed because approval was granted yesterday.','Ignore the alert until maintenance ends.'],0,
'Approval assumed a different operating state. The responsible operator needs to reassess the plan.',
'The alarm clears. What should the handover include?',['Only the word resolved.','Service checks, timeline, outstanding risks and assigned owners.','Only the ticket number.'],1,
'An alarm clearing is one signal. Record verified recovery and remaining work.',
'How would you manage an incident across shifts?',
'I would name the incident lead, document impact, timestamps, decisions and recovery checks, then have the incoming lead acknowledge outstanding actions and the next update time.']
];
let passed=new Set();
try{const a=JSON.parse(localStorage.getItem('prep-paths')||'[]');if(Array.isArray(a))passed=new Set(paths.filter(p=>a.includes(p[0])).map(p=>p[0]))}catch{}
function pathHome(){
 const next=paths.find(p=>!passed.has(p[0]))||paths[0];
 return `<section class="pathHero"><div><div class="tag">Everqube Prep · Skills lab</div><h1>Can you trust the AI’s answer?</h1><p>An order shipped on Tuesday. Can you promise a delivery date? Write a better prompt, check the evidence and defend your decision.</p><a class="btn" href="#path/${next[0]}">${passed.size===paths.length?'Review':passed.size?'Continue with':'Start with'} ${next[1]} →</a></div>
 <aside><strong>${passed.size} / 9</strong> starter lessons passed<progress max="9" value="${passed.size}"></progress><a href="#credentials">Find a certification or course ↗</a></aside></section>
 <div class="bar"><h2>Choose a skill</h2><small>One scenario · Two decisions · Interview practice</small></div>
 <div class="pathGrid">${paths.map(([k,name,desc],i)=>`<a href="#path/${k}"><small>${passed.has(k)?'✓ Passed':'0'+(i+1)+' / '+(i<5?'Applied AI':i===5?'Analytics':i===8?'Operations':'Security')}</small><strong>${name} →</strong>${desc}</a>`).join('')}</div>`
}
function credentials(){
 view(`<div class="narrow"><a href="#home">← Skills lab</a><h1>Courses and credentials</h1><p>Everqube offers independent introductory practice. Providers set their own fees, eligibility and assessment rules. Completing a lesson here does not award a credential.</p>
 ${paths.map(([k,name,,title,type,url])=>`<section class="box"><div class="tag">${type}</div><h3>${title}</h3><div class="row"><a class="btn" href="#path/${k}">Practise ${name}</a><a href="${url}" target="_blank" rel="noopener noreferrer">Provider details ↗</a></div></section>`).join('')}</div>`)
}
function pathLesson(k){
 const index=paths.findIndex(p=>p[0]===k);if(index<0)return home();
 const [,name,desc,title,type,url,why,hinglish,q1,a1,c1,e1,q2,a2,c2,e2,prompt,model]=paths[index];
 const next=paths[(index+1)%paths.length];
 view(`<div class="narrow"><div class="bar"><a href="#home">← All skills</a><a href="#credentials">Courses and credentials</a></div>
 <div class="tag">Starter lesson 0${index+1} / 09</div><h1>${name}</h1>
 <section class="lecture"><h2>${desc}</h2><p>${why}</p><details><summary>Explain in Hinglish</summary><p lang="hi-Latn">${hinglish}</p></details></section>
 <section class="box" id="decisions"></section>
 <section id="rehearse" hidden><div class="tag">Interview practice</div><h2>${prompt}</h2><label>Try your answer<textarea rows="4" placeholder="Use a fictional example. Your draft clears when you leave."></textarea></label>
 <details><summary>Compare your reasoning</summary><p id="spokenModel">${model}</p><button data-say="spokenModel">Listen in English</button>${speechUI()}</details>
 <div class="row"><a class="btn primary" href="#path/${next[0]}">${index===8?'Review':'Next'} · ${next[1]} →</a><a href="#daily/speak">Practise English</a></div></section>
 <section class="box"><div class="tag">${type} · External provider</div><h3><a target="_blank" rel="noopener noreferrer" href="${url}">${title} ↗</a></h3><small>This introductory exercise does not award a credential. Check provider requirements and prices.</small></section></div>`);
 speaker();
 const box=$('decisions');
 function show(step){
  const [q,opts,correct,reason]=step?[q2,a2,c2,e2]:[q1,a1,c1,e1];
  box.innerHTML=`<div class="tag">Decision ${step+1} of 2</div><h2 tabindex="-1">${q}</h2>${opts.map((o,i)=>`<button class="choice" data-option="${i}">${o}</button>`).join('')}<p role="status" id="reason"></p>`;
  if(step)box.querySelector('h2').focus();
  box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   const ok=i===correct;const r=$('reason');r.textContent=(ok?'Correct. ':'Try again. ')+reason;r.className=ok?'pass':'fail';
   b.disabled=true;if(!ok)return;
   box.querySelectorAll('button').forEach(el=>el.disabled=true);
   if(!step){const go=document.createElement('button');go.id='continuePath';go.className='primary';go.textContent='Change the scenario →';go.onclick=()=>show(1);box.append(go);go.focus();return}
   passed.add(k);complete(1);complete(2);
   try{localStorage.setItem('prep-paths',JSON.stringify([...passed]))}catch{}
   $('rehearse').hidden=false;r.textContent+=' Lesson passed. Try explaining your reasoning aloud.'
  })
 }
 show(0)
}
