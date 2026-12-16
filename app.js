(function(){
"use strict";
const KEY="nomadly-v2";
const MODES={
 velo:{label:"Vélo",detailLabel:"Type de vélo",details:["Vélo de voyage","VTT","Vélo électrique","Cargo ou remorque enfant"],destination:"Algarve, Portugal",items:[["Kit réparation vélo",1,"commun"],["Chambres à air",2,"commun"],["Pompe",1,"commun"],["Casques",0,"parPersonne"],["Gourdes",0,"parPersonne"],["Sacoches ou sac de portage",0,"parAdulte"],["Antivol vélo",1,"commun"]]},
 van:{label:"Van ou camping-car",detailLabel:"Places carte grise et couchages",details:["2 places, 2 couchages","4 places, 4 couchages","5 places, 4 couchages","6 places, 6 couchages"],destination:"Côte Vicentine, Portugal",items:[["Papiers du véhicule",1,"commun"],["Câble électrique",1,"commun"],["Tuyau de remplissage d'eau",1,"commun"],["Produits pour les toilettes",1,"commun"],["Lampe torche",1,"commun"],["Draps et oreillers",0,"parPersonne"]]},
 pied:{label:"À pied",detailLabel:"Format de bagage",details:["Sac 30 litres","Sac 40 litres","Sac 50 litres","Sac enfant"],destination:"Chemin côtier, Portugal",items:[["Chaussures de marche",0,"parPersonne"],["Bâtons de marche",0,"parAdulte"],["Gourdes",0,"parPersonne"],["Carte ou trace hors ligne",1,"commun"],["Trousse de premiers soins",1,"commun"],["Sac à dos",0,"parPersonne"]]},
 roadtrip:{label:"Road trip",detailLabel:"Type de véhicule",details:["Voiture","Voiture avec coffre de toit","Location sur place","Train puis voiture"],destination:"Algarve, Portugal",items:[["Papiers du véhicule",1,"commun"],["Chargeurs de téléphone",1,"commun"],["Support téléphone",1,"commun"],["Sac isotherme",1,"commun"],["Gourdes",0,"parPersonne"],["Trousse de premiers soins",1,"commun"]]}
};
const WAITLIST={avion:"Avion",bateau:"Bateau",kayak:"Kayak"};
function demo(profile){
 const family=profile!=="groupe";
 return {
  profile:family?"famille":"groupe",
  destination:"Algarve, Portugal",start:"2027-07-06",end:"2027-07-17",laundry:"parfois",
  mode:"velo",detail:"Cargo ou remorque enfant",couchage:"Camping",portage:"Sacoches arrière et remorque enfant",
  participants:family?[{name:"Papa",type:"adulte"},{name:"Maman",type:"adulte"},{name:"Léa",type:"enfant"},{name:"Tom",type:"enfant"}]:[{name:"Alex",type:"adulte"},{name:"Sam",type:"adulte"},{name:"Nina",type:"adulte"}],
  items:[],budget:{total:1200,transport:320,hebergement:360,nourriture:480,activites:0,materiel:40},
  noma:{child:family?"Léa":"",decor:"La côte et la plage",vehicle:"Vélo",objects:["Casque","Gourde"]}
 };
}
function days(s){const a=new Date(s.start+"T12:00:00"),b=new Date(s.end+"T12:00:00");if(isNaN(a)||isNaN(b)||b<a)return 1;return Math.round((b-a)/86400000)+1}
function generated(s){
 const d=days(s),people=s.participants.length,adults=s.participants.filter(p=>p.type==="adulte").length;
 const clothes=s.laundry==="oui"?Math.min(4,d):s.laundry==="parfois"?Math.min(6,d):Math.min(10,d);
 const base=[
  ["Tente ou abri commun",s.couchage==="Camping"||s.couchage==="Bivouac"?1:0],
  ["Réchaud et popote",s.couchage==="Hôtel ou gîte"?0:1],
  ["Trousse de secours",1],["Batterie externe",1],["Lampe frontale",people],
  ["Tenues de rechange par personne",clothes],["Affaires de toilette",people],
  ["Serviettes",people],["Maillots de bain",people],["Crème solaire",1],
  ["Documents d'identité",people],["Nourriture du premier jour",1]
 ];
 const modeItems=(MODES[s.mode]?MODES[s.mode].items:[]).map(([name,qty,kind])=>[name,kind==="parPersonne"?people:kind==="parAdulte"?adults:qty]);
 const seen=new Set(),out=[];
 base.concat(modeItems).forEach(([name,qty],i)=>{
  if(!qty||seen.has(name.toLowerCase()))return;seen.add(name.toLowerCase());
  out.push({id:"g"+i+"-"+name.toLowerCase().replace(/[^a-z0-9]+/gi,"-"),name,qty,owner:s.participants[i%s.participants.length].name,status:i%4===0?"deja":"a-acheter",done:i<4,generated:true,volume:Math.max(1,Math.round(qty*1.5))});
 });
 return out;
}
function load(){
 try{
  const q=new URLSearchParams(location.search).get("voyage");
  if(q){const parsed=JSON.parse(decodeURIComponent(escape(atob(q))));if(parsed&&parsed.participants){localStorage.setItem(KEY,JSON.stringify(parsed));return parsed}}
  const raw=localStorage.getItem(KEY);if(raw){const s=JSON.parse(raw);if(s&&s.participants)return s}
 }catch(e){}
 const s=demo("famille");s.items=generated(s);return s;
}
let state=load();if(!state.items||!state.items.length)state.items=generated(state);
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function eur(v){return new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(Number(v)||0)}
function shareUrl(){const clean=JSON.parse(JSON.stringify(state));const encoded=btoa(unescape(encodeURIComponent(JSON.stringify(clean))));return location.origin+location.pathname+"?voyage="+encoded+"#prototype"}
function setProfile(profile){
 const custom=state.items.filter(i=>!i.generated);
 const fresh=demo(profile);fresh.destination=state.destination;fresh.start=state.start;fresh.end=state.end;fresh.mode=state.mode;fresh.detail=state.detail;fresh.couchage=state.couchage;fresh.portage=state.portage;fresh.laundry=state.laundry;
 state=fresh;state.items=generated(state).concat(custom.filter(c=>!state.items.some(i=>i.name.toLowerCase()===c.name.toLowerCase())));
 save();renderAll();
}
function regenerate(){
 const custom=state.items.filter(i=>!i.generated);const gen=generated(state);
 state.items=gen.concat(custom.filter(c=>!gen.some(i=>i.name.toLowerCase()===c.name.toLowerCase())));save();renderAll();
}
function participantOptions(selected){
 return '<option value="">Personne pour le moment</option>'+state.participants.map(p=>'<option value="'+esc(p.name)+'"'+(p.name===selected?" selected":"")+'>'+esc(p.name)+' prend</option>').join("");
}
function renderPrototype(){
 const root=document.getElementById("prototype-app");if(!root)return;
 const d=days(state),done=state.items.filter(i=>i.done).length,unassigned=state.items.filter(i=>!i.owner).length;
 const spent=["transport","hebergement","nourriture","activites","materiel"].reduce((a,k)=>a+(Number(state.budget[k])||0),0);
 const remaining=(Number(state.budget.total)||0)-spent;
 root.innerHTML=`
 <div class="choice-row" role="group" aria-label="Profil du voyage">
  <button class="choice" data-profile="famille" aria-pressed="${state.profile==="famille"}">Famille avec enfants</button>
  <button class="choice" data-profile="groupe" aria-pressed="${state.profile==="groupe"}">Groupe d'amis</button>
  <button class="choice" disabled title="Prévu en V2">Solo, bientôt en V2</button>
 </div>
 <div class="grid2">
  <div>
   <h3>1. Où va-t-on ?</h3>
   <div class="form-grid">
    <div><label for="f-destination">Destination</label><input id="f-destination" value="${esc(state.destination)}"></div>
    <div><label for="f-laundry">Lessive possible en route ?</label><select id="f-laundry">${["oui","parfois","non"].map(v=>`<option ${state.laundry===v?"selected":""}>${v}</option>`).join("")}</select></div>
    <div><label for="f-start">Départ</label><input id="f-start" type="date" value="${esc(state.start)}"></div>
    <div><label for="f-end">Retour</label><input id="f-end" type="date" value="${esc(state.end)}"></div>
   </div><p class="note">${d} jours, ${Math.max(0,d-1)} nuits. Les quantités suivent la durée et la lessive.</p>
   <h3>2. Comment voyagez-vous ?</h3><p class="note">On ne prépare pas un vélo comme un van.</p>
   <div class="choice-row">${Object.entries(MODES).map(([k,v])=>`<button class="choice" data-mode="${k}" aria-pressed="${state.mode===k}">${v.label}</button>`).join("")}</div>
   <div class="form-grid">
    <div><label for="f-detail">${MODES[state.mode].detailLabel}</label><select id="f-detail">${MODES[state.mode].details.map(v=>`<option ${state.detail===v?"selected":""}>${v}</option>`).join("")}</select></div>
    <div><label for="f-couchage">Couchage</label><select id="f-couchage">${["Camping","Bivouac","Hôtel ou gîte","Chez l'habitant"].map(v=>`<option ${state.couchage===v?"selected":""}>${v}</option>`).join("")}</select></div>
    <div><label for="f-portage">Portage</label><input id="f-portage" value="${esc(state.portage)}"></div>
   </div>
   <h3>3. Avec qui ?</h3>
   <div class="avatars">${state.participants.map(p=>`<span class="avatar"><i>${esc(p.name.slice(0,1))}</i>${esc(p.name)} · ${p.type}</span>`).join("")}</div>
   <div class="form-grid"><div><label for="new-person">Prénom</label><input id="new-person" placeholder="Ex. Mamie"></div>
   <div><label for="new-person-type">Adulte ou enfant</label><select id="new-person-type"><option value="adulte">Adulte</option><option value="enfant">Enfant</option></select></div></div>
   <p><button class="btn ghost small" id="add-person" type="button">Ajouter un voyageur</button></p>
  </div>
  <div>
   <h3>4. Qui prend quoi ?</h3>
   <p><strong>${done} sur ${state.items.length} éléments prêts</strong> · ${unassigned} sans responsable</p>
   <div class="progress" aria-label="Avancement"><i style="width:${state.items.length?Math.round(done/state.items.length*100):0}%"></i></div>
   <div id="items">${state.items.map((item,i)=>`
    <div class="item ${item.done?"done":""}">
     <input type="checkbox" data-done="${i}" ${item.done?"checked":""} aria-label="Prêt : ${esc(item.name)}">
     <div><span class="item-name"><strong>${esc(item.name)}</strong> × ${item.qty}</span>
      <div class="item-controls">
       <select data-owner="${i}" aria-label="Qui prend ${esc(item.name)}">${participantOptions(item.owner)}</select>
       <select data-status="${i}" aria-label="État de ${esc(item.name)}">${[["deja","Je l'ai déjà"],["a-acheter","À acheter"],["a-louer","À louer"],["a-emprunter","À emprunter"]].map(([v,l])=>`<option value="${v}" ${item.status===v?"selected":""}>${l}</option>`).join("")}</select>
       <button class="icon-btn" data-remove="${i}" type="button" aria-label="Retirer ${esc(item.name)}">×</button>
      </div></div>
    </div>`).join("")}</div>
   <div class="form-grid"><div><label for="new-item">Ajouter un élément</label><input id="new-item" placeholder="Ex. Peluche de voyage"></div>
   <div><label for="new-item-qty">Quantité</label><input id="new-item-qty" type="number" min="1" value="1"></div></div>
   <p><button class="btn ghost small" id="add-item" type="button">Ajouter à la liste</button>
   <button class="btn ghost small" id="regen" type="button">Régénérer depuis mes choix</button>
   <button class="btn ghost small" id="reset" type="button">Réinitialiser</button></p>
  </div>
 </div>
 <div class="grid2" style="margin-top:24px">
  <div class="card" style="box-shadow:none"><h3>Budget du voyage</h3>
   ${[["total","Budget total"],["transport","Transport"],["hebergement","Hébergement"],["nourriture","Nourriture"],["activites","Activités"],["materiel","Matériel"]].map(([k,l])=>`<div class="budget-row"><label for="b-${k}">${l}</label><input id="b-${k}" data-budget="${k}" type="number" min="0" value="${Number(state.budget[k])||0}"></div>`).join("")}
   <div class="budget-total"><div>Dépenses prévues : ${eur(spent)}</div><strong>Reste : ${eur(remaining)}</strong><div>${eur(spent/Math.max(1,state.participants.length))} par voyageur</div>${remaining<0?'<div>Budget dépassé, à ajuster ensemble.</div>':""}</div>
  </div>
  <div class="card" style="box-shadow:none"><h3>Partager avec ta famille</h3>
   <p>Un lien suffit pour montrer le voyage, la liste et le budget.</p>
   <p class="warning"><strong>Attention :</strong> toute personne qui possède le lien peut voir ce voyage. Envoie-le seulement aux personnes du voyage.</p>
   <p style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="copy-share" type="button">Copier le lien</button>
   <a class="btn orange" id="wa-share" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent("Voici notre voyage nomadly, qui prend quoi ? "+shareUrl())}">Partager sur WhatsApp</a>
   <button class="btn ghost" id="native-share" type="button">Partager le voyage</button></p>
   <p class="note" id="share-feedback" role="status"></p>
   <h3>Rappels du voyage</h3><p>J-21 : vérifier le matériel et les réservations.<br>J-3 : documents, lessive et révision du matériel.<br>La veille : charger les lampes et les téléphones, remplir les gourdes, fermer les sacs.</p>
  </div>
 </div>`;
 root.querySelectorAll("[data-profile]").forEach(b=>b.onclick=()=>setProfile(b.dataset.profile));
 root.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{state.mode=b.dataset.mode;state.detail=MODES[state.mode].details[0];regenerate()});
 const bind=(id,fn)=>{const el=document.getElementById(id);if(el)el.onchange=()=>fn(el.value)};
 bind("f-destination",v=>{state.destination=v;save()});bind("f-start",v=>{state.start=v;regenerate()});bind("f-end",v=>{state.end=v;regenerate()});
 bind("f-laundry",v=>{state.laundry=v;regenerate()});bind("f-detail",v=>{state.detail=v;save()});bind("f-couchage",v=>{state.couchage=v;regenerate()});bind("f-portage",v=>{state.portage=v;save()});
 root.querySelectorAll("[data-done]").forEach(el=>el.onchange=()=>{state.items[+el.dataset.done].done=el.checked;save();renderAll()});
 root.querySelectorAll("[data-owner]").forEach(el=>el.onchange=()=>{state.items[+el.dataset.owner].owner=el.value;save();renderAll()});
 root.querySelectorAll("[data-status]").forEach(el=>el.onchange=()=>{state.items[+el.dataset.status].status=el.value;save()});
 root.querySelectorAll("[data-remove]").forEach(el=>el.onclick=()=>{state.items.splice(+el.dataset.remove,1);save();renderAll()});
 root.querySelectorAll("[data-budget]").forEach(el=>el.onchange=()=>{state.budget[el.dataset.budget]=Number(el.value)||0;save();renderAll()});
 document.getElementById("add-person").onclick=()=>{const name=document.getElementById("new-person").value.trim();if(!name)return;if(state.participants.some(p=>p.name.toLowerCase()===name.toLowerCase()))return alert("Ce prénom est déjà dans le voyage.");state.participants.push({name,type:document.getElementById("new-person-type").value});regenerate()};
 document.getElementById("add-item").onclick=()=>{const name=document.getElementById("new-item").value.trim();if(!name)return;if(state.items.some(i=>i.name.toLowerCase()===name.toLowerCase()))return alert("Cet élément est déjà dans la liste, sans doublon.");state.items.push({id:"c"+Date.now(),name,qty:Math.max(1,Number(document.getElementById("new-item-qty").value)||1),owner:"",status:"a-acheter",done:false,generated:false,volume:2});save();renderAll()};
 document.getElementById("regen").onclick=regenerate;
 document.getElementById("reset").onclick=()=>{if(confirm("Réinitialiser le voyage de démonstration ? Tes changements sur cet appareil seront effacés.")){state=demo("famille");state.items=generated(state);save();renderAll()}};
 document.getElementById("copy-share").onclick=async()=>{try{await navigator.clipboard.writeText(shareUrl());document.getElementById("share-feedback").textContent="Lien copié. Envoie-le seulement aux personnes du voyage."}catch(e){prompt("Copie ce lien :",shareUrl())}};
 document.getElementById("native-share").onclick=async()=>{const url=shareUrl();if(navigator.share){try{await navigator.share({title:"Notre voyage nomadly",text:"Qui prend quoi ? Voici notre liste de voyage.",url})}catch(e){}}else{try{await navigator.clipboard.writeText(url);document.getElementById("share-feedback").textContent="Lien copié. Envoie-le seulement aux personnes du voyage."}catch(e){prompt("Copie ce lien :",url)}}};
}
function renderNoma(){
 const root=document.getElementById("noma-app");if(!root)return;
 const objects=["Casque","Gourde","Lampe frontale","Maillot de bain","Carnet de jeux","Pull chaud","Casquette","Kit réparation"];
 const selected=state.noma.objects||[];
 root.innerHTML=`
 <div class="form-grid">
  <div><label for="noma-child">Prénom de l'enfant</label><input id="noma-child" value="${esc(state.noma.child)}" placeholder="Ex. Léa"></div>
  <div><label for="noma-decor">Décor du voyage</label><select id="noma-decor">${["La côte et la plage","La montagne","La forêt","Les villages"].map(v=>`<option ${state.noma.decor===v?"selected":""}>${v}</option>`).join("")}</select></div>
  <div><label for="noma-vehicle">Véhicule</label><select id="noma-vehicle">${["Vélo","Van","Camping-car","À pied","Voiture"].map(v=>`<option ${state.noma.vehicle===v?"selected":""}>${v}</option>`).join("")}</select></div>
 </div>
 <p><strong>${esc(state.noma.child||"Ton enfant")}, aide Noma à remplir ton sac.</strong> Chaque objet choisi vaut une étoile.</p>
 <div class="check-grid">${objects.map(o=>`<label class="check-card"><input type="checkbox" data-noma-object="${esc(o)}" ${selected.includes(o)?"checked":""}> ${esc(o)}</label>`).join("")}</div>
 <p class="stars" aria-label="${selected.length} étoiles">${"★".repeat(selected.length)}${"☆".repeat(Math.max(0,8-selected.length))}</p>
 <div class="success"><strong>Mission de ${esc(state.noma.child||"ton enfant")}</strong><br>Décor : ${esc(state.noma.decor)} · Véhicule : ${esc(state.noma.vehicle)}<br>Objets : ${selected.length?esc(selected.join(", ")):"aucun pour le moment"}<br>Tes choix arrivent dans la liste de Papa et Maman. Personne d'autre ne te voit.</div>
 <p><button class="btn orange" id="noma-send" type="button">Envoyer la mission dans Qui prend quoi</button></p>
 <p class="note" id="noma-feedback" role="status"></p>`;
 const sync=()=>{state.noma.child=document.getElementById("noma-child").value.trim();state.noma.decor=document.getElementById("noma-decor").value;state.noma.vehicle=document.getElementById("noma-vehicle").value;state.noma.objects=[...root.querySelectorAll("[data-noma-object]:checked")].map(el=>el.dataset.nomaObject);save()};
 root.querySelectorAll("input,select").forEach(el=>el.onchange=()=>{sync();renderNoma()});
 document.getElementById("noma-send").onclick=()=>{
  sync();const child=state.noma.child||"Enfant";
  if(!state.participants.some(p=>p.name===child))state.participants.push({name:child,type:"enfant"});
  let added=0;state.noma.objects.forEach(name=>{const found=state.items.find(i=>i.name.toLowerCase()===name.toLowerCase());if(found){found.owner=child}else{state.items.push({id:"n"+Date.now()+added,name,qty:1,owner:child,status:"a-acheter",done:false,generated:false,volume:1});added++}});
  save();renderPrototype();document.getElementById("noma-feedback").textContent="Mission envoyée : "+child+", "+state.noma.decor+", "+state.noma.vehicle+", "+state.noma.objects.length+" objets assignés dans Qui prend quoi.";
  document.getElementById("prototype").scrollIntoView({behavior:"smooth"});
 };
}
function renderMission(){
 const root=document.getElementById("mission-app");if(!root)return;
 const params=new URLSearchParams(location.search);const asked=params.get("univers");
 if(asked&&WAITLIST[asked]){
  root.innerHTML=`<div class="card"><span class="pill">Liste d'attente</span><h2>${WAITLIST[asked]}, bientôt</h2><p>Cet univers n'est pas encore ouvert dans la V1. Laisse ton e-mail dans la bêta et on te prévient quand il ouvre.</p><p><a class="btn" href="index.html#beta">Rejoindre la liste d'attente</a> <a class="btn ghost" href="equipement.html?univers=velo">Voir Mission Sac vélo</a></p></div>`;return;
 }
 if(asked&&MODES[asked]&&asked!==state.mode){state.mode=asked;state.detail=MODES[asked].details[0];state.destination=MODES[asked].destination;const custom=state.items.filter(i=>!i.generated);state.items=generated(state).concat(custom);save()}
 const items=state.items;const done=items.filter(i=>i.done).length;const volume=items.reduce((a,i)=>a+(Number(i.volume)||1)*(Number(i.qty)||1),0);
 root.innerHTML=`
 <div class="form-grid">
  <div><label for="m-mode">Univers</label><select id="m-mode">${Object.entries(MODES).map(([k,v])=>`<option value="${k}" ${state.mode===k?"selected":""}>${v.label}</option>`).join("")}</select></div>
  <div><label for="m-destination">Destination</label><input id="m-destination" value="${esc(state.destination)}"></div>
  <div><label for="m-people">Voyageurs</label><input id="m-people" type="number" min="1" max="12" value="${state.participants.length}"></div>
  <div><label for="m-detail">${MODES[state.mode].detailLabel}</label><select id="m-detail">${MODES[state.mode].details.map(v=>`<option ${state.detail===v?"selected":""}>${v}</option>`).join("")}</select></div>
  <div><label for="m-start">Départ</label><input id="m-start" type="date" value="${esc(state.start)}"></div>
  <div><label for="m-end">Retour</label><input id="m-end" type="date" value="${esc(state.end)}"></div>
 </div>
 <p><span class="pill green">${esc(state.destination)}</span> <span class="pill">${days(state)} jours</span> <span class="pill">${state.participants.length} voyageurs</span></p>
 <p><strong>${done} sur ${items.length} éléments prêts</strong> · environ ${volume} litres au total · ${Math.round(volume/Math.max(1,state.participants.length))} litres par voyageur</p>
 <div class="progress"><i style="width:${items.length?Math.round(done/items.length*100):0}%"></i></div>
 <div>${items.map((item,i)=>`<div class="item ${item.done?"done":""}"><input type="checkbox" data-m-done="${i}" ${item.done?"checked":""} aria-label="Prêt : ${esc(item.name)}"><div><span class="item-name"><strong>${esc(item.name)}</strong> × ${item.qty} · environ ${(Number(item.volume)||1)*item.qty} L</span><div class="item-controls"><select data-m-owner="${i}" aria-label="Qui prend ${esc(item.name)}">${participantOptions(item.owner)}</select></div></div></div>`).join("")}</div>
 <div class="form-grid"><div><label for="m-new">Ajouter un élément</label><input id="m-new" placeholder="Ex. Jeu de cartes"></div><div><label for="m-new-qty">Quantité</label><input id="m-new-qty" type="number" min="1" value="1"></div></div>
 <p style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn ghost" id="m-add" type="button">Ajouter</button>
 <a class="btn" href="index.html#prototype">Voir dans Qui prend quoi</a>
 <button class="btn orange" id="m-share" type="button">Copier le lien du voyage</button></p>
 <p class="warning">Toute personne qui possède le lien peut voir ce voyage. Envoie-le seulement aux personnes du voyage.</p>
 <p class="note" id="m-feedback" role="status"></p>`;
 document.getElementById("m-mode").onchange=e=>{state.mode=e.target.value;state.detail=MODES[state.mode].details[0];state.destination=MODES[state.mode].destination;regenerate()};
 document.getElementById("m-destination").onchange=e=>{state.destination=e.target.value;save();renderMission()};
 document.getElementById("m-detail").onchange=e=>{state.detail=e.target.value;save()};
 document.getElementById("m-start").onchange=e=>{state.start=e.target.value;regenerate()};
 document.getElementById("m-end").onchange=e=>{state.end=e.target.value;regenerate()};
 document.getElementById("m-people").onchange=e=>{
  const wanted=Math.max(1,Math.min(12,Number(e.target.value)||1));
  while(state.participants.length<wanted)state.participants.push({name:"Voyageur "+(state.participants.length+1),type:"adulte"});
  if(state.participants.length>wanted)state.participants=state.participants.slice(0,wanted);
  regenerate();
 };
 root.querySelectorAll("[data-m-done]").forEach(el=>el.onchange=()=>{state.items[+el.dataset.mDone].done=el.checked;save();renderMission()});
 root.querySelectorAll("[data-m-owner]").forEach(el=>el.onchange=()=>{state.items[+el.dataset.mOwner].owner=el.value;save();renderMission()});
 document.getElementById("m-add").onclick=()=>{const name=document.getElementById("m-new").value.trim();if(!name)return;if(state.items.some(i=>i.name.toLowerCase()===name.toLowerCase()))return alert("Cet élément est déjà dans la liste, sans doublon.");state.items.push({id:"c"+Date.now(),name,qty:Math.max(1,Number(document.getElementById("m-new-qty").value)||1),owner:"",status:"a-acheter",done:false,generated:false,volume:2});save();renderMission()};
 document.getElementById("m-share").onclick=async()=>{const url=location.origin+"/index.html?voyage="+btoa(unescape(encodeURIComponent(JSON.stringify(state))))+"#prototype";try{await navigator.clipboard.writeText(url);document.getElementById("m-feedback").textContent="Lien copié. Envoie-le seulement aux personnes du voyage."}catch(e){prompt("Copie ce lien :",url)}};
}
function renderBeta(){
 const form=document.getElementById("beta-form");if(!form)return;
 form.addEventListener("submit",async e=>{
  e.preventDefault();const msg=document.getElementById("beta-message");const data=new FormData(form);
  const email=String(data.get("email")||"").trim(),mode=String(data.get("mode")||"");
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){msg.textContent="Écris une adresse e-mail valide, par exemple toi@exemple.com.";return}
  msg.textContent="Envoi en cours...";
  try{
   const cfg=window.NOMADLY_CONFIG||{};
   if(cfg.supabaseUrl&&cfg.supabaseAnonKey){
    const r=await fetch(cfg.supabaseUrl.replace(/\/$/,"")+"/rest/v1/beta_signups",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json",apikey:cfg.supabaseAnonKey,Authorization:"Bearer "+cfg.supabaseAnonKey,Prefer:"return=minimal"},body:JSON.stringify({email,travel_mode:mode||null,source:"website"})});
    if(!r.ok&&r.status!==409)throw new Error("beta");
   }else{
    const r=await fetch("https://formsubmit.co/ajax/nomadly.portugal@gmail.com",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({email,mode,_subject:"Inscription à la bêta nomadly",_template:"table",_captcha:"false"})});
    const result=await r.json().catch(()=>({}));
    if(!r.ok||String(result.success)!=="true")throw new Error(result.message||"beta");
   }
   msg.textContent="Inscription enregistrée. Merci, on t'écrit quand ta version ouvre.";form.reset();
  }catch(err){msg.textContent="L'envoi n'a pas marché. Écris-nous à nomadly.portugal@gmail.com et on t'ajoute à la bêta."}
 });
}
function renderAll(){renderPrototype();renderNoma();renderMission()}
document.addEventListener("DOMContentLoaded",()=>{renderAll();renderBeta()});
})();
