'use strict';
const $=id=>document.getElementById(id);
const sample=`FICTIONAL SAMPLE — IT support services\nMinimum annual turnover: INR 1 crore.\nMinimum experience: 3 years.\nCertification required: ISO 27001.\nEMD: Rs 2 lakh.\nSubmission deadline: 31 January 2027, 15:00 IST.\nCheck the original notice for all remaining terms.`;
function extract(text, profile){
 const lines=text.split(/\n+/).map(s=>s.trim()).filter(Boolean); const rows=[];
 const add=(label,status,evidence,detail)=>rows.push({label,status,evidence,detail});
 const turnover=lines.filter(s=>/minimum\s+(?:annual\s+)?turnover/i.test(s));
 if(!turnover.length)add('Turnover','Not found','','Review original document');
 else for(const s of turnover){const m=s.match(/minimum\s+(?:annual\s+)?turnover\s*[:\-]?\s*(?:INR|Rs\.?|₹)?\s*([\d,.]+)\s*(crore|cr\b|lakhs?\b|lacs?\b)/i);if(!m){add('Turnover','Needs review',s,'Unable to safely parse amount');continue;}const req=Number(m[1].replace(/,/g,''))*(/^cr/i.test(m[2])?100:1);const val=profile.turnover;add('Turnover',val===null?'Needs review':val>=req?'Numerical threshold met':'Below numerical threshold',s,`Extracted threshold: ₹${req} lakh; verify period and definition.`);}
 const exp=lines.filter(s=>/minimum\s+(?:relevant\s+)?experience/i.test(s));
 if(!exp.length)add('Experience','Not found','','Review original document');
 else for(const s of exp){const m=s.match(/minimum\s+(?:relevant\s+)?experience\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*years?/i);const val=profile.years;add('Experience',!m||val===null?'Needs review':val>=Number(m[1])?'Numerical threshold met':'Below numerical threshold',s,'Verify relevant project scope and evidence.');}
 const cert=lines.filter(s=>/\bISO\s*\d{4,5}/i.test(s));if(!cert.length)add('Certifications','Not found','','Review original document');else for(const s of cert)add('Certification','Needs review',s,'Check scope, validity and required certification evidence.');
 for(const [label,re] of [['EMD',/\bEMD\b|earnest money/i],['Submission deadline',/submission deadline|last date|bid closing/i]]){const found=lines.filter(s=>re.test(s));if(!found.length)add(label,'Not found','','Review original document');else for(const s of found)add(label,'Needs review',s,'Confirm against the official tender and amendments.');}
 return rows;
}
if(typeof module!=='undefined')module.exports={extract};
if(typeof document!=='undefined'){
let reportText='';const num=id=>$(id).value.trim()===''?null:Number($(id).value);
$('sample').onclick=()=>{$('doc').value=sample;$('source').value='FICTIONAL DEMO';$('company').value='Demo IT Services';$('turnover').value=150;$('years').value=2;$('certs').value='ISO 9001';};
$('analyze').onclick=()=>{if(!$('doc').value.trim()){alert('Paste tender text or load sample.');return;}if([num('turnover'),num('years')].some(n=>n!==null&&(!Number.isFinite(n)||n<0))){alert('Enter valid non-negative numbers.');return;}const rows=extract($('doc').value,{turnover:num('turnover'),years:num('years')});$('reporttitle').textContent='Tender review'+($('company').value?' · '+$('company').value:'');$('ref').textContent='Source: '+($('source').value||'User-provided text (unverified)');$('results').replaceChildren();reportText=['BidPilot local prototype',$('reporttitle').textContent,$('ref').textContent,'Declared certifications (not automatically verified): '+$('certs').value,''].join('\n');for(const r of rows){const box=document.createElement('div');box.className='result';for(const [tag,txt,cls] of [['strong',r.label,''],['div',r.status,'status '+(r.status==='Numerical threshold met'?'':'review')],['blockquote',r.evidence,''],['div',r.detail,'muted']]){if(!txt)continue;const el=document.createElement(tag);el.textContent=txt;el.className=cls;box.append(el);}$('results').append(box);reportText+=`\n${r.label}: ${r.status}\n${r.evidence}\n${r.detail}\n`;}reportText+='\nPartial rule-based screening. Not eligibility confirmation.';$('report').hidden=false;$('report').scrollIntoView({behavior:'smooth'});};
$('reset').onclick=()=>{for(const id of ['source','doc','company','turnover','years','certs'])$(id).value='';$('report').hidden=true;reportText='';$('results').replaceChildren();};$('print').onclick=()=>window.print();$('save').onclick=()=>{const u=URL.createObjectURL(new Blob([reportText],{type:'text/plain'}));const a=document.createElement('a');a.href=u;a.download='bidpilot-report.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
