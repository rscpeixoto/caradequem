# gera o sw.js com a impressão digital de cada arquivo. Rode antes de publicar.
import hashlib,os,re
R='/home/claude/cara/site';v=re.search(r"VERSAO='([\d.]+)'",open(R+'/js/base.js').read()).group(1)
l=['./']+sorted(os.path.relpath(os.path.join(d,f),R) for d,_,fs in os.walk(R) if '.git' not in d for f in fs if f not in('sw.js','README.md','.nojekyll','firebase-regras.json'))
dig={u:hashlib.sha256(open(os.path.join(R,'index.html' if u=='./' else u),'rb').read()).hexdigest()[:16] for u in l}
import json
open(R+'/sw.js','w').write("""/* Funciona sem internet e atualiza sozinho. Gerado por monta.py: mude VERSAO em js/base.js e rode de novo. */
const VERSAO='caradequem-%s',DIG=%s;
const confere=async u=>{for(let i=0;i<3;i++){const r=await fetch(new Request(u+'?v='+VERSAO+(i?'.'+i+Date.now():''),{cache:'reload'}));if(r.ok){const b=await r.clone().arrayBuffer(),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].slice(0,8).map(x=>x.toString(16).padStart(2,'0')).join('');if(h==DIG[u])return r}await new Promise(r=>setTimeout(r,1500))}throw Error('versão incompleta: '+u)};
self.addEventListener('install',e=>e.waitUntil((async()=>{const l=await Promise.all(Object.keys(DIG).map(async u=>[u,await confere(u)])),c=await caches.open(VERSAO);await Promise.all(l.map(([u,r])=>c.put(u,r)));await self.skipWaiting()})()));
/* apaga só os caches antigos deste jogo, nunca os de outros sites da mesma conta */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('caradequem-')&&k!=VERSAO).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;e.respondWith(caches.open(VERSAO).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))))});
"""%(v,json.dumps(dig,ensure_ascii=False)))
print(v,len(dig))
