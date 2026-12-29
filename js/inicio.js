/* Partida do aplicativo */
le();B3.comeca();document.body.classList.toggle('sem3d',!B3.ok);mostra();try{navigator.storage?.persist?.()}catch(e){}
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)&&!self.SEM_SW){const tinha=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(r=>{document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine)r.update().catch(()=>{})})}).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(tinha&&rota()=='inicio'&&!$('#dlg').open)location.reload()})}
