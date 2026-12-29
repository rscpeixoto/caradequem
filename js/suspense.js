/* Músicas de suspense e sustos, compostas para o jogo e geradas na hora, sem arquivo.
   pensa: a resposta saiu e todo mundo está desconfiando · palpite: alguém vai arriscar um nome */
let TEMA='alegre',gT=null;
function temaAgora(){const L=SL,S=L?.S;if(!S)return'alegre';if(L.cenaP)return L.cenaP;if(L.vista!='jogo')return'alegre';if(S.fase=='baixa')return'pensa';if(S.fim||S.fase!='vez')return'alegre';if(S.asker==L.eu?(L.modo=='palpite'||L.modo=='lupa'&&L.antes=='palpite'):L.devs[S.asker]?.pa)return'palpite';return S.hist.some(h=>h.t=='perg')?'pensa':'alegre'}
/* cada tema entra num canal próprio, para o anterior sumir de vez quando muda */
function canalTema(){if(gT){const v=gT;v.gain.setTargetAtTime(0,AC.currentTime,.12);setTimeout(()=>v.disconnect(),3500)}gT=AC.createGain();gT.gain.value=1;gT.connect(gM)}
/* nota com filtro e ataque: serve de corda, sopro, piano abafado e coração */
function corda(f,t,d,v,o={}){try{const a=AC.currentTime+t,n=(o.para||gT).context?AC.createGain():null,q=AC.createBiquadFilter(),at=o.at??.01;q.type='lowpass';q.frequency.setValueAtTime(o.fc||1200,a);if(o.fc2)q.frequency.exponentialRampToValueAtTime(o.fc2,a+d);n.gain.setValueAtTime(.0001,a);n.gain.exponentialRampToValueAtTime(v,a+at);if(o.seg)n.gain.setValueAtTime(v,a+d*o.seg);n.gain.exponentialRampToValueAtTime(.0004,a+d);q.connect(n).connect(o.para||gT);for(const x of o.des||[0]){const c=AC.createOscillator();c.type=o.tp||'triangle';c.frequency.setValueAtTime(f,a);if(o.f2)c.frequency.exponentialRampToValueAtTime(o.f2,a+(o.tf||d));c.detune.value=x;if(o.vib){const l=AC.createOscillator(),g=AC.createGain();l.frequency.value=o.vib;g.gain.value=o.vp||25;l.connect(g).connect(c.detune);l.start(a);l.stop(a+d+.05)}c.connect(q);c.start(a);c.stop(a+d+.05)}}catch(e){}}
function sopro(t,d,v,f,f2,para,tp='bandpass'){try{const n=Math.round(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain(),a=AC.currentTime+t;s.buffer=b;q.type=tp;q.Q.value=1.1;q.frequency.setValueAtTime(f,a);q.frequency.exponentialRampToValueAtTime(f2||f,a+d);g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+Math.min(.02,d*.3));g.gain.exponentialRampToValueAtTime(.0004,a+d);s.connect(q).connect(g).connect(para||gT);s.start(a)}catch(e){}}
const hzS=s=>110*2**(s/12);
/* passos de gato no escuro: baixo em pontas dos pés, relógio, corda parada e um assobio fantasma */
const PASSOS=[[0,,3,,6,,5,],[0,,3,,1,,,6],[-2,,3,,6,,8,],[7,,6,,3,1,,]];
function tocaPensa(i,t){const c=(i>>3)%4,n=PASSOS[c][i%8],b=i%64;if(n!==undefined){corda(hzS(n),t,.3,.3,{fc:900,fc2:260});corda(hzS(n+12),t,.13,.07,{fc:1800})}
 if(i%2==0)corda(i%4?1500:1850,t,.035,.05,{tp:'square',fc:5000});
 if(b%16==0){corda(hzS(c%2?1:0),t,4.9,.07,{tp:'sawtooth',fc:420,des:[-7,8],at:1.4,seg:.6});corda(hzS(18),t,4.9,.022,{tp:'sawtooth',fc:900,des:[-9,7],at:1.8,seg:.6,vib:6,vp:18})}
 if(b==22||b==50)corda(b==22?740:622,t,2.6,.05,{tp:'sine',fc:3000,f2:b==22?587:698,tf:1.9,at:.5,seg:.5,vib:5.5,vp:32});
 if(b==40)for(const[k,x]of[[0,15],[1,14],[2,18]])corda(hzS(x+12),t+k*.09,.7,.06,{fc:2600,fc2:500});
 if(b==60)sopro(t,1.2,.07,300,900);return .3}
