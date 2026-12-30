/* a galinha quadro a quadro, com relógio de mentira */
import {chromium} from '/opt/npm-tools/node_modules/playwright/index.mjs';import {sobe} from './servidor.mjs';sobe(8151);const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1200,height:900}});p.on('pageerror',e=>console.log('ERRO',e.stack.slice(0,400)));
await p.addInitScript(()=>{self.SERVIDORES=[];self.SEM_SW=1;self.T0=1000;performance.now=()=>T0;self.FILA=[];self.requestAnimationFrame=f=>FILA.push(f);self.anda=ms=>{for(let i=0;i<ms;i+=33.34){T0+=33.34;const l=FILA;FILA=[];l.forEach(f=>f(T0))}}});
await p.goto('http://localhost:8151/');await p.waitForFunction(()=>self.B3);
const ts=(process.argv[2]||'.15,.45,.75,.95,1.2,1.45,1.55,1.8,2.1,2.3,2.67,2.8,3.7,4.1,4.3,4.5,4.9,5.3').split(',').map(Number),modo=process.argv[3]||'foto',tp=process.argv[4]||'galinha';
const r=await p.evaluate(({ts,modo,tp})=>{document.body.innerHTML='<div style="position:fixed;inset:0;background:#fff;z-index:99;display:grid;place-items:center"><canvas id=k style="width:420px;height:420px"></canvas></div>';const k=document.querySelector('#k'),ev=[];let c;
 if(modo=='foto')c=B3.naFoto(tp,k,{x:90,y:130,w:240,h:220},n=>ev.push(n+'@'+((T0-1033)/1000).toFixed(2)),0);else{c=B3.grupo(k,{mesa:1});const f=()=>Caras.avulso(['gente','bichos','monstros'][Math.random()*3|0]);c.poe([0,1,2].map(i=>({id:'l'+i,cod:f(i*7+3),carta:modo=='carta'?f(i+50):null,q:24,baix:3,vez:i==1})))}
 c.vis=true;for(let i=0;i<3;i++)anda(33);if(modo!='foto'){anda(1600);c.joga('l0','l1',tp)}
 const ini=modo=='foto'?0:.26;let now=modo=='foto'?.07:0;const W=document.createElement('canvas');const n=Math.ceil(ts.length/3);W.width=n*300;W.height=900;const x=W.getContext('2d');x.fillStyle='#9fd3ff';x.fillRect(0,0,W.width,900);
 ts.forEach((t,i)=>{anda(Math.max(1,(t+ini-now)*1000));now=t+ini;const X=i%n*300,Y=(i/n|0)*300;if(modo=='foto'){x.fillStyle='#fff';x.fillRect(X+64,Y+93,172,157);x.fillStyle='#e9b';x.fillRect(X+70,Y+99,160,145)}x.drawImage(k,X,Y,300,300);x.fillStyle='#000';x.font='18px sans-serif';x.fillText(t,X+6,Y+20)});
 anda(5000);return{u:W.toDataURL('image/jpeg',.9),ev,sobra:c.extra.length,obj:c.s.children.length}},{ts,modo,tp});
(await import('fs')).writeFileSync(`/tmp/gal-${tp}-${modo}.jpg`,Buffer.from(r.u.split(',')[1],'base64'));console.log(tp,modo,r.ev.join(' '),'sobras',r.sobra,'objetos',r.obj);await b.close();process.exit()
