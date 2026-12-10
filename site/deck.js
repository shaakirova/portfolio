(() => {
 const deck = document.querySelector('.deck-viewer');
 if (!deck) return;
 const ranges = JSON.parse(deck.dataset.ranges);
 const pack = deck.dataset.pack;
 const first = deck.dataset.cover;
 const img = deck.querySelector('img');
 const prev = deck.querySelector('[data-prev]');
 const next = deck.querySelector('[data-next]');
 const select = deck.querySelector('select');
 const status = deck.querySelector('.deck-status');
 const full = deck.querySelector('.deck-full');
 let active = 0;
 let requested = 0;
 let pending = 0;
 let request;
 const fullPacks=new Map();
 let blobUrl;
 async function slide(index) {
   if (!Number.isInteger(index) || index < 0 || index >= ranges.length) return;
   if (index===requested && pending && deck.getAttribute('aria-busy')) return;
   requested=index;
   select.value=String(index);
   prev.disabled=index===0;
   next.disabled=index===ranges.length-1;
   const turn = ++pending;
   request?.abort();
   deck.setAttribute('aria-busy', 'true');
   status.textContent = 'Загрузка слайда ' + (index+1);
   let source = first;
   let newBlob;
   try {
     if (index) {
       const [start,len,part] = ranges[index];
       const fullPack=fullPacks.get(part);
       let data;
       if (fullPack) data=fullPack.slice(start,start+len);
       else {
         request = new AbortController();
         const resp = await fetch(pack+part+'.bin', {headers:{Range:'bytes='+start+'-'+(start+len-1)},signal:request.signal});
         if (!resp.ok) throw Error('slide unavailable');
         const bytes=await resp.arrayBuffer();
         if (resp.status===206) data=bytes;
         else {fullPacks.set(part,bytes);data=bytes.slice(start,start+len);}
       }
       if (data.byteLength!==len) throw Error('incomplete slide');
       newBlob=URL.createObjectURL(new Blob([data],{type:'image/jpeg'}));
       source=newBlob;
       const picture=new Image();
       picture.src=source;
       await picture.decode();
     }
     if (turn!==pending) {if(newBlob)URL.revokeObjectURL(newBlob);return;}
     if(blobUrl)URL.revokeObjectURL(blobUrl);
     blobUrl=newBlob;
     active=index;
     img.src=source;
     img.alt=index===0?'Обложка презентации':'Слайд '+(index+1);
     full.href=source;
     select.value=String(index);
     prev.disabled=index===0;
     next.disabled=index===ranges.length-1;
     status.textContent=(index+1)+' из '+ranges.length;
   } catch(e) {
     if(newBlob)URL.revokeObjectURL(newBlob);
     if(turn===pending){
       requested=active;
       select.value=String(active);
       prev.disabled=active===0;
       next.disabled=active===ranges.length-1;
       status.textContent=location.protocol==='file:'?'Для просмотра всех слайдов откройте сайт или запустите локальный сервер.':'Не удалось загрузить слайд. Попробуйте ещё раз.';
     }
   } finally {
     if(turn===pending)deck.removeAttribute('aria-busy');
   }
 }
 prev.addEventListener('click',()=>slide(requested-1));
 next.addEventListener('click',()=>slide(requested+1));
 select.addEventListener('change',()=>slide(Number(select.value)));
 deck.addEventListener('keydown',e=>{
   if(e.target.matches('select') || e.altKey || e.ctrlKey || e.metaKey) return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     e.preventDefault();slide(requested+(e.key==='ArrowLeft'?-1:1));
   }
 });
})();
