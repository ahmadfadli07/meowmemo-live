let installEvent
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault()
 installEvent=event
})
window.addEventListener('appinstalled',()=>{$('install').hidden=true;installEvent=null})
if(navigator.standalone)$('install').hidden=true
$('install').onclick=async()=>{
 if(installEvent){
  const event=installEvent;installEvent=null
  try{await event.prompt();await event.userChoice;return}catch{}
 }
 if(/iPhone|iPad|iPod/.test(navigator.userAgent))$('help').insertBefore($('ios'),$('android'))
 $('help').showModal()
}
let readyOffline=false
function connection(){
 $('net').textContent='Analisis di peranti · '+(readyOffline?(navigator.onLine?'Sedia untuk offline':'Mod offline'):(navigator.onLine?'Dalam talian':'Tiada internet'))
}
window.addEventListener('online',connection)
window.addEventListener('offline',connection)
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(async()=>{
  await navigator.serviceWorker.ready
  const cache=await caches.match(new URL('./index.html',location.href))
  readyOffline=!!cache;connection()
 }).catch(connection)
}
