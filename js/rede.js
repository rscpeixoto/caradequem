/* Ligação ao vivo: os aparelhos conversam por servidores de mensagens. Tudo vai cifrado com uma chave que nasce do código da sala,
   então só quem tem o código lê ou joga. Usa vários servidores ao mesmo tempo: basta um funcionar. */
const SERV=self.SERVIDORES||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io/mqtt','wss://test.mosquitto.org:8081/mqtt'];
/* banco de dados de tempo real; aqui só passam mensagens cifradas das salas */
const FB=self.FB_TESTE??'https://professor-de-xadrez-default-rtdb.firebaseio.com';
const ALF='23456789ABCDEFGHJKMNPQRSTUVWXYZ',novoCod=(n=6)=>[...crypto.getRandomValues(new Uint32Array(n))].map(x=>ALF[x%31]).join(''),mostraCod=c=>c.slice(0,3)+'-'+c.slice(3);
const achaCod=t=>{const m=String(t).match(/#s=([\w-]+)/),k=(m?m[1]:String(t)).toUpperCase().replace(/[^0-9A-Z]/g,'');return k.length==6&&[...k].every(x=>ALF.includes(x))?k:null};
async function chaves(cod){const e=new TextEncoder(),b=await crypto.subtle.importKey('raw',e.encode(cod),'PBKDF2',false,['deriveBits']),r=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('cara-de-quem-sala-1'),iterations:310000},b,384));
 return{top:'caradequem/1/'+[...r.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join(''),k:await crypto.subtle.importKey('raw',r.slice(16),'AES-GCM',false,['encrypt','decrypt'])}}

/* cliente MQTT 3.1.1 mínimo, só com o que a sala usa */
function fio(url,top,ao){let ws,vivo_=false,fim=false,esp=1200,buf=new Uint8Array,tp,tr,tc;const E_=new TextEncoder(),D_=new TextDecoder();
 const st=s=>{const b=E_.encode(s);return[b.length>>8,b.length&255,...b]},pac=(h,b)=>{const l=[];let n=b.length;do{let x=n%128;n=n/128|0;if(n)x|=128;l.push(x)}while(n);const o=new Uint8Array(1+l.length+b.length);o[0]=h;o.set(l,1);o.set(b,1+l.length);return o};
 const abre=()=>{clearTimeout(tr);if(fim)return;let eu;try{eu=ws=new WebSocket(url,'mqtt')}catch(e){return cai(null)}ws.binaryType='arraybuffer';buf=new Uint8Array;clearTimeout(tc);tc=setTimeout(()=>{if(ws===eu&&!vivo_)eu.close(),cai(eu)},9000);
  ws.onopen=()=>eu.send(pac(0x10,[...st('MQTT'),4,2,0,50,...st('px'+novoCod()+novoCod())]));ws.onclose=ws.onerror=()=>cai(eu);
  ws.onmessage=e=>{if(ws!==eu)return;const n=new Uint8Array(e.data),a=new Uint8Array(buf.length+n.length);a.set(buf);a.set(n,buf.length);buf=a;for(;;){let i=1,m=1,l=0,x;do{if(i>=buf.length)return;x=buf[i++];l+=(x&127)*m;m*=128}while(x&128);if(l>2e5)return eu.close();if(buf.length<i+l)return;const h=buf[0],c=buf.slice(i,i+l);buf=buf.slice(i+l);
   if(h>>4==2){if(c[1])return eu.close();vivo_=true;esp=1200;eu.send(pac(0x82,[0,1,...st(top+'/+'),0]));clearInterval(tp);tp=setInterval(()=>{if(eu.readyState==1)eu.send(new Uint8Array([0xC0,0]))},25000);ao.estado()}
   else if(h>>4==9)ao.pronto();
   else if(h>>4==3){const k=c[0]<<8|c[1];let p=2+k;if(h&6)p+=2;ao.msg(c.slice(p),!!(h&1),D_.decode(c.slice(2,2+k)))}}}};
 const cai=eu=>{if(eu&&ws!==eu)return;ws=null;const era=vivo_;vivo_=false;clearInterval(tp);if(era)ao.estado();if(fim)return;clearTimeout(tr);tr=setTimeout(abre,esp);esp=Math.min(esp*1.8,20000)};abre();
 return{get vivo(){return vivo_},manda:(t,b,leve)=>{if(vivo_&&ws?.readyState==1){const s=st(t),o=new Uint8Array(s.length+b.length);o.set(s);o.set(b,s.length);ws.send(pac(leve?0x30:0x31,o))}},refaz:()=>{const w=ws;ws=null;vivo_=false;clearInterval(tp);try{w?.close()}catch(e){}esp=1200;abre()},fecha:()=>{fim=true;clearTimeout(tr);clearTimeout(tc);clearInterval(tp);try{ws?.close()}catch(e){}}}}

