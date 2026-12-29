import {chromium} from '/opt/npm-tools/node_modules/playwright/index.mjs';import fs from 'fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}),p=await b.newPage({viewport:{width:1300,height:900}});
p.on('pageerror',e=>console.log('ERRO',e.message));
const js=fs.readFileSync('/home/claude/cara/site/js/caras.js','utf8');
for(const k of['gente','bichos','monstros','anime','blocos']){await p.setContent('<style>body{margin:4px;display:grid;grid-template-columns:repeat(8,1fr);gap:4px;font:12px sans-serif}svg{width:100%;display:block}</style><body></body><script>'+js+'</script>');
await p.evaluate(k=>document.body.innerHTML=Caras.tabuleiro(k,77,24).map(x=>`<div>${Caras.desenho(x.c)}${x.n}</div>`).join(''),k);await p.screenshot({path:`/tmp/f-${k}.png`,clip:{x:0,y:0,width:1300,height:600}})}
await b.close();
