const KEY='abnehm-tracker-v1';
const defaults={settings:{startWeight:103.9,goalWeight:90,calorieGoal:2200,proteinGoal:140},weights:[],waists:[],foods:[],templates:[]};
let db=load();
function load(){try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');return {...structuredClone(defaults),...saved,templates:Array.isArray(saved.templates)?saved.templates:[]}}catch{return structuredClone(defaults)}}
function save(){localStorage.setItem(KEY,JSON.stringify(db));render()}
const $=s=>document.querySelector(s);
const today=()=>new Date().toISOString().slice(0,10);
const num=v=>Number(String(v||0).replace(',','.'))||0;
const fmt=(n,d=1)=>Number(n).toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2100)}
function open(id){const d=document.getElementById(id);d.querySelector('[name=date]')?.setAttribute('value',today());if(d.querySelector('[name=date]'))d.querySelector('[name=date]').value=today();d.showModal()}
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.open)));
document.querySelectorAll('.modal .close').forEach(b=>b.addEventListener('click',()=>b.closest('dialog')?.close()));
document.querySelectorAll('.modal').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
$('#settingsOpen').onclick=$('#navSettings').onclick=()=>{const f=$('#settingsForm');Object.entries(db.settings).forEach(([k,v])=>{if(f.elements[k])f.elements[k].value=v});$('#settingsModal').showModal()};
$('#foodDate').value=today();
$('#foodDate').addEventListener('change',render);
function formData(form){return Object.fromEntries(new FormData(form).entries())}
function renderTemplates(){const sel=$('#foodTemplate');if(!sel)return;sel.innerHTML='<option value="">Vorlage auswählen …</option>'+db.templates.map((t,i)=>`<option value="${i}">${esc(t.name)}${t.amount?' · '+esc(t.amount):''}</option>`).join('')}
$('#loadFoodTemplate').addEventListener('click',()=>{const t=db.templates[Number($('#foodTemplate').value)];if(!t)return toast('Bitte zuerst eine Vorlage auswählen');const f=$('#foodForm');['name','amount','meal','calories','protein','carbs','fat','salt'].forEach(k=>{if(f.elements[k]&&t[k]!==undefined)f.elements[k].value=t[k]});toast('Vorlage übernommen')});
$('#weightForm').addEventListener('submit',e=>{e.preventDefault();const x=formData(e.currentTarget);db.weights.push({id:crypto.randomUUID(),date:x.date,value:num(x.value),time:x.time,note:x.note});save();e.currentTarget.reset();$('#weightModal').close();toast('Gewicht gespeichert')});
$('#waistForm').addEventListener('submit',e=>{e.preventDefault();const x=formData(e.currentTarget);db.waists.push({id:crypto.randomUUID(),date:x.date,value:num(x.value),note:x.note});save();e.currentTarget.reset();$('#waistModal').close();toast('Taillenumfang gespeichert')});
$('#foodForm').addEventListener('submit',e=>{e.preventDefault();const x=formData(e.currentTarget);const item={id:crypto.randomUUID(),date:x.date,name:x.name,amount:x.amount,meal:x.meal,calories:num(x.calories),protein:num(x.protein),carbs:num(x.carbs),fat:num(x.fat),salt:num(x.salt)};db.foods.push(item);if(x.saveTemplate==='on'){const t={...item};delete t.id;delete t.date;const old=db.templates.findIndex(v=>v.name.toLowerCase()===t.name.toLowerCase()&&(v.amount||'')===(t.amount||''));if(old>=0)db.templates[old]=t;else db.templates.push(t)}save();renderTemplates();e.currentTarget.reset();$('#foodModal').close();toast('Mahlzeit gespeichert')});
$('#settingsForm').addEventListener('submit',e=>{e.preventDefault();const x=formData(e.currentTarget);db.settings={startWeight:num(x.startWeight),goalWeight:num(x.goalWeight),calorieGoal:num(x.calorieGoal),proteinGoal:num(x.proteinGoal)};save();$('#settingsModal').close();toast('Ziele aktualisiert')});
function remove(type,id){db[type]=db[type].filter(x=>x.id!==id);save();toast('Eintrag gelöscht')}
function copyFood(id){const f=db.foods.find(x=>x.id===id);if(!f)return;const copy={...f,id:crypto.randomUUID(),date:$('#foodDate').value||today()};db.foods.push(copy);save();toast('Mahlzeit auf den ausgewählten Tag kopiert')}
function render(){
 const w=[...db.weights].sort((a,b)=>b.date.localeCompare(a.date));const wa=[...db.waists].sort((a,b)=>b.date.localeCompare(a.date));
 const latest=w[0];$('#currentWeight').innerHTML=latest?`${fmt(latest.value)} <small>kg</small>`:'– <small>kg</small>';
 $('#lostWeight').textContent=latest?`${fmt(db.settings.startWeight-latest.value)} kg`:'–';
 $('#toGoal').textContent=latest?`${fmt(latest.value-db.settings.goalWeight)} kg`:'–';
 $('#currentWaist').textContent=wa[0]?`${fmt(wa[0].value)} cm`:'–';
 if(w.length>1){let delta=w[0].value-w[1].value;$('#weightChange').textContent=`${delta>0?'+':''}${fmt(delta)} kg zum letzten Wert`}else $('#weightChange').textContent=latest?'Erster Messwert':'Noch keine Daten';
 drawChart([...w].reverse());
 const date=$('#foodDate').value||today();const fs=db.foods.filter(f=>f.date===date);
 const sums={calories:0,protein:0,carbs:0,salt:0};fs.forEach(f=>Object.keys(sums).forEach(k=>sums[k]+=f[k]||0));
 const end=new Date((date||today())+'T12:00:00');const start=new Date(end);start.setDate(start.getDate()-6);const weekFoods=db.foods.filter(f=>{const d=new Date(f.date+'T12:00:00');return d>=start&&d<=end});const loggedDays=[...new Set(weekFoods.map(f=>f.date))];const weekSums={calories:0,protein:0,salt:0};weekFoods.forEach(f=>Object.keys(weekSums).forEach(k=>weekSums[k]+=f[k]||0));const divisor=loggedDays.length||0;
 $('#weekCalories').textContent=divisor?`${Math.round(weekSums.calories/divisor).toLocaleString('de-DE')} kcal`:'–';$('#weekProtein').textContent=divisor?`${fmt(weekSums.protein/divisor,0)} g`:'–';$('#weekSalt').textContent=divisor?`${fmt(weekSums.salt/divisor)} g`:'–';
 ['weekCaloriesDays','weekProteinDays','weekSaltDays'].forEach(id=>$('#'+id).textContent=divisor?`Durchschnitt aus ${divisor} erfassten Tagen`:'Noch keine Daten');
 const weighings=db.weights.filter(x=>{const d=new Date(x.date+'T12:00:00');return d>=start&&d<=end});const avg=weighings.length?weighings.reduce((a,b)=>a+Number(b.value),0)/weighings.length:null;$('#weightAverage').textContent=avg!==null?`${fmt(avg)} kg`:'–';$('#weightAverageInfo').textContent=avg!==null?`Aus ${weighings.length} Messwerten`:'Mindestens ein Messwert';
 $('#caloriesTotal').innerHTML=`${Math.round(sums.calories)} <small>kcal</small>`;$('#proteinTotal').innerHTML=`${fmt(sums.protein,0)} <small>g</small>`;$('#carbsTotal').innerHTML=`${fmt(sums.carbs,0)} <small>g</small>`;$('#saltTotal').innerHTML=`${fmt(sums.salt)} <small>g</small>`;
 progress('calories',sums.calories/db.settings.calorieGoal);progress('protein',sums.protein/db.settings.proteinGoal);progress('carbs',sums.carbs/250);progress('salt',sums.salt/6);
 $('#caloriesGoalText').textContent=`Ziel ${db.settings.calorieGoal.toLocaleString('de-DE')} kcal`;$('#proteinGoalText').textContent=`Ziel ${db.settings.proteinGoal} g`;
 $('#foodEntries').innerHTML=fs.length?fs.map(f=>`<div class="entry"><div><b>${esc(f.name)}</b><small>${esc(f.meal)} · ${esc(f.amount||'Menge offen')} · ${fmt(f.protein,0)} g Protein · ${fmt(f.salt)} g Salz</small></div><div class="entry-right"><strong>${Math.round(f.calories)} kcal</strong><button class="secondary-btn mini-btn" onclick="copyFood('${f.id}')">Kopieren</button><button class="delete-btn" onclick="remove('foods','${f.id}')">×</button></div></div>`).join(''):'<p class="empty">Für diesen Tag sind noch keine Mahlzeiten eingetragen.</p>';
 $('#weightEntries').innerHTML=w.length?w.slice(0,6).map(x=>`<div class="entry"><div><b>${fmt(x.value)} kg</b><small>${new Date(x.date+'T12:00:00').toLocaleDateString('de-DE')} · ${esc(x.time)} ${esc(x.note)}</small></div><button class="delete-btn" onclick="remove('weights','${x.id}')">×</button></div>`).join(''):'<p class="empty">Noch keine Gewichtswerte.</p>';
}
function progress(id,v){$('#'+id+'Bar').style.width=`${Math.max(0,Math.min(v*100,100))}%`}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function drawChart(data){const c=$('#weightChart'),r=c.getBoundingClientRect(),dpr=devicePixelRatio||1;c.width=r.width*dpr;c.height=r.height*dpr;const ctx=c.getContext('2d');ctx.scale(dpr,dpr);ctx.clearRect(0,0,r.width,r.height);if(data.length<2){ctx.fillStyle='#c2d8ca';ctx.font='12px sans-serif';ctx.fillText('Trage weitere Werte ein, um deinen Verlauf zu sehen.',5,35);return}const vals=data.map(x=>x.value),min=Math.min(...vals)-.5,max=Math.max(...vals)+.5;const px=i=>12+i*(r.width-24)/(data.length-1),py=v=>10+(max-v)*(r.height-30)/(max-min);ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=1;for(let i=0;i<3;i++){let y=15+i*(r.height-30)/2;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(r.width,y);ctx.stroke()}ctx.beginPath();data.forEach((v,i)=>i?ctx.lineTo(px(i),py(v.value)):ctx.moveTo(px(i),py(v.value)));ctx.strokeStyle='#9fe0b8';ctx.lineWidth=2.8;ctx.lineJoin='round';ctx.stroke();data.forEach((v,i)=>{ctx.beginPath();ctx.arc(px(i),py(v.value),3.2,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill()})}
$('#exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`abnehm-tracker-backup-${today()}.json`;a.click();URL.revokeObjectURL(a.href);toast('Backup exportiert')};
$('#importBtn').onclick=()=>$('#importFile').click();
$('#importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const incoming=JSON.parse(await f.text());if(!incoming.settings||!Array.isArray(incoming.weights)||!Array.isArray(incoming.foods))throw Error();if(confirm('Vorhandene Daten durch dieses Backup ersetzen?')){db=incoming;save();toast('Backup importiert')}}catch{alert('Diese Datei ist kein gültiges Tracker-Backup.')}e.target.value=''};

// Barcode lookup: camera decoder + Open Food Facts product database
let html5Scanner=null, scannedProduct=null, scannedMissing=[];
const scannerDialog=$('#scannerModal');
function scannerStatus(t){$('#scannerStatus').textContent=t}
async function stopScanner(){if(html5Scanner){try{if(html5Scanner.isScanning)await html5Scanner.stop();}catch{}try{await html5Scanner.clear()}catch{}html5Scanner=null}}
async function startScanner(){
 scannedProduct=null;scannedMissing=[];$('#productPreview').hidden=true;$('#scanQuantityWrap').hidden=true;$('#useProduct').disabled=true;$('#manualBarcode').value='';scannerStatus('Kamera wird gestartet …');
 if(!navigator.mediaDevices?.getUserMedia){scannerStatus('Kamerazugriff nicht verfügbar. Bitte Barcode manuell eingeben.');return}
 if(!window.Html5Qrcode){scannerStatus('Scanner-Bibliothek konnte nicht geladen werden. Bitte Barcode manuell eingeben.');return}
 try{
  html5Scanner=new Html5Qrcode('scannerReader');
  await html5Scanner.start({facingMode:'environment'},{fps:10,qrbox:{width:260,height:130}},async code=>{await stopScanner();$('#manualBarcode').value=code;await lookupProduct(code)},()=>{});
  scannerStatus('Kamera aktiv – Barcode in den Rahmen halten.');
 }catch(e){scannerStatus('Kamera konnte nicht gestartet werden. Erlaube Safari den Kamerazugriff oder gib den Barcode manuell ein.')}
}
function updateProductPreview(missing=scannedMissing){
 if(!scannedProduct)return;const q=Math.max(0,Number($('#scanQuantity').value)||0)/100;const p=scannedProduct;
 const scaled=k=>p[k]===null?'–':(p[k]*q).toFixed(k==='salt'?2:1).replace('.',',');
 $('#productPreview').innerHTML=`<b>${esc(p.name)}</b><small>${esc(p.brand)} · ${$('#scanQuantity').value||0} g</small><p>${scaled('calories')} kcal · Protein ${scaled('protein')} g · KH ${scaled('carbs')} g · Fett ${scaled('fat')} g · Salz ${scaled('salt')} g</p>${missing.length?'<small>Einige Nährwerte fehlen in der Datenbank.</small>':''}`;
}
$('#scanQuantity').addEventListener('input',()=>updateProductPreview());
async function lookupProduct(code){
 code=String(code||'').replace(/\D/g,'');if(code.length<8){scannerStatus('Bitte einen gültigen Barcode eingeben.');return}
 scannerStatus('Produkt wird gesucht …');$('#useProduct').disabled=true;$('#productPreview').hidden=true;
 const fields='code,product_name,product_name_de,generic_name,brands,nutriments,image_front_small_url,image_url';
 try{
  let data=null,lastError=null;
  // Current documented v3 endpoint; use v2 as compatibility fallback.
  for(const url of [
   `https://world.openfoodfacts.org/api/v3/product/${encodeURIComponent(code)}?fields=${fields}&lc=de&cc=de`,
   `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${fields}`
  ]){
   try{
    const response=await fetch(url,{method:'GET',mode:'cors',cache:'no-store',headers:{'Accept':'application/json'}});
    if(!response.ok)throw Error(`HTTP ${response.status}`);
    const candidate=await response.json();
    if(candidate.status===1&&candidate.product){data=candidate;break}
    lastError=Error('notfound');
   }catch(err){lastError=err}
  }
  if(!data){if(lastError?.message==='notfound')throw Error('notfound');throw Error('network')}
  const p=data.product,n=p.nutriments||{};
  const val=(...keys)=>{for(const k of keys){const v=n[k];if(v!==undefined&&v!==null&&v!==''){const parsed=Number(v);if(Number.isFinite(parsed))return parsed}}return null};
  const kcal=val('energy-kcal_100g','energy-kcal_value');
  const energy=val('energy_100g');
  scannedProduct={name:p.product_name_de||p.product_name||p.generic_name||'Unbekanntes Produkt',brand:p.brands||'',barcode:code,calories:kcal??(energy!==null?energy/4.184:null),protein:val('proteins_100g'),carbs:val('carbohydrates_100g'),fat:val('fat_100g'),salt:val('salt_100g'),image:p.image_front_small_url||p.image_url||''};
  const missing=['calories','protein','carbs','fat','salt'].filter(k=>scannedProduct[k]===null);scannedMissing=missing;
  $('#scanQuantity').value=100;$('#scanQuantityWrap').hidden=false;
  updateProductPreview(missing);
  $('#productPreview').hidden=false;$('#useProduct').disabled=false;scannerStatus('Produkt gefunden. Menge anpassen und Angaben mit der Verpackung vergleichen.');
 }catch(e){
  scannerStatus(e.message==='notfound'?'Barcode erkannt, aber dieses Produkt ist nicht in Open Food Facts hinterlegt. Du kannst es manuell eintragen.':'Datenbank gerade nicht erreichbar. Bitte Verbindung prüfen oder Barcode manuell eingeben.');
 }
}
$('#openScanner').addEventListener('click',()=>{scannerDialog.showModal();startScanner()});
scannerDialog.querySelector('.close').addEventListener('click',async()=>{await stopScanner();scannerDialog.close()});
scannerDialog.addEventListener('click',async e=>{if(e.target===scannerDialog){await stopScanner();scannerDialog.close()}});
$('#lookupBarcode').addEventListener('click',()=>lookupProduct($('#manualBarcode').value));
$('#useProduct').addEventListener('click',async()=>{
 if(!scannedProduct)return;const p=scannedProduct;await stopScanner();scannerDialog.close();
 const f=$('#foodForm');const grams=Math.max(0,Number($('#scanQuantity').value)||0);const factor=grams/100;
 f.elements.name.value=p.name;f.elements.amount.value=`${grams} g`;f.elements.meal.value='Snack';
 if(p.calories!==null)f.elements.calories.value=Math.round(p.calories*factor);if(p.protein!==null)f.elements.protein.value=(p.protein*factor).toFixed(1);if(p.carbs!==null)f.elements.carbs.value=(p.carbs*factor).toFixed(1);if(p.fat!==null)f.elements.fat.value=(p.fat*factor).toFixed(1);if(p.salt!==null)f.elements.salt.value=(p.salt*factor).toFixed(2);
 open('foodModal');f.elements.name.value=p.name;f.elements.amount.value=`${grams} g`;
});

window.remove=remove;window.copyFood=copyFood;renderTemplates();render();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
