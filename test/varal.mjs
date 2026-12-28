import { chromium } from 'playwright';const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const [,,O='/tmp/vn',W=390,H=844,N=0,at='']=process.argv;const p=await b.newPage({viewport:{width:+W,height:+H},locale:'pt-BR'});p.setDefaultTimeout(120000);p.on('pageerror',e=>console.log('ERRO',e.message,(e.stack||'').split('\n').slice(1,3).join('|')));p.on('console',m=>/error|shader|NaN/i.test(m.text())&&!/404|supabase|ERR_|parallel/.test(m.text())&&console.log(m.text().slice(0,500)));
await p.addInitScript(n=>{localStorage.setItem('escorrega.jogadas','9');localStorage.setItem('escorrega.boas','1');localStorage.setItem('escorrega.moedas','3000');localStorage.setItem('escorrega.varal2',JSON.stringify({pod:[2,1,0,1],mi:n,varal:n*3,lencol:n*3,bacia:n*3,cofre:n*2,lugar:n,conchas:n?320:0,n:n?9:0,rec:[0,0,0,0,0,0,0,0,0].map((v,i)=>i==n?150:0)}))},+N);
await p.goto('http://127.0.0.1:8140/?visual=2');await p.waitForFunction(()=>window.__teste,null,{timeout:60000});await p.waitForTimeout(3500);
await p.evaluate(()=>document.querySelector('#ivar').click());await p.waitForTimeout(3500);let n=0;const f=async()=>{await p.evaluate(()=>__teste.passo(.001));await p.waitForTimeout(250);await p.screenshot({path:`${O}${n++}.jpg`,type:'jpeg',quality:80})};
await p.evaluate(()=>__teste.passo(1));await f();
await p.evaluate(()=>{const v=__teste.varal;v.aperta();for(let i=0;i<84;i++)__teste.passo2();});await f();
await p.evaluate(()=>{const v=__teste.varal;v.lanca();for(let i=0;i<26;i++)__teste.passo2()});await f();
await p.evaluate(()=>{const v=__teste.varal;let k=0;v.S.seg=1;while(v.S.vy>-1&&k++<300)__teste.passo2();for(let i=0;i<30;i++)__teste.passo2()});await f();
await p.evaluate(()=>{const v=__teste.varal;let k=0;v.S.seg=0;while(!v.S.agua&&k++<400)__teste.passo2();for(let i=0;i<25;i++)__teste.passo2()});await f();
for(const q of (at||'0.5,0.93').split(',')){await p.evaluate(q=>{const v=__teste.varal,S=v.S;const L=[360,580,820,1250,1650,2100,2600,3200,3000][S.n];S.modo='voo';S.s=L*q-60;S.v=34;S.y=9;S.vy=1;S.pano=1;S.seg=1;S.agua=0;for(let i=0;i<45;i++)__teste.passo2()},+q);await f()}
if(+N<8){await p.evaluate(()=>{const v=__teste.varal,S=v.S;let k=0;while(S.modo!=='ganhou'&&k++<600){S.v=Math.max(S.v,20);__teste.passo2()}});await p.waitForTimeout(900);await f();await p.evaluate(()=>document.querySelector('#varal .carta .go')?.click());await p.waitForTimeout(900);await p.evaluate(()=>__teste.passo(1.2));await f()}
await b.close();process.exit()
