const assert=require('node:assert/strict'),fs=require('fs'),vm=require('node:vm');
const web=fs.readFileSync('site/calc.js','utf8');
const app=fs.readFileSync('site/app/index.html','utf8');
assert.equal(web.slice(web.indexOf('function scaled'),web.indexOf('function calculate')),app.slice(app.indexOf('function scaled'),app.indexOf('function calc(')));
for(const [language,expect] of Object.entries({'en-IN':'INR','en-GB':'GBP','en-US':'USD','pt-BR':'BRL','de-DE':'EUR','en-KE':'KES','ja-JP':'JPY','ar-AE':'AED','en-NG':'NGN','en-ZA':'ZAR','en':'USD'})){
const src=fs.readFileSync('site/app/index.html','utf8').split('<script>')[1].split('function calculate()')[0];
vm.runInNewContext(src+`
assert.equal(unit,expect)
const keys=new Set()
for(const c of codes){
 rememberCurrency(c);money=currencyFormat()
 for(hi of [false,true]){
  for(tool=0;tool<6;tool++){
   let x=calc(tool,spec.START[tool])
   assert.equal(x.length,spec.LABELS[tool].length)
   assert(x.map(display).every(v=>v&&!/NaN|undefined/.test(v)))
   keys.add(valuesKey())
  }
 }
}
assert.equal(keys.size,6*codes.length)
assert.equal(calc(4,[2000,15,600,100])[0],1700)
assert.equal(calc(5,[4,5,1,21])[3],1)
assert(Number.isNaN(calc(1,[1,2,3,50,50])[0]))
assert(Number.isNaN(calc(2,[100,60,0])[0]))
assert(Number.isNaN(calc(3,[100,10,10,20])[0]))
if(language==='en'){
 for(const [i,n] of [246.325,800,5,150,850,104].entries())assert(Math.abs(calc(i,spec.START[i])[0]-n)<1e-7)
 assert.equal(calc(3,[.07,.03,.02,7])[0],7)
 assert.equal(calc(4,[1000,15,600,100])[3],160)
 assert.equal(calc(5,[.14,100,0,14])[0],14)
 assert.equal(calc(5,[.14001,100,0,14])[0],15)
 for(const [currency,expected] of [['JPY',21],['USD',20.64],['BHD',20.635]]){
  rememberCurrency(currency);money=currencyFormat()
  assert.equal(calc(1,[13,0,0,12,25])[0],expected)
  const factor=10**money.resolvedOptions().maximumFractionDigits
  for(let cents=1;cents<=1000;cents++){
   const price=calc(1,[cents/100,0,0,12,25])[0]
   const ticks=Math.round(price*factor)
   assert(ticks*63>=cents*factor && (ticks-1)*63<cents*factor)
  }
 }
 console.log(codes.length,'currencies, 11 locales, 2 languages, 6 tools and 3000 minimum-price cases passed')
}
`,{assert,language,expect,URLSearchParams,navigator:{language},location:{hash:''},document:{addEventListener(){}},console})
}