/* na hora do palpite: coração, corda tremendo e um tom que não para de subir */
function tocaPalpite(i,t){const b=i%8,u=(i>>3)%8;if(b==0||b==2){corda(b?150:175,t,.2,b?.42:.55,{f2:58,tf:.13,fc:700});corda(b?300:350,t,.07,.09,{f2:120,fc:1500})}
 const s=[0,0,1,0,6,0,1,5][b]+u;corda(hzS(s),t,.15,.12,{tp:'sawtooth',fc:850+u*170,fc2:300});if(b%2)corda(hzS(s+12),t+.01,.06,.045,{tp:'square',fc:2200});
 if(b==0)for(const x of[12,13])corda(hzS(x+u),t,1.62,.034,{tp:'sawtooth',fc:900+u*220,des:[-8,8],at:.35,seg:.75,vib:11,vp:30});
 if(b==4&&u%2)corda(hzS(24+u),t,.8,.035,{tp:'sine',fc:4000,vib:7,vp:40,at:.12});
 if(u==7&&b==0)sopro(t,1.55,.09,400,4200);return .195}

/* ---------- sustos ---------- */
let gS=null,ultS=0,ultK=-1;
const batida=(g,v=1)=>{corda(150,0,.9,.75*v,{f2:42,tf:.5,fc:900,para:g});sopro(0,.35,.4*v,1800,200,g,'lowpass')};
const SUSTOS=[
 g=>{batida(g,.6);for(let i=0;i<4;i++)for(const f of[1245,1319,1760])corda(f*(1-i*.03),i*.17,.15,.13,{tp:'sawtooth',fc:6500,f2:f*(1.12-i*.03),para:g})},
 g=>{batida(g);for(const s of[0,1,6,7,13,18])corda(hzS(s+7),0,1.7,.11,{tp:'sawtooth',fc:3600,fc2:260,des:[-12,11],para:g})},
 g=>{for(const[t,d,v]of[[0,.2,.75],[.24,.2,.85],[.5,1.5,1]])for(const s of t<.5?[3,9,15]:[0,6,12,18])for(const h of[1,2])corda(hzS(s)*h,t,d,.13*v/h,{tp:'square',fc:1500,vib:t<.5?0:6,vp:16,para:g})},
 g=>{batida(g,.5);corda(420,.02,1.7,.24,{tp:'sine',fc:4000,f2:1050,tf:.7,vib:8,vp:55,at:.06,seg:.55,para:g});corda(445,.02,1.7,.12,{tp:'triangle',fc:4000,f2:990,tf:.8,vib:7,vp:60,at:.1,seg:.55,para:g})},
 g=>{batida(g,.5);for(let i=0;i<7;i++){const f=390-i*32;corda(f,.05+i*.17,.13,.26,{tp:'sawtooth',fc:1700,f2:f*.7,para:g});corda(f*1.5,.05+i*.17,.1,.08,{tp:'square',fc:2600,f2:f,para:g})}},
 g=>{sopro(0,.42,.32,500,6500,g);corda(180,0,.42,.16,{tp:'sawtooth',fc:3000,f2:1400,at:.3,para:g});setTimeout(()=>{if(g===gS){batida(g);for(const s of[4,5,11,17])corda(hzS(s+12),0,1.3,.12,{tp:'sawtooth',fc:4200,fc2:300,para:g})}},420)}];
/* cada susto tem um volume próprio, acertado para o alto-falante do celular */
const FORCA=[3.4,2.6,1.4,.9,3.8,3];
/* deitou uma carinha: um susto diferente do último. Deitando várias seguidas, só a pancada, para não embolar */
function susto(){if(!DB.cfg.som||DB.cfg.susto===false||GR.on||tocando||!audio())return;const ag=Date.now(),seg=ag-ultS<1100;ultS=ag;if(gS){const v=gS;v.gain.setTargetAtTime(0,AC.currentTime,.03);setTimeout(()=>v.disconnect(),400)}const g=gS=AC.createGain(),c=AC.createDynamicsCompressor();g.gain.value=VZ.on?.35:.8;c.threshold.value=-16;c.ratio.value=8;g.connect(c).connect(AC.destination);setTimeout(()=>{g.disconnect();c.disconnect();if(gS===g)gS=null},3200);
 if(gT){gT.gain.setTargetAtTime(.12,AC.currentTime,.02);gT.gain.setTargetAtTime(1,AC.currentTime+(seg?.5:1.5),.4)}
 if(seg){batida(g,.8);corda(hzS(18),0,.4,.12,{tp:'sawtooth',fc:3000,fc2:300,des:[-20,80],para:g});return}let k;do k=Math.random()*SUSTOS.length|0;while(k==ultK);ultK=k;g.gain.value*=FORCA[k];SUSTOS[k](g)}
