import { chromium } from 'playwright';const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const [,,O='/tmp/tr',W=390,H=844]=process.argv;const p=await b.newPage({viewport:{width:+W,height:+H},locale:'pt-BR'});p.setDefaultTimeout(120000);p.on('pageerror',e=>console.log('ERRO',e.message,(e.stack||'').split('\n').slice(1,3).join('|')));
await p.addInitScript(()=>{localStorage.setItem('escorrega.jogadas','9');localStorage.setItem('escorrega.boas','1')});
await p.goto('http://127.0.0.1:8140/?visual=2');await p.waitForFunction(()=>window.__teste);await p.waitForTimeout(5000);await p.evaluate(()=>__teste.passo(.5));await p.screenshot({path:O+'0.jpg',type:'jpeg',quality:80});
await p.evaluate(()=>document.querySelector('#itrem').click());await p.waitForTimeout(7000);
// piloto: vai atrás de quem espera e, com 4 ou mais, da estação
await p.evaluate(()=>{window.pil=(n,ate)=>{const T=__teste,J=T.J,S=()=>T.trem.S;let k=0;while(k++<n&&J.modo==='jogo'&&!ate?.()){const l=[J.i,J.i+1].flatMap(i=>S().est[i]||[]).filter(q=>!q.ok&&q.s>J.S&&q.s-J.S<60);const a=l.find(q=>q.est?S().q.length>=(window.min||4):S().q.length<5);let u=a?a.u:0;J.invul=window.imune?Math.max(J.invul,.05):J.invul;J.alvo=null;J.u+=Math.max(-.14,Math.min(.14,u-J.u));J.vu=0;T.passo2()}return [S().pts,S().q.length,Math.round(J.S),J.modo]}});
let n=1;const f=async()=>{await p.evaluate(()=>__teste.passo(.001));await p.waitForTimeout(300);await p.screenshot({path:`${O}${n++}.jpg`,type:'jpeg',quality:80})};
await p.evaluate(()=>{window.imune=1});console.log(await p.evaluate(()=>pil(3000,()=>{const q=(__teste.trem.S.est[0]||[])[0];return q&&q.s-__teste.J.S<22})));await f();
console.log(await p.evaluate(()=>pil(9000,()=>__teste.trem.S.q.length>=3)));await p.evaluate(()=>pil(40));await f();
await p.evaluate(()=>{const J=__teste.J;for(let i=0;i<50;i++){J.u=Math.sin(i/9)*3.4;J.vu=Math.cos(i/9)*22;__teste.passo2()}});await f();
console.log(await p.evaluate(()=>pil(9000,()=>{const T=__teste,S=T.trem.S,l=[T.J.i,T.J.i+1].flatMap(i=>S.est[i]||[]).find(q=>q.est&&!q.ok&&q.s>T.J.S);return S.q.length>=4&&l&&l.s-T.J.S<20})));await f();
console.log(await p.evaluate(()=>pil(200,()=>__teste.trem.S.q.length===0)));await p.evaluate(()=>{for(let i=0;i<8;i++)__teste.passo2()});await f();
await p.evaluate(()=>{window.imune=0});console.log('sem proteção',await p.evaluate(()=>pil(30000)));await p.evaluate(()=>{for(let i=0;i<120;i++)__teste.passo2()});await p.waitForTimeout(1600);await f();
console.log(await p.evaluate(()=>[document.querySelector('#fim h2').textContent,document.querySelector('#fim .s').textContent,[...document.querySelectorAll('#fim button')].filter(b=>b.offsetParent).map(b=>b.textContent).join('|')]));
await b.close();process.exit()
