const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const src=fs.readFileSync('site/app/index.html','utf8').split('<script>')[1].split('function calculate()')[0];
const {calc,label}=vm.runInNewContext(src+';({calc,label:(i,x,j)=>{tool=i;return display(calc(i,x)[j],j)}})',{URLSearchParams,navigator:{language:'en-US'},location:{hash:''},document:{addEventListener(){}}});
const eq=(i,x,j,y)=>assert.equal(calc(i,x)[j],y);
test('U01 COD exact zero at 90% RTO is feasible',()=>eq(0,[10,0,1,0,90,0,0,0,0,0],0,0));
test('U02 COD all returns keep no sales and deduct expenses',()=>eq(0,[10,0,1,2,0,100,0,3,4,0],2,-10));
test('U03 COD displayed spend cap cannot exceed 0.006',()=>assert.match(label(0,[.01,0,0,0,40,0,0,0,0,0],0),/0\.00$/));
test('U04 zero selling costs require input',()=>eq(1,[0,0,0,0,0],0,NaN));
test('U05 fee and margin sum exactly to 100',()=>eq(1,[12,0,0,33.33,66.67],0,NaN));
test('U06 zero revenue gives undefined ROAS margin',()=>eq(2,[0,10,2],4,NaN));
test('U07 loss before ads has no positive budget',()=>eq(2,[1,2,3],2,NaN));
test('U08 ROAS spend cap rounds down',()=>assert.match(label(2,[10,9.994,1],2),/0\.00$/));
test('U09 break-even exact contribution has no negative zero',()=>assert.doesNotMatch(label(3,[.07,.03,.02,7],2),/-/));
test('U10 zero overhead needs zero units',()=>eq(3,[0,10,10,1],0,0));
test('U11 full discount cannot match positive profit',()=>eq(4,[20,100,10,1],3,NaN));
test('U12 zero discount keeps same volume',()=>eq(4,[12.01,0,12,17],3,17));
test('U13 stock at threshold requires reorder',()=>eq(5,[1.2,5,4,10],3,1));
test('U14 stock one above threshold waits',()=>eq(5,[1.2,5,4,11],3,0));
test('U15 101 RTO values with mathematically zero earnings',()=>{
 for(let i=0;i<=100;i++)eq(0,[100,0,100-i,0,i,0,0,0,0,0],0,0)
});
