'use strict';
const videos={
 "java": [
  [
   "9CVcmxYWm5U",
   "Java String Comparison Tutorial (Equals vs == in Java)"
  ]
 ],
 "python": [
  [
   "zBEwm_IBVxI",
   "How to Copy Python Lists Safely (Visually Explained) | Shallow Copy vs Deepcopy | #Python Course 29"
  ]
 ],
 "js": [
  [
   "LYF4FeJyccc",
   "JavaScript ARRAYS Course (Basic-Intermediate)"
  ]
 ],
 "ts": [
  [
   "-pRUnmZqPQI",
   "#32: Type Safety with Typeof Guards: Understanding Type Narrowing in TypeScript"
  ]
 ],
 "csharp": [
  [
   "-bn4e5xUEeM",
   "Working with Null in .NET 6 and C# 10"
  ]
 ],
 "cpp": [
  [
   "iNuTwvD6ciI",
   "Object Lifetime in C++ (Stack/Scope Lifetimes)"
  ]
 ],
 "go": [
  [
   "D37pvHk3jts",
   "Learn Error Handling in Go Now! (with Real Examples!)"
  ]
 ],
 "linux": [
  [
   "QFA0VKrQ3zk",
   "Linux - Absolute and Relative Paths"
  ]
 ],
 "aws": [
  [
   "tfU0JEZjcsg",
   "AWS S3 Tutorial For Beginners"
  ]
 ],
 "sql": [
  [
   "0OQJDd3QqQM",
   "SQL JOINS Tutorial for beginners | Practice SQL Queries using JOINS - Part 1"
  ]
 ],
 "react": [
  [
   "6rdD4itgDVk",
   "You shouldn't use useEffect."
  ]
 ],
 "spring": [
  [
   "t_06q5iR8VU",
   "Spring Boot : IOC & Dependency Injection | Code your 1st Spring Boot project | Spring core"
  ]
 ],
 "git": [
  [
   "Wl0NfWYrvlY",
   "Intro to git add -p (patch mode) tutorial"
  ]
 ],
 "docker": [
  [
   "pg19Z8LL06w",
   "Docker Crash Course for Absolute Beginners [NEW]"
  ]
 ],
 "qa": [
  [
   "DpDgaGP-jsQ",
   "Software Testing Tutorial #35 - Boundary Value Analysis in Testing"
  ]
 ],
 "design": [
  [
   "ZbrrQeD_xZI",
   "Caching in System Design: Redis, Cache-Aside, TTL + Live Demo"
  ]
 ],
 "dsa": [
  [
   "0IAPZzGSbME&list=PLAXnLdrLnQpRcveZTtD644gM9uzYqJCwr",
   "Abdul Bari · Introduction to Algorithms"
  ],
  [
   "pcKY4hjDrxk",
   "Abdul Bari · BFS and DFS"
  ]
 ],
 "salesforce": [
  [
   "athSDC4PRI4&list=PLFe2L4qdtVpZzq2hkU-qMIUU2T5dvEQmI",
   "Tech Journey With Ankit · Apex Trigger Bootcamp"
  ],
  [
   "-FfM4dO-3hE",
   "Mock Interviews with Ankit Jain · Trigger scenarios"
  ]
 ]
};
const workshop={
java:['Comparing two strings','Do two new String("cat") objects pass ==?','Do alag objects par “cat” likha hai. == address jaisi identity check karta hai. Text match karna hai toh equals lagao.','दो अलग वस्तुओं पर एक ही नाम लिखा है। == जाँचता है कि वस्तु एक ही है या नहीं। लिखे हुए शब्दों को equals से मिलाएँ।','दोन वेगळ्या वस्तूंवर एकच नाव आहे. == दोन्ही संदर्भ एकाच वस्तूकडे जातात का हे तपासतो. मजकूर तपासायला equals वापरा.','No. Each new expression creates a distinct object. equals compares the characters. Interned literals can hide this bug.'],
python:['Two names, one list','a = [1], b = a. What does a contain after b.append(2)?','Ek notebook par do name tags hain. b se likhoge toh a se bhi dikhega. Outer list alag chahiye toh a.copy() karo.','एक ही कॉपी पर दो नाम हैं। b से लिखी बात a से भी दिखेगी। अलग सूची के लिए a.copy() लें।','एकाच वहीवर दोन नावे आहेत. b मधून लिहिलेलं a मधूनही दिसेल. वेगळी यादी हवी तर a.copy() वापरा.','[1, 2]. Assignment shares the list. A shallow copy separates the outer list but still shares nested objects.'],
js:['What const protects','Will const cart = [] allow cart.push(7)?','Label fix hai, dabbe ka samaan nahi. push dabbe ke andar item daalta hai. cart = [] poora dabba badalta hai.','लेबल स्थिर है। डिब्बे में सामान रख सकते हैं। push सामान जोड़ता है और cart = [] डिब्बा बदलने की कोशिश करता है।','लेबल ठरलेलं आहे. डब्यात वस्तू ठेवता येतात. push वस्तू टाकतो तर cart = [] डबा बदलू पाहतो.','Yes. push mutates the array. Reassigning cart would throw.'],
ts:['Trust a checked value','Does value as string make a number safe to trim?','Sirf label badalne se number text nahi banta. Pehle typeof check karo, phir trim chalao.','नाम बदलने से संख्या शब्द नहीं बनती। पहले typeof से जाँचें, फिर trim चलाएँ।','नाव बदलल्याने अंक मजकूर होत नाही. आधी typeof तपासा, मग trim वापरा.','No. The assertion disappears at runtime. Guard with typeof value === "string" before calling trim.'],
csharp:['Missing or zero?','Should a missing score count as zero in an average?','Absent aur zero marks alag hain. int? mein null rakho. Average se pehle decide karo kaun count hoga.','अनुपस्थिति और शून्य अंक अलग हैं। int? में null रखें। औसत से पहले तय करें किसे गिनना है।','गैरहजेरी आणि शून्य गुण वेगळे आहेत. int? मध्ये null ठेवा. सरासरीपूर्वी कोणाला मोजायचं ते ठरवा.','Only if the policy requires it. With 80 and null, ignoring the missing mark gives 80. Replacing it with zero gives 40.'],
cpp:['Lifetime of a local string','Can the caller use a pointer to the characters of a destroyed local string?','Function khatam hote hi local string destroy hoti hai. Uska pointer bacha bhi rahe toh data valid nahi hai. Value return karo.','फ़ंक्शन समाप्त होते ही स्थानीय स्ट्रिंग नष्ट होती है। उसका पता बचा रह सकता है, डेटा वैध नहीं रहता। मान लौटाएँ।','फंक्शन संपताच स्थानिक स्ट्रिंग नष्ट होते. पत्ता उरला तरी डेटा वैध राहत नाही. मूल्य परत द्या.','No. Dereferencing the dangling pointer can cause undefined behavior. Return an owning string by value.'],
go:['Partial reads','Read returns three bytes and an error. Which comes first?','Pehle n dekho. Teen bytes mil chuke hain. Unhe process karke error handle karo, warna last chunk kho sakta hai.','पहले n देखें। तीन बाइट मिल चुके हैं। उन्हें पढ़कर त्रुटि सँभालें, वरना आखिरी हिस्सा खो सकता है।','आधी n तपासा. तीन बाइट मिळाले आहेत. ते वाचून मग त्रुटी हाताळा, नाहीतर शेवटचा भाग सुटेल.','For io.Reader, process the n valid bytes first, then handle the error. Other APIs may define a different contract.'],
linux:['Where did the file go?','Why does ./data work in a terminal and fail in a scheduled job?','Dot ka matlab current directory hai. Job ka starting folder check karo. Script ka folder automatically select nahi hota.','बिंदु का अर्थ मौजूदा फ़ोल्डर है। काम कहाँ से शुरू हुआ, जाँचें। स्क्रिप्ट का फ़ोल्डर अपने आप नहीं चुना जाता।','बिंदू म्हणजे सध्याची डिरेक्टरी. काम कोणत्या फोल्डरमधून सुरू झालं ते पाहा. स्क्रिप्टचा फोल्डर आपोआप निवडला जात नाही.','Compare pwd and permissions under both users. Set the working directory explicitly or resolve a configured absolute path.'],
aws:['Finding an S3 image','Is photo.png enough to identify shop/photo.png in S3?','Bucket ko almari samjho. Poora key shop/photo.png chahiye. Sirf file name se doosri image mil sakti hai.','बकेट को अलमारी समझें। पूरी कुंजी shop/photo.png चाहिए। सिर्फ़ फ़ाइल नाम से दूसरी तस्वीर मिल सकती है।','बकेट म्हणजे कपाट समजा. पूर्ण किल्ली shop/photo.png लागते. फक्त नावाने दुसरे चित्र मिळू शकते.','No. Keep the bucket and full key. Add a version ID when an exact historical version matters.'],
dsa:['Catch the first repeat','A scanner reads 4, 6, 4, 9. When can it stop?','Gate par ek register rakho. Pehla 4 likho, phir 6. Agla 4 pehle se hai, toh yahin ruk jao. Pehle check karo, phir add. Ulta karoge toh har naya number duplicate lagega.','दरवाज़े पर एक रजिस्टर रखें। पहले 4 और फिर 6 लिखें। अगला 4 पहले से है, इसलिए यहीं रुकें। लिखने से पहले जाँचें, वरना हर नया अंक दोहराया हुआ लगेगा।','दाराजवळ नोंदवही ठेवा. आधी 4 मग 6 लिहा. पुढचा 4 आधीच आहे, म्हणून इथे थांबा. लिहिण्याआधी तपासा, नाहीतर प्रत्येक नवा अंक आधीच दिसेल.','At position three. Before each lookup the set contains exactly the earlier values. That invariant proves the first hit is the first repeat encountered. Expected O(n) time and O(n) extra space in the worst case for storage.'],
sql:['Keep customers without orders','A has two orders and B has none. How many rows after a LEFT JOIN from customers?','A ki do matching entries banti hain. B bhi rahega, bas order fields NULL honge. COUNT(*) aur COUNT(order_id) ka farq dekho.','A की दो पंक्तियाँ बनेंगी। B भी रहेगा, लेकिन उसके ऑर्डर वाले खाने NULL होंगे। COUNT(*) और COUNT(order_id) का अंतर देखें।','A च्या दोन ओळी बनतील. B राहील पण त्याचे ऑर्डरचे रकाने NULL असतील. COUNT(*) आणि COUNT(order_id) यातील फरक पाहा.','Three. Grouped by B, COUNT(*) gives one but COUNT(orders.id) gives zero because it skips nulls.'],
react:['Filtering a list','Do we need separate state for search results from an in-memory list?','Search text aur list already hain. Render mein filter karo. Doosri copy store karoge toh har edit par sync karni padegi.','खोज के शब्द और सूची पहले से हैं। रेंडर के समय छाँटें। दूसरी प्रति रखेंगे तो हर बदलाव पर उसे भी बदलना होगा।','शोधाचा मजकूर व यादी तयार आहेत. रेंडर करतानाच गाळा. वेगळी प्रत ठेवली तर प्रत्येक बदलानंतर तीही बदलावी लागेल.','Usually no. Derive the result during render. Consider memoization only when measurement shows the calculation is expensive.'],
spring:['A replaceable service','How can a controller test avoid calling a real payment provider?','Controller ko service banane mat do. Constructor se service do. Test mein usi jagah fake service laga sakte ho.','कंट्रोलर के अंदर सेवा बनाने की जगह उसे कंस्ट्रक्टर से दें। परीक्षण में उसी स्थान पर नकली सेवा दे सकते हैं।','कंट्रोलरमध्ये सेवा तयार करण्याऐवजी कन्स्ट्रक्टरमधून द्या. चाचणीत तिथेच बनावट सेवा देता येते.','Pass a fake implementation through the constructor. Test the controller decision separately from the integration contract.'],
salesforce:['One trigger, 200 records','An import inserts 200 Accounts. Only 30 have a blank Region. How many extra updates do you need?','Save se pehle form abhi editable hai. Trigger.new ke har Account ko dekho. Sirf khaali Region bharo. Baaki 170 ko chhod do. Salesforce isi save mein values likh dega.','सहेजने से पहले फ़ॉर्म बदल सकते हैं। Trigger.new के हर खाते की जाँच करें। सिर्फ़ खाली क्षेत्र भरें। बाकी 170 खातों को छोड़ दें। वही सेव बदलाव लिख देगा।','जतन करण्याआधी फॉर्म बदलता येतो. Trigger.new मधले प्रत्येक खाते तपासा. फक्त रिकामे क्षेत्र भरा. उरलेली 170 खाती तशीच ठेवा. त्याच वेळी बदल जतन होतील.','Zero extra DML statements. In before insert, loop over Trigger.new and set defaults on just the 30 missing values. After insert the context records are read-only. Test all populated, all blank and mixed batches.'],
git:['One file, two changes','How do you commit only the bug fix and leave unrelated formatting out?','File ko poora stage mat karo. git add -p se sirf fix chuno. git diff --cached se check karo kya commit hoga.','पूरी फ़ाइल के बजाय git add -p से सिर्फ़ सुधार चुनें। git diff --cached से देखें कि क्या जमा होगा।','पूर्ण फाइलऐवजी git add -p वापरून फक्त दुरुस्ती निवडा. git diff --cached ने काय जाईल ते तपासा.','Stage the intended hunks with git add -p. Split overlapping hunks if possible and review the staged diff before committing.'],
docker:['Two containers, one image','Does a file created inside one container automatically appear in its sibling?','Image ek template hai. Dono containers ki apni writable layer hai. File share karni hai toh common volume mount karo.','इमेज एक नमूना है। दोनों कंटेनर अलग परत पर लिखते हैं। फ़ाइल साझा करने के लिए एक ही वॉल्यूम जोड़ें।','इमेज एक नमुना आहे. दोन्ही कंटेनर वेगवेगळ्या थरांवर लिहितात. फाइल वाटण्यासाठी एकच व्हॉल्यूम जोडा.','No. Each has an isolated writable layer. A shared mount can expose the same file to both.'],
qa:['Test both edges','A form accepts integers from 1 through 9. Which four inputs test just inside and outside?','Dono kinaaron par khade ho. Pehle 1 aur uske bahar 0. Phir 9 aur uske bahar 10. Har test ka expected result likho.','दोनों सिरों को देखें। पहले 1 और उसके बाहर 0। फिर 9 और उसके बाहर 10। हर जाँच का अपेक्षित नतीजा लिखें।','दोन्ही टोके पाहा. आधी 1 व त्याबाहेर 0. मग 9 व त्याबाहेर 10. प्रत्येक चाचणीचा अपेक्षित निकाल लिहा.','Reject 0, accept 1, accept 9, reject 10. These checks expose common inclusive versus exclusive comparison errors.'],
design:['A stale product price','A price changed in the database. Why can a customer still see the old price?','Cache ko purani photocopy samjho. Database badla par copy nahi badli. Update ke baad copy hatao aur checkout par asli price dobara padho.','कैश पुरानी फ़ोटोकॉपी है। मूल दाम बदला, प्रति पुरानी रही। बदलाव के बाद प्रति हटाएँ और भुगतान से पहले असली दाम दोबारा जाँचें।','कॅश म्हणजे जुनी छायाप्रत. मूळ किंमत बदलली तरी प्रत जुनी राहिली. बदलानंतर प्रत काढा आणि पैसे घेताना मूळ किंमत पुन्हा तपासा.','A cache hit can return stale data. Invalidate after a successful write, bound staleness with expiry and revalidate against the authoritative price at checkout.']
};
const traceCases={
 dsa:[
 ['4 → {}','6 → {4}','4 → {4,6}','Stop at 3'],
 ['A → B,C','B → D','C → D','D once'],
 ['4,9,1','Min = 1','6 > 1','4,6,9']
 ],
 salesforce:[
 ['200 inputs','30 blank','170 kept','0 updates'],
 ['A changed','B same','Query A','Update list'],
 ['Send X','Timeout','Retry X','One order']
 ]
};
const traceNotes={
 dsa:[
 ['Start with an empty set. Look up 4 before adding it.','6 is new too. Insert it alongside 4.','4 is already present. The set still describes only earlier scans.','Return 4. You never need to inspect 9.'],
 ['Enqueue B and C at distance one. Mark both seen.','Take B first. Mark D seen at distance two and enqueue it.','C also reaches D. Its seen flag prevents a second enqueue.','The first path to D uses two edges. Weighted costs would require a different argument.'],
 ['Keep the first three values in a min-heap.','The root is the weakest value in the current top three.','Discard 1 and insert 6 because it beats the cutoff.','These are the winners in sorted order. The heap itself need not be sorted.']
 ],
 salesforce:[
 ['Before insert, inspect every incoming Account in Trigger.new.','Only 30 records need a default. Set the field directly.','Leave every supplied value intact, including non-default choices.','The original insert persists the changes. An update inside the loop is unnecessary.'],
 ['Compare the new tier with Trigger.oldMap for Account A. Save its ID.','Skip B because its tier is unchanged. Exit if the set is empty.','Run a single Contact query outside the loop for the changed IDs.','Collect modified contacts and issue one update if needed. Check row limits for large fan-outs.'],
 ['Persist an operation ID before attempting delivery.','A timeout alone cannot tell us whether the remote system committed.','Retry with the same key only when the receiver enforces idempotency.','Reconcile against the original receipt. A new business operation gets a new key.']
 ]
};
let guideLang=1;
try{const pref=localStorage.getItem('prep-guide-language');if(['0','1','2','3'].includes(pref))guideLang=Number(pref)}catch{}
function studyGuide(){
 const [title,question,...content]=workshop[id],g=guideLang;
 const lang=['en','hi-Latn','hi','mr'][g],topicName=find(id)[2];
 const intro=['Predict the result, then explain why. Watch the video if you get stuck.','Pehle khud jawab socho. Phir steps samjho aur interview mein English mein bolkar dekho.','पहले खुद जवाब सोचें। फिर कदम समझें और अंग्रेज़ी में बोलकर देखें।','आधी स्वतः उत्तर ठरवा. मग पायऱ्या समजून घ्या आणि इंग्रजीत बोलून पाहा.'][g];
 const model=content[3], explanation=g?content[g-1]:lessons[id][0][3];
 const trace=traceCases[id]?.[level]||lessons[id][level].slice(0,3);
 const text=traceNotes[id]?.[level];
 view(`<div class="narrow"><div class="tag">Study guide · ${topicName}</div><h1>${title}</h1>
 <div class="row"><label>Topic <select id="guideTopic">${catalog.map(([key,,name])=>`<option value="${key}" ${key===id?'selected':''}>${name}</option>`).join('')}</select></label>
 <label>Explanation <select id="language">${['English','Hinglish','हिन्दी','मराठी'].map((name,i)=>`<option value="${i}" ${g===i?'selected':''}>${name}</option>`).join('')}</select></label></div>
 <p lang="${lang}">${intro}</p>
 <section class="lecture"><div class="tag">01 · Think first</div><h2>${esc(question)}</h2>
 <details id="explain"><summary>${['Explain it','Samjhao','समझें','समजून घ्या'][g]}</summary><p class="lessonText" id="spokenGuide" lang="${lang}">${esc(explanation)}</p><button class="primary" id="readGuide">Listen</button> <small id="audioStatus" role="status"></small></details></section>
 <div class="guideGrid"><section class="box"><div class="tag">02 · Watch</div><h3>Video tutorials</h3>
 ${videos[id].map(([v,name])=>`<p><a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v=${esc(v)}">▶ ${esc(name)} ↗</a></p>`).join('')}
 <small>Opens YouTube. Videos play in the creator’s language.</small></section>
 <section class="box"><div class="tag">03 · Interview answer</div><h3>Say it in English</h3><p>${esc(model)}</p><a href="#english">Practise speaking →</a></section></div>
 <section class="box"><div class="bar"><h2>04 · Work through a case</h2>${levelSelect()}</div>
 <div class="walk">${trace.map(s=>'<span>'+esc(s)+'</span>').join('')}</div>
 <p id="traceText" aria-live="polite"></p>
 ${text?'<div class="row"><button id="backStep">Previous</button><button class="primary" id="step">Next step →</button></div>':''}
 <h3>What would you change?</h3><p>${esc(lessons[id][level][4])}</p>${text?'<details><summary>View the worked example</summary><p>'+esc(lessons[id][level][3])+'</p></details>':''}</section>
 <div class="row"><a class="btn" href="#notes">Review notes</a><button class="primary" id="tryQuiz">Take the quiz →</button><a href="#oral">Rehearse an answer</a></div></div>`);
 $('guideTopic').onchange=e=>location.hash='guide/'+e.target.value;
 $('language').onchange=e=>{guideLang=+e.target.value;try{localStorage.setItem('prep-guide-language',String(guideLang))}catch{}studyGuide();$('explain').open=true};
 $('readGuide').onclick=()=>{
  const out=$('audioStatus'),s=window.speechSynthesis;
  if(!s||!window.SpeechSynthesisUtterance){out.textContent='Speech unavailable on this device.';return}
  silence();const speech=new SpeechSynthesisUtterance(explanation);
  speech.lang=['en-IN','en-IN','hi-IN','mr-IN'][g];speech.rate=.88;
  const voice=s.getVoices().find(v=>v.localService&&v.lang.replace('_','-')===speech.lang);
  if(voice)speech.voice=voice;
  out.textContent='Preparing…';speech.onstart=()=>out.textContent='Playing';speech.onend=()=>out.textContent='Your turn';speech.onerror=()=>out.textContent='Check your device voice settings.';s.speak(speech)
 };
 $('level').onchange=e=>{level=+e.target.value;studyGuide();$('level').focus()};
 $('tryQuiz').onclick=()=>start([id],false);
 if(text){
  let i=0;
  function show(){main.querySelectorAll('.walk span').forEach((el,j)=>el.classList.toggle('active',i===j));$('traceText').textContent=text[i];$('backStep').disabled=!i;$('step').textContent=i===text.length-1?'Restart':'Next step →'}
  $('step').onclick=()=>{i=(i+1)%text.length;show()};$('backStep').onclick=()=>{i--;show()};show()
 }else $('traceText').textContent=lessons[id][level][3];
}
