/* site + banco de tempo real de mentira, com o mesmo comportamento do Firebase */
import http from 'http';import fs from 'fs';import path from 'path';
export function sobe(port){const DBR={},ouv=new Set;let caido=false;const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x');if(u.pathname.startsWith('/r/')){if(caido){r.destroy();return}const p=u.pathname.slice(3).replace(/\.json$/,'').split('/');
 if(q.method=='GET'){r.writeHead(200,{'content-type':'text/event-stream','cache-control':'no-cache'});const o={sala:p[0],r};ouv.add(o);r.on('close',()=>ouv.delete(o));return r.write(`event: put\ndata: ${JSON.stringify({path:'/',data:DBR[p[0]]||null})}\n\n`)}
 let b='';q.on('data',x=>b+=x);q.on('end',()=>{const s=DBR[p[0]]??={};let d=null;if(q.method=='PUT'){d=JSON.parse(b);if(typeof d!='string'||d.length>=40000||p[1].length>24||!/^[eb]$/.test(p[2])){r.writeHead(401);return r.end()}(s[p[1]]??={})[p[2]]=d}else delete s[p[1]];r.writeHead(204);r.end();for(const o of ouv)if(o.sala==p[0])o.r.write(`event: put\ndata: ${JSON.stringify({path:'/'+p.slice(1).join('/'),data:d})}\n\n`)});return}
 const f=path.join(process.env.RAIZ||'/home/claude/cara/site',u.pathname=='/'?'index.html':u.pathname);fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(b)})}).listen(port);
return{srv,derruba:v=>{caido=v;if(v)for(const o of ouv)o.r.destroy()},DBR}}
