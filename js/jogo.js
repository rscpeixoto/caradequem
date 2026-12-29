/* Regras do jogo, sem tela e sem rede. A partida é uma lista de acontecimentos; todo aparelho que tem a mesma lista
   chega à mesma situação. Por isso ninguém "manda" na partida, e ela continua mesmo se quem criou a sala sair.
   nova: {i,l,d,g,modo,turma,sem,q,fam,lados:[[jogador]],esc:lado que se esconde ou -1,vidas,pl:{jogador:{n,c,p}},copa}
   acontecimento: {l:ordem, d:jogador, g:partida, q:jogada, t:tipo, ...} */
(function(G){
const MODOS={duelo:['Duelo','Um contra um. Cada um esconde um personagem.',2,2],testa:['Quem sou eu?','O jogo sorteia uma carta para cada um. Você vê a carta de todos, menos a sua. Na sua vez, pergunte “eu tenho óculos?”, abaixe quem não combina e descubra quem você é.',2,12],/* um, times e livre saíram da escolha; continuam aqui para as partidas já começadas */um:['Todos contra um','Um esconde, a turma toda tenta descobrir.',3,12],times:['Equipes','Dois times, um personagem para cada time.',3,12],livre:['Cada um por si','Todos escondem. Quem for descoberto sai. O último que sobrar vence.',3,8],copa:['Campeonato','Duelos em mata-mata. Quem não está jogando vira plateia.',3,16]};
/* pergunta gravada: o texto leva o número do áudio, para cada pergunta tocar o seu próprio som */
const AUD='🎤 Pergunta em áudio',AUDRE=/^🎤 Pergunta em áudio #(\w{4,20})$/;
const TIPOS=['seg','perg','resp','palp','pula','sai','sort','mico','junta','ok'];const RESP3=12884901888;/* a partir da 2.7: todos respondem, e há um tempo para abaixar as caras antes de a vez passar */
const RAU=/^🎤 #(\w{4,20})$/;const MICO0=8589934592;/* partidas a partir da 2.5: quem erra paga o mico antes de a partida seguir */
const ordem=(a,b)=>a.l-b.l||(a.d<b.d?-1:a.d>b.d?1:0);
const inteiro=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
/* só entra o que tem a forma certa: as mensagens vêm de outros aparelhos */
function valeEv(e){return!!e&&typeof e=='object'&&inteiro(e.l,1,1e7)&&typeof e.d=='string'&&/^\w{4,20}$/.test(e.d)&&inteiro(e.g,1,1e6)&&inteiro(e.q,0,1e5)&&TIPOS.includes(e.t)&&(e.x===undefined||(typeof e.x=='string'&&e.x.length<=140))&&['k','a','r'].every(z=>e[z]===undefined||inteiro(e[z],-1,99))&&(e.j===undefined||/^\w{4,20}$/.test(e.j))}
function valeNova(n){if(!n||typeof n!='object'||!MODOS[n.modo]||!inteiro(n.g,1,1e6)||!inteiro(n.l,1,1e7)||!/^\w{4,20}$/.test(n.d||'')||!inteiro(n.sem,0,17179869183)||!inteiro(n.q,8,24)||!inteiro(n.esc,-1,12)||!inteiro(n.vidas,1,5)||(n.tempo!==undefined&&!inteiro(n.tempo,0,300))||(n.rod!==undefined&&!(n.rod&&inteiro(n.rod.n,1,9)&&inteiro(n.rod.de,1,9)&&n.rod.p&&typeof n.rod.p=='object'&&Object.values(n.rod.p).every(x=>inteiro(x,0,999))))||!Array.isArray(n.lados)||n.lados.length<2||n.lados.length>16||!n.pl||typeof n.pl!='object')return false;
 if(!n.lados.every(l=>Array.isArray(l)&&l.length&&l.every(i=>typeof i=='string'&&Object.hasOwn(n.pl,i))))return false;const ids=Object.keys(n.pl);if(ids.length>30||!ids.every(i=>/^\w{4,20}$/.test(i)&&typeof n.pl[i].n=='string'&&n.pl[i].n.length<=40&&typeof n.pl[i].c=='string'&&n.pl[i].c.length<24&&Number.isInteger(n.pl[i].p)))return false;
 if(!Array.isArray(n.fam)||n.fam.length>24||!n.fam.every(f=>f&&typeof f.n=='string'&&f.n.length<=40&&typeof f.c=='string'&&f.c.length<24))return false;
 return!n.copa||(Array.isArray(n.copa.parts)&&n.copa.parts.every(i=>Object.hasOwn(n.pl,i))&&Array.isArray(n.copa.res)&&n.copa.res.length<16)}
/* o segredo viaja embaralhado, para não aparecer de relance; a trava de verdade é só a tela de cada um */
const esconde=(k,i,g)=>{let h=g*7919;for(const c of i)h=(h*31+c.charCodeAt(0))>>>0;return(k+h%24)%24},mostraK=(x,i,g)=>{let h=g*7919;for(const c of i)h=(h*31+c.charCodeAt(0))>>>0;return((x-h%24)%24+24)%24};

function calcula(n,evs){const S={g:n.g,modo:n.modo,q:0,fase:'escolha',vez:-1,perg:null,hist:[],venc:-1,fim:false,saiu:{},ult:null,
  lados:n.lados.map((m,i)=>({i,m:[...m],vidas:n.vidas,fora:0,seg:-1,tem:n.esc<0||n.esc==i,joga:n.esc!=i,vm:0,desc:0})),pontos:{},desc:[]};const testa=n.modo=='testa';
 const L=S.lados,vivo=l=>!l.fora,donde=j=>L.findIndex(l=>l.m.includes(j)),ponto=(l,p)=>l.m.forEach(j=>S.pontos[j]=(S.pontos[j]||0)+p);
 /* na testa, quem pergunta quer descobrir a própria carta */
 const alvos=i=>testa?[i]:L.filter(l=>l.i!=i&&l.tem&&vivo(l)).map(l=>l.i),asker=()=>{const l=L[S.vez];return l&&l.m[l.vm%l.m.length]};
 const passa=()=>{S.q++;S.perg=null;S.fase='vez';const l=L[S.vez];if(l)l.vm++;for(let k=1;k<=L.length;k++){const i=(S.vez+k+L.length)%L.length;if(vivo(L[i])&&L[i].joga){S.vez=i;return}}};
 const acaba=v=>{S.fim=true;S.fase='fim';S.venc=v;S.perg=null;S.q++;if(v>=0&&!S.desc.includes(v))ponto(L[v],3)};
 /* confere se a partida terminou; devolve true se sim */
 const R3=n.sem>=RESP3,baixa=()=>{S.fase='baixa';S.perg=null;S.q++},faltam=()=>L.flatMap(l=>l.m).filter(j=>j!=S.perg.d&&!S.perg.rs.some(r=>r.d==j));
 /* junta as respostas de todos; r é o que a maioria disse, só para os bonecos reagirem */
 const junta=()=>{const c=[0,0];S.perg.rs.forEach(r=>r.r<2&&c[r.r]++);S.ult={t:'perg',d:S.perg.d,a:-1,x:S.perg.x,au:S.perg.au,rs:S.perg.rs,r:c[1]>c[0]?1:c[0]>c[1]?0:2};S.hist.push(S.ult);baixa()};
 const confere=()=>{if(S.fim)return true;if(n.esc>=0){if(L[n.esc].fora==2){acaba(L.some(l=>l.i!=n.esc&&vivo(l))?-1:n.esc);return true}if(!L.some(l=>l.joga&&vivo(l))){acaba(n.esc);return true}return false}const v=L.filter(vivo);if(v.length<=1){acaba(S.desc[0]??v[0]?.i??-1);return true}return false};
 const comeca=()=>{if(S.fase=='escolha'&&L.every(l=>!l.tem||!vivo(l)||l.seg>=0)){S.fase='vez';S.vez=-1;const s=n.sem%L.length;S.vez=s-1;passa();S.q=1}};
 if(testa){const o=G.Caras.embar(Array.from({length:n.q},(_,i)=>i),G.Caras.sorte(n.sem^0x5bd1e995));L.forEach(l=>l.seg=o[l.i%n.q]);comeca()}
 for(const e of evs.filter(e=>e.g==n.g).sort(ordem)){if(S.fim)break;const me=donde(e.d);
  if(e.t=='sai'){const j=e.j||e.d,i=donde(j);if(i<0)continue;const l=L[i],era=asker()==j;l.m=l.m.filter(x=>x!=j);S.saiu[j]=1;S.hist.push({t:'sai',j});if(S.fase=='mico'&&S.mico.d==j){if(!l.m.length&&vivo(l)){l.fora=2;if(confere())break}passa();continue}if(!l.m.length&&vivo(l)){l.fora=2;if(confere())break;if(S.fase!='escolha'&&(S.vez==i||S.perg?.a==i)){passa()}else comeca()}else if(era&&S.fase!='escolha'){l.vm=0;if(S.perg||S.fase=='baixa'){S.perg=null;S.fase='vez'}S.q++}if(!S.fim&&S.fase=='resp'&&S.perg?.rs?.length&&!faltam().length)junta();continue}
  if(S.fase=='escolha'){if(e.t=='seg'&&me>=0&&L[me].tem&&L[me].seg<0&&inteiro(e.k,0,23)){const k=mostraK(e.k,e.d,n.g);if(k<n.q){L[me].seg=k;comeca()}}else if(e.t=='sort'){const r=G.Caras.sorte(n.sem+e.l);L.forEach(l=>{if(l.tem&&l.seg<0)l.seg=r()*n.q|0});comeca()}continue}
  if(e.q!=S.q)continue;
  if(e.t=='perg'&&S.fase=='vez'&&asker()==e.d){const al=alvos(S.vez),a=al.length==1?al[0]:e.a;if(!al.includes(a))continue;const au=AUDRE.exec(e.x||'');S.perg={d:e.d,x:au?AUD:e.x||'',au:au?.[1],a:testa?-1:a};if(R3&&testa)S.perg.rs=[];S.fase='resp';S.q++}
  else if(e.t=='resp'&&S.fase=='resp'&&S.perg.rs){if(me<0||e.d==S.perg.d||!inteiro(e.r,0,3)||S.perg.rs.some(r=>r.d==e.d))continue;const v=e.r==3&&RAU.exec(e.x||'');S.perg.rs.push({d:e.d,r:e.r,x:v?'':e.r==3?e.x||'':'',au:v?v[1]:undefined});if(!faltam().length)junta()}
  else if(e.t=='junta'){if(S.fase=='resp'&&S.perg.rs?.length)junta()}
  else if(e.t=='ok'){if(S.fase=='baixa')passa()}
  else if(e.t=='resp'&&S.fase=='resp'&&(testa?me>=0&&e.d!=S.perg.d:L[S.perg.a].m.includes(e.d))&&inteiro(e.r,0,2)){S.ult={t:'perg',d:S.perg.d,a:S.perg.a,x:S.perg.x,au:S.perg.au,r:e.r,de:e.d};S.hist.push(S.ult);if(R3)baixa();else passa()}
  else if(e.t=='palp'&&S.fase=='vez'&&asker()==e.d&&inteiro(e.k,0,n.q-1)){const al=alvos(S.vez),a=al.length==1?al[0]:e.a;if(!al.includes(a))continue;const l=L[S.vez],ok=L[a].seg==e.k;S.ult={t:'palp',d:e.d,a,k:e.k,ok,mico:e.l};S.hist.push(S.ult);
   if(ok){l.desc++;L[a].fora=1;if(n.esc>=0){acaba(l.i);break}if(n.modo=='livre')ponto(l,1);if(testa){ponto(l,[3,2][S.desc.length]||1);S.desc.push(l.i)}if(confere())break}else{l.vidas--;if(l.vidas<=0){l.fora=3;if(confere())break}if(n.sem>=MICO0){S.fase='mico';S.mico={d:e.d,k:e.l};S.q++;continue}}passa()}
  else if(e.t=='mico'&&S.fase=='mico'&&e.d==S.mico.d&&inteiro(e.r,0,2)){S.ult={t:'mico',d:e.d,r:e.r,x:e.x||'',mico:S.mico.k};S.hist.push(S.ult);passa()}
  else if(e.t=='pula'&&S.fase=='baixa')passa();
  else if(e.t=='pula'){S.hist.push(S.fase=='mico'?{t:'pula',m:S.mico.d}:{t:'pula',j:S.fase=='resp'?null:asker()});passa()}}
 S.falta=S.fase=='resp'&&S.perg.rs?faltam():[];S.asker=['vez','resp','baixa'].includes(S.fase)?asker():null;S.alvos=S.vez>=0&&!S.fim?alvos(S.vez):[];S.lado=donde;return S}

/* mata-mata: devolve as fases, o próximo duelo e o campeão */
const FASE=q=>q==1?'Final':q==2?'Semifinal':q==4?'Quartas de final':'Oitavas de final';
function copa({parts,res}){let n=2;while(n<parts.length)n*=2;let pos=[0];while(pos.length<n){const m=pos.length*2;pos=pos.flatMap(x=>[x,m-1-x])}let l=pos.map(i=>parts[i]??null),r=0,prox=null;const fases=[];
 while(l.length>1){const f=[],s=[];for(let i=0;i<l.length;i+=2){const c={a:l[i],b:l[i+1],v:undefined};if(c.a===null||c.b===null){c.folga=true;c.v=c.a===null?c.b:c.a}else if(c.a!==undefined&&c.b!==undefined){if(r<res.length)c.v=[c.a,c.b].includes(res[r])?res[r]:c.a;else if(!prox)prox={...c,fase:FASE(l.length/2)};r++}f.push(c);s.push(c.v)}fases.push({n:FASE(f.length),c:f});l=s}
 return{fases,prox,camp:prox?null:l[0]??null}}
G.AUD=AUD;G.Jogo={MODOS,ordem,valeEv,valeNova,calcula,copa,esconde,mostraK};
})(typeof self!='undefined'?self:globalThis);