/* mesmo papel do fio, usando o banco de dados do jogo no Firebase, quando configurado */
const b64=b=>{let s='';for(const x of b)s+=String.fromCharCode(x);return btoa(s)},de64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function fioFB(base,top,ao){const sala=base+'/r/'+top.split('/').pop();let es,ok=false,tr,fim=false;
 const abre=()=>{clearTimeout(tr);if(fim)return;try{es=new EventSource(sala+'.json')}catch(e){return}const eu=es,sai=(slot,v,velha)=>{if(!v||typeof v!='object')return;for(const k of['e','b'])if(typeof v[k]=='string')try{ao.msg(de64(v[k]),velha,top+'/'+slot)}catch(e){}};
  es.addEventListener('put',e=>{let d;try{d=JSON.parse(e.data)}catch(x){return}const c=d.path.split('/').filter(Boolean);if(!c.length){for(const s in d.data||{})sai(s,d.data[s],true);if(!ok){ok=true;ao.estado();ao.pronto()}}else if(c.length==1)sai(c[0],d.data,false);else sai(c[0],{[c[1]]:d.data},false)});
  es.onerror=()=>{if(es!==eu)return;if(ok){ok=false;ao.estado()}if(eu.readyState==2){clearTimeout(tr);tr=setTimeout(abre,8000)}}};abre();
 return{get vivo(){return ok},manda:(t,b,leve)=>{if(fim)return;const u=sala+'/'+t.split('/').pop();fetch(b.length?`${u}/${leve?'b':'e'}.json?print=silent`:u+'.json',b.length?{method:'PUT',body:JSON.stringify(b64(b))}:{method:'DELETE'}).catch(()=>{})},refaz:()=>{es?.close();ok=false;abre()},fecha:()=>{fim=true;clearTimeout(tr);es?.close()}}}
const ligaFios=(top,ao)=>[...SERV.map(u=>fio(u,top,ao)),...(FB?[fioFB(FB,top,ao)]:[])];
/* um assunto cifrado, ligado a todos os servidores ao mesmo tempo */
function canal(segredo,ao){const C={fios:[],k:null,erro:false},vistos=new Set;C.vivo=()=>C.fios.some(f=>f.vivo);
 C.manda=async(slot,d,leve)=>{if(!C.k)return;const iv=crypto.getRandomValues(new Uint8Array(12)),x=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},C.k,new TextEncoder().encode(JSON.stringify(d)))),b=new Uint8Array(12+x.length);b.set(iv);b.set(x,12);C.fios.forEach(f=>f.manda(C.top+'/'+slot,b,leve))};
 C.refaz=()=>C.fios.forEach(f=>f.refaz());C.fecha=()=>{C.morto=true;C.fios.forEach(f=>f.fecha())};
 chaves(segredo).then(({top,k})=>{if(C.morto)return;C.top=top;C.k=k;const a={estado:()=>ao.estado?.(),pronto:()=>ao.pronto?.(),msg:async(b,velha,tp)=>{if(b.length<30)return;const id=b.slice(0,12).join();if(vistos.has(id))return;vistos.add(id);if(vistos.size>900)vistos.delete(vistos.values().next().value);let d;try{d=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))))}catch(e){return}if(!C.morto&&d&&typeof d=='object')ao.msg(d,velha,tp.split('/').pop())}};C.fios=ligaFios(top,a)}).catch(()=>{C.erro=true;ao.estado?.()});return C}

