'use strict';
const $=id=>document.getElementById(id);
$('year').textContent=new Date().getFullYear();
const form=$('tattooForm'), file=$('referencia'), status=$('form-status'), submit=$('send-email'), wa=$('send-wa'), progress=$('send-progress');
let photos=[], ready=false, busy=false, widget=null, token='';
function notice(text,kind=''){status.textContent=text;status.dataset.kind=kind;}
function refresh(){submit.disabled=!ready||!token||busy;wa.disabled=busy;file.disabled=busy;document.querySelectorAll('.photo-item button').forEach(b=>b.disabled=busy);}
function resetToken(){token='';if(widget!==null&&window.turnstile)window.turnstile.reset(widget);refresh();}
function drawPhotos(){const list=$('photo-list');list.replaceChildren();photos.forEach((p,i)=>{const item=document.createElement('div');item.className='photo-item';const img=document.createElement(p.pdf?'div':'img');if(p.pdf){img.className='pdf-preview';img.textContent='PDF';img.setAttribute('aria-label','Documento PDF');}else{img.src=p.url;img.alt='Referencia '+(i+1);}const b=document.createElement('button');b.type='button';b.textContent='×';b.setAttribute('aria-label','Eliminar referencia '+(i+1));b.onclick=()=>{URL.revokeObjectURL(p.url);photos.splice(i,1);drawPhotos();};const label=document.createElement('span');label.textContent=p.file.name;item.append(img,b,label);list.append(item);});refresh();}
file.addEventListener('change',()=>{let bad=false,extra=false;for(const f of file.files){if(photos.length>=5){extra=true;break;}const pdf=f.type==='application/pdf'||(!f.type&&/\.pdf$/i.test(f.name));if((!pdf&&!['image/jpeg','image/png','image/webp'].includes(f.type))||!f.size||f.size>(pdf?10:15)*1024*1024){bad=true;continue;}photos.push({file:f,url:URL.createObjectURL(f),pdf});}file.value='';drawPhotos();if(bad||extra)notice('Se admiten hasta 5 archivos: fotos de hasta 15 MB o PDF de hasta 10 MB. Algunos no se añadieron. Los vídeos se envían por WhatsApp.','error');});
async function compress(f){const url=URL.createObjectURL(f);try{const img=new Image();img.src=url;await img.decode();let scale=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight));const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');for(let i=0;i<6;i++){canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.84-i*.055));if(blob&&blob.size<=450*1024)return blob;scale*=.78;}throw new Error('No se pudo optimizar una imagen. Retírala o envíala por WhatsApp.');}finally{URL.revokeObjectURL(url);}}
// International telephone number: canonical E.164 format, shared by email and WhatsApp fallback.
const phoneCountry=$('phone-country'), phoneInput=$('telefono'), phoneHelp=$('phone-help');
function internationalPhone(){
 const raw=phoneInput.value.trim();
 if(!raw)return '';
 if(!/^(?:\+|00)?[0-9 ()-]+$/.test(raw))return '';
 let digits=raw.replace(/[^0-9]/g,'');
 const opt=phoneCountry.selectedOptions[0];
 if(raw.startsWith('+')){}
 else if(raw.startsWith('00'))digits=digits.slice(2);
 else{if(!opt?.dataset.code)return '';if(opt.dataset.trunk==='0'&&digits.startsWith('0'))digits=digits.slice(1);digits=opt.dataset.code+digits;}
 return /^[1-9]\d{6,14}$/.test(digits)?'+'+digits:'';
}
function refreshPhone(){
 const number=internationalPhone();
 phoneInput.setCustomValidity(phoneInput.value.trim()&&!number?'Introduce un número internacional válido, con su indicativo.':'');
 phoneHelp.textContent=number?'Se enviará como '+number+'.':'Elige el país o escribe el número completo con +.';
 phoneInput.placeholder=phoneCountry.value==='OTHER'?'+57 300 000 0000':phoneCountry.value==='ES'?'600 000 000':'Número de teléfono';
 return number;
}
phoneInput.addEventListener('input',refreshPhone);phoneCountry.addEventListener('change',refreshPhone);
form.addEventListener('reset',()=>queueMicrotask(refreshPhone));
function requestData(){const fd=new FormData(form);fd.set('Telefono',internationalPhone());return fd;}
refreshPhone();
function whatsappDraft(fd,attachmentCount=0){
 const value=key=>String(fd.get(key)||'').trim();
 const name=value('Nombre').replace(/\s+/g,' '), idea=value('Idea de tatuaje'), style=value('Estilo'), zone=value('Zona del cuerpo'), size=value('Tamano aproximado'), date=value('Fecha deseada');
 const sentence=s=>/[.!?…]$/.test(s)?s:s+'.';
 const paragraphs=[name?`Hola, Sebas. Mi nombre es ${name} y me gustaría consultar un presupuesto para un tatuaje.`:'Hola, Sebas. Me gustaría consultar un presupuesto para un tatuaje.'];
 if(idea)paragraphs.push('Mi idea es: '+sentence(idea));
 const details=[];
 if(style==='Necesito orientación')details.push('Necesitaría orientación sobre el estilo.');
 else if(style==='Mixto / otro')details.push('Me interesa un estilo mixto u otro estilo.');
 else if(style)details.push(style==='Color'?'Me interesa un tatuaje a color.':'Me interesa el estilo '+style.toLowerCase()+'.');
 if(zone&&size)details.push('La zona sería '+zone+' y el tamaño aproximado sería de '+sentence(size));
 else if(zone)details.push('La zona sería: '+sentence(zone));
 else if(size)details.push('El tamaño aproximado sería de '+sentence(size));
 if(date)details.push('Me gustaría hacerlo '+sentence(date.toLowerCase()));
 if(details.length)paragraphs.push(details.join(' '));
 if(attachmentCount)paragraphs.push('Tengo referencias que te enviaré por aquí.');
 return paragraphs.join('\n\n');
}
form.addEventListener('invalid',e=>{const panel=e.target.closest('details');if(panel)panel.open=true;},true);
wa.addEventListener('click',()=>{if(busy)return;const msg=whatsappDraft(new FormData(form),photos.length);window.open('https://wa.me/34644759461?text='+encodeURIComponent(msg),'_blank','noopener,noreferrer');notice('Se ha abierto WhatsApp con un borrador editable. Pulsa enviar allí'+(photos.length?' y adjunta tus referencias en el chat':'')+'.');});
async function setup(){try{const r=await fetch('/api/solicitud',{cache:'no-store'});const j=await r.json();if(!r.ok||!j.ready||!j.sitekey)throw Error();ready=true;$('turnstile-box').hidden=false;notice('');const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=()=>{widget=window.turnstile.render('#turnstile-box',{sitekey:j.sitekey,theme:'dark',appearance:'interaction-only',action:'tattoo_request',callback:t=>{token=t;if(!busy&&status.dataset.kind==='security')notice('');refresh();},'expired-callback':()=>{token='';refresh();},'error-callback':()=>{token='';refresh();if(!busy&&(!status.textContent||status.dataset.kind==='security'))notice('No se pudo completar la verificación de seguridad. Puedes utilizar WhatsApp.','security');}});};script.onerror=()=>{ready=false;refresh();notice('El envío por correo no está disponible. Puedes continuar por WhatsApp.','error');};document.head.append(script);}catch{ready=false;notice('El envío por correo no está disponible ahora. Puedes continuar por WhatsApp con los datos del formulario.');}refresh();}
form.addEventListener('submit',async e=>{e.preventDefault();refreshPhone();if(busy||!ready||!token||!form.reportValidity())return;busy=true;refresh();progress.hidden=false;progress.removeAttribute('value');notice('Preparando tu solicitud…');try{const fd=requestData();let total=0;for(let i=0;i<photos.length;i++){const p=photos[i];notice('Preparando archivo '+(i+1)+' de '+photos.length+'…');const b=p.pdf?new Blob([p.file],{type:'application/pdf'}):await compress(p.file);total+=b.size;if(total>10*1024*1024)throw Error('Los archivos superan los 10 MB en total. Retira alguno o envíalo por WhatsApp.');fd.append('photos',b,`referencia-${i+1}.${p.pdf?'pdf':'jpg'}`);}fd.set('cf-turnstile-response',token);notice('Enviando solicitud…');const result=await new Promise((resolve,reject)=>{const x=new XMLHttpRequest();x.open('POST','/api/solicitud');x.timeout=45000;x.upload.onprogress=e=>{if(e.lengthComputable){progress.value=Math.round(e.loaded/e.total*100);notice(e.loaded===e.total?'Procesando solicitud…':'Enviando… '+Math.round(e.loaded/e.total*100)+' %');}};x.onload=()=>{let j;try{j=JSON.parse(x.responseText);}catch{reject(Error('No se pudo confirmar el envío. Conservamos tus datos.'));return;}if(x.status>=200&&x.status<300&&j.ok)resolve(j);else reject(Error(j.message||'No se pudo confirmar el envío.'));};x.onerror=()=>reject(Error('Error de conexión. No se pudo confirmar el envío.'));x.ontimeout=()=>reject(Error('El servidor no ha confirmado el envío. Evita repetirlo inmediatamente; también puedes contactar por WhatsApp.'));x.send(fd);});photos.forEach(p=>URL.revokeObjectURL(p.url));photos=[];form.reset();drawPhotos();notice(result.message||'Tu solicitud ha sido aceptada. Te responderé personalmente.','success');}catch(e){notice(e.message+' Los datos permanecen en el formulario.','error');}finally{busy=false;progress.hidden=true;resetToken();}});setup();
// Gallery: swipe, filters, keyboard controls and full-size images.
const track=$('gallery-track'),cards=[...document.querySelectorAll('.portfolio-card')],filters=[...document.querySelectorAll('.portfolio-filters button')];
function galleryNav(){const max=track.scrollWidth-track.clientWidth;$('gallery-prev').disabled=track.scrollLeft<=3;$('gallery-next').disabled=track.scrollLeft>=max-3;}
function slide(dir){const c=cards.find(c=>!c.hidden);if(c)track.scrollBy({left:dir*(c.getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
$('gallery-prev').onclick=()=>slide(-1);$('gallery-next').onclick=()=>slide(1);track.addEventListener('scroll',galleryNav,{passive:true});window.addEventListener('resize',galleryNav);filters.forEach(b=>b.onclick=()=>{filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));cards.forEach(c=>c.hidden=b.dataset.filter!=='Todos'&&c.dataset.style!==b.dataset.filter);const count=cards.filter(c=>!c.hidden).length;$('gallery-count').textContent=count+(count===1?' trabajo':' trabajos');track.scrollLeft=0;requestAnimationFrame(galleryNav);});galleryNav();
const dialog=$('portfolio-dialog'),large=$('portfolio-large'),title=$('portfolio-dialog-title');let selected=null,focusLink=null;
function show(link){selected=link;large.src=link.href;large.alt=link.querySelector('img').alt;title.textContent=large.alt;}
function nextPhoto(dir){const links=cards.filter(c=>!c.hidden).map(c=>c.querySelector('a'));const n=links.indexOf(selected);if(n>=0)show(links[(n+dir+links.length)%links.length]);}
const nav=document.createElement('div');nav.className='dialog-nav';for(const [dir,lab,sym] of [[-1,'Foto anterior','←'],[1,'Foto siguiente','→']]){const b=document.createElement('button');b.type='button';b.textContent=sym;b.setAttribute('aria-label',lab);b.onclick=()=>nextPhoto(dir);nav.append(b);}dialog.querySelector('.dialog-top').append(nav);
document.querySelectorAll('.portfolio-photo').forEach(a=>a.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||typeof dialog.showModal!=='function')return;e.preventDefault();focusLink=a;show(a);dialog.showModal();});$('portfolio-close').onclick=()=>dialog.close();dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();nextPhoto(e.key==='ArrowLeft'?-1:1);}});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog.addEventListener('close',()=>{large.removeAttribute('src');focusLink?.focus();});
