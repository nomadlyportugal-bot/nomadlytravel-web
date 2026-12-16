(function(){
"use strict";
var MODES={
 velo:{label:"Vélo",items:[["Kit réparation vélo",1,"commun"],["Chambres à air",2,"commun"],["Pompe",1,"commun"],["Antivol vélo",1,"commun"],["Casque",0,"personne"],["Gourde",0,"personne"],["Sacoche ou sac de portage",0,"adulte"]]},
 van:{label:"Van ou camping-car",items:[["Draps et oreiller",0,"personne"],["Pyjama",0,"personne"],["Serviette",0,"personne"],["Gourde",0,"personne"],["Jeux et livres des enfants",1,"commun"],["Sac pour le linge sale",1,"commun"],["Lampe torche",1,"commun"],["Papiers du véhicule",1,"commun"]]},
 pied:{label:"À pied",items:[["Carte ou trace hors ligne",1,"commun"],["Trousse de premiers soins",1,"commun"],["Chaussures de marche",0,"personne"],["Sac à dos",0,"personne"],["Gourde",0,"personne"],["Bâtons de marche",0,"adulte"]]},
 roadtrip:{label:"Road trip",items:[["Papiers du véhicule",1,"commun"],["Chargeurs de téléphone",1,"commun"],["Support téléphone",1,"commun"],["Sac isotherme",1,"commun"],["Gourde",0,"personne"],["Sac de voyage",0,"personne"]]}
};
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function eur(v){return new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(Number(v)||0)}
function generate(s){
 var people=s.adults+s.kids, clothes=s.laundry==="oui"?Math.min(4,s.days):s.laundry==="parfois"?Math.min(6,s.days):Math.min(10,s.days);
 var items=[];
 function add(name,qty,who){if(qty>0)items.push({name:name,qty:qty,who:who,done:false})}
 if(s.couchage==="Camping"||s.couchage==="Bivouac"){add("Tente ou abri commun",1,"commun");add("Réchaud et popote",1,"commun")}
 add("Trousse de secours",1,"commun");add("Batterie externe",1,"commun");add("Documents et moyens de paiement",1,"commun");
 MODES[s.mode].items.forEach(function(it){
  var q=it[2]==="personne"?people:it[2]==="adulte"?s.adults:it[1];
  add(it[0],q,it[2]);
 });
 add("Tenues par personne ("+clothes+" selon la durée"+(s.laundry!=="non"?" et la lessive en route":"")+")",people,"personne");
 add("Trousse de toilette",people,"personne");
 if(s.kids>0)add("Mission Noma : remplir son sac et gagner des étoiles",s.kids,"enfant");
 // répartition du commun entre adultes, à tour de rôle
 var names=s.names&&s.names.length?s.names:defaultNames(s);
 var ai=0;
 items.forEach(function(it){
  if(it.who==="commun"){it.owner=names[ai%Math.max(1,s.adults)]||"Adulte 1";ai++}
  else if(it.who==="personne")it.owner="Chaque voyageur";
  else if(it.who==="adulte")it.owner="Chaque adulte";
  else it.owner="Chaque enfant, avec Noma";
 });
 return items;
}
function defaultNames(s){
 var n=[];for(var i=1;i<=s.adults;i++)n.push("Adulte "+i);
 for(var j=1;j<=s.kids;j++)n.push("Enfant "+j);return n;
}
function listHtml(items){
 var done=items.filter(function(i){return i.done}).length;
 var pct=items.length?Math.round(done/items.length*100):0;
 return '<div class="progress" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100" aria-label="Préparation"><i style="width:'+pct+'%"></i></div>'+
 '<p class="note">'+done+" sur "+items.length+" éléments prêts ("+pct+" %).</p>"+
 items.map(function(it,i){
  return '<label class="check-line'+(it.done?" done":"")+'"><input type="checkbox" data-item="'+i+'"'+(it.done?" checked":"")+'>'+
  '<span class="check-name">'+esc(it.name)+(it.qty>1?" × "+it.qty:"")+'</span>'+
  '<span class="check-owner">'+esc(it.owner)+'</span></label>';
 }).join("");
}
function bindChecks(root,items){
 root.querySelectorAll("[data-item]").forEach(function(cb){
  cb.addEventListener("change",function(){
   items[Number(cb.dataset.item)].done=cb.checked;
   var l=root.querySelector("[data-list]");l.innerHTML=listHtml(items);bindChecks(root,items);
  });
 });
}
function shareLink(state){
 var enc=btoa(unescape(encodeURIComponent(JSON.stringify(state))));
 return location.origin+location.pathname+"?voyage="+enc;
}
function readShared(){
 try{var q=new URLSearchParams(location.search).get("voyage");
  if(q)return JSON.parse(decodeURIComponent(escape(atob(q))));}catch(e){}
 return null;
}

/* ---------- Quiz Où / Comment / Avec qui ---------- */
function initQuiz(root){
 var preset=root.dataset.mode||"velo";
 var shared=readShared();
 var s=shared&&shared.mode?shared:{destination:"",days:7,laundry:"parfois",mode:preset,couchage:"Camping",adults:2,kids:1,names:[],budget:0};
 var step=shared?4:1, items=shared?generate(s):[];
 function render(){
  if(step===4){renderResult();return}
  var head='<p class="eyebrow">Étape '+step+" sur 3</p>";
  var body="";
  if(step===1){
   body="<h3>Où va-t-on ?</h3>"+
   '<label for="q-dest">Destination, si tu la connais déjà</label><input id="q-dest" placeholder="Ex. la côte, la montagne…" value="'+esc(s.destination)+'">'+
   '<div class="form-grid"><div><label for="q-days">Combien de jours ?</label><input id="q-days" type="number" min="1" max="90" value="'+s.days+'"></div>'+
   '<div><label for="q-laundry">Lessive possible en route ?</label><select id="q-laundry">'+
   ["oui","parfois","non"].map(function(v){return '<option value="'+v+'"'+(s.laundry===v?" selected":"")+">"+(v==="oui"?"Oui":v==="parfois"?"Parfois":"Non")+"</option>"}).join("")+
   "</select></div></div><p class=\"note\">La durée et la lessive règlent les quantités de vêtements.</p>";
  }else if(step===2){
   body="<h3>Comment voyagez-vous ?</h3><p class=\"note\">On ne prépare pas un vélo comme un van.</p>"+
   '<div class="choice-row" role="group" aria-label="Façon de voyager">'+
   Object.keys(MODES).map(function(m){return '<button type="button" class="choice" data-mode="'+m+'" aria-pressed="'+(s.mode===m)+'">'+MODES[m].label+"</button>"}).join("")+"</div>"+
   '<label for="q-couchage">Où dormez-vous ?</label><select id="q-couchage">'+
   ["Camping","Bivouac","Hôtel ou gîte","Chez l'habitant"].map(function(v){return '<option'+(s.couchage===v?" selected":"")+">"+v+"</option>"}).join("")+"</select>";
  }else{
   body="<h3>Avec qui ?</h3>"+
   '<div class="form-grid"><div><label for="q-adults">Adultes</label><input id="q-adults" type="number" min="1" max="12" value="'+s.adults+'"></div>'+
   '<div><label for="q-kids">Enfants</label><input id="q-kids" type="number" min="0" max="12" value="'+s.kids+'"></div></div>'+
   '<label for="q-names">Prénoms des adultes, séparés par une virgule, si tu veux</label><input id="q-names" placeholder="Ex. Papa, Maman" value="'+esc((s.names||[]).join(", "))+'">'+
   '<p class="note">Les enfants prépareront leur sac avec Noma. Personne d\'autre ne les voit.</p>';
  }
  root.innerHTML=head+body+
   '<div class="quiz-actions">'+(step>1?'<button type="button" class="btn ghost" data-back>Retour</button>':"")+
   '<button type="button" class="btn" data-next>'+(step===3?"Voir qui prend quoi":"Continuer")+"</button></div>";
  root.querySelectorAll("[data-mode]").forEach(function(b){
   b.addEventListener("click",function(){s.mode=b.dataset.mode;render()});
  });
  var back=root.querySelector("[data-back]");if(back)back.addEventListener("click",function(){collect();step--;render()});
  root.querySelector("[data-next]").addEventListener("click",function(){
   collect();step++;if(step===4)items=generate(s);render();
   root.scrollIntoView({behavior:"smooth",block:"start"});
  });
 }
 function collect(){
  var d=root.querySelector("#q-dest");if(d)s.destination=d.value.trim();
  var dy=root.querySelector("#q-days");if(dy)s.days=Math.max(1,Number(dy.value)||1);
  var l=root.querySelector("#q-laundry");if(l)s.laundry=l.value;
  var c=root.querySelector("#q-couchage");if(c)s.couchage=c.value;
  var a=root.querySelector("#q-adults");if(a)s.adults=Math.max(1,Number(a.value)||1);
  var k=root.querySelector("#q-kids");if(k)s.kids=Math.max(0,Number(k.value)||0);
  var n=root.querySelector("#q-names");if(n)s.names=n.value.split(",").map(function(x){return x.trim()}).filter(Boolean);
 }
 function renderResult(){
  var people=s.adults+s.kids;
  root.innerHTML='<p class="eyebrow">Qui prend quoi ?</p><h3>Ta liste répartie'+(s.destination?" pour "+esc(s.destination):"")+"</h3>"+
  '<p class="note">'+MODES[s.mode].label+", "+s.days+" jour"+(s.days>1?"s":"")+", "+people+" voyageur"+(people>1?"s":"")+", couchage "+esc(s.couchage.toLowerCase())+". Coche ce que vous avez déjà.</p>"+
  '<div data-list>'+listHtml(items)+"</div>"+
  '<div class="form-grid"><div><label for="q-budget">Budget prévu du voyage, en euros, si tu veux</label><input id="q-budget" type="number" min="0" value="'+(s.budget||"")+'" placeholder="Ex. 800"></div>'+
  '<div><label>Coût par voyageur</label><p class="budget-out" data-budget-out>'+(s.budget?eur(s.budget/people):"—")+"</p></div></div>"+
  '<div class="quiz-actions"><button type="button" class="btn" data-share>Partager avec ma famille</button>'+
  '<button type="button" class="btn ghost" data-restart>Refaire mes choix</button></div>'+
  '<p class="note" data-share-msg role="status"></p>'+
  '<p class="note">Rappels dans l\'application : 3 semaines avant, 3 jours avant, la veille. Le lien de partage contient ton voyage, envoie-le seulement aux personnes du voyage.</p>';
  bindChecks(root,items);
  var b=root.querySelector("#q-budget");
  b.addEventListener("input",function(){s.budget=Number(b.value)||0;
   root.querySelector("[data-budget-out]").textContent=s.budget?eur(s.budget/people):"—"});
  root.querySelector("[data-share]").addEventListener("click",function(){
   var url=shareLink(s),msg=root.querySelector("[data-share-msg]");
   if(navigator.share){navigator.share({title:"Notre voyage Nomadly",url:url}).catch(function(){})}
   else if(navigator.clipboard){navigator.clipboard.writeText(url).then(function(){msg.textContent="Lien copié. Envoie-le à ta famille, par WhatsApp par exemple."})}
   else{msg.textContent=url}
  });
  root.querySelector("[data-restart]").addEventListener("click",function(){step=1;render()});
 }
 render();
}

/* ---------- Mission Sac ---------- */
function initMission(root){
 var asked=new URLSearchParams(location.search).get("univers");
 var wait={avion:"Avion",bateau:"Bateau",kayak:"Kayak"};
 if(asked&&wait[asked]){
  root.innerHTML='<span class="pill">Liste d\'attente</span><h2>'+wait[asked]+', bientôt</h2><p>Cet univers n\'est pas encore ouvert dans la V1. Laisse ton e-mail dans la bêta et on te prévient quand il ouvre.</p><p><a class="btn" href="index.html#beta">Rejoindre la liste d\'attente</a></p>';
  return;
 }
 var s={destination:"",days:7,laundry:"parfois",mode:MODES[asked]?asked:"velo",couchage:"Camping",adults:2,kids:1,names:[],budget:0};
 var items=generate(s);
 function render(){
  var people=s.adults+s.kids;
  root.innerHTML=
  '<div class="form-grid">'+
  '<div><label for="m-mode">Univers</label><select id="m-mode">'+Object.keys(MODES).map(function(m){return '<option value="'+m+'"'+(s.mode===m?" selected":"")+">"+MODES[m].label+"</option>"}).join("")+"</select></div>"+
  '<div><label for="m-dest">Destination</label><input id="m-dest" placeholder="Où allez-vous ?" value="'+esc(s.destination)+'"></div>'+
  '<div><label for="m-days">Durée en jours</label><input id="m-days" type="number" min="1" max="90" value="'+s.days+'"></div>'+
  '<div><label for="m-couchage">Couchage</label><select id="m-couchage">'+["Camping","Bivouac","Hôtel ou gîte","Chez l'habitant"].map(function(v){return '<option'+(s.couchage===v?" selected":"")+">"+v+"</option>"}).join("")+"</select></div>"+
  '<div><label for="m-adults">Adultes</label><input id="m-adults" type="number" min="1" max="12" value="'+s.adults+'"></div>'+
  '<div><label for="m-kids">Enfants</label><input id="m-kids" type="number" min="0" max="12" value="'+s.kids+'"></div>'+
  '<div><label for="m-names">Prénoms des adultes, séparés par une virgule</label><input id="m-names" placeholder="Ex. Papa, Maman" value="'+esc((s.names||[]).join(", "))+'"></div>'+
  '<div><label for="m-laundry">Lessive en route</label><select id="m-laundry">'+["oui","parfois","non"].map(function(v){return '<option value="'+v+'"'+(s.laundry===v?" selected":"")+">"+(v==="oui"?"Oui":v==="parfois"?"Parfois":"Non")+"</option>"}).join("")+"</select></div>"+
  "</div>"+
  '<p class="note">Chaque changement régénère la liste depuis tes choix, sans doublon. Les quantités par personne sont multipliées par le nombre de voyageurs.</p>'+
  "<h3>Qui prend quoi ?</h3><div data-list>"+listHtml(items)+"</div>"+
  '<div class="form-grid"><div><label for="m-new">Ajouter un élément</label><input id="m-new" placeholder="Ex. Jeu de cartes"></div>'+
  '<div><label for="m-budget">Budget prévu, en euros</label><input id="m-budget" type="number" min="0" value="'+(s.budget||"")+'" placeholder="Ex. 800"></div></div>'+
  '<p class="note" data-budget-out>'+(s.budget?"Soit "+eur(s.budget/people)+" par voyageur.":"")+"</p>"+
  '<div class="quiz-actions"><button type="button" class="btn" data-add>Ajouter à la liste</button>'+
  '<button type="button" class="btn ghost" data-share>Partager avec ma famille</button>'+
  '<button type="button" class="btn ghost" data-reset>Réinitialiser</button></div>'+
  '<p class="note" data-share-msg role="status"></p>';
  ["m-mode","m-dest","m-days","m-couchage","m-adults","m-kids","m-names","m-laundry"].forEach(function(id){
   root.querySelector("#"+id).addEventListener("change",function(){collect();items=generate(s);render()});
  });
  bindChecks(root,items);
  root.querySelector("[data-add]").addEventListener("click",function(){
   var v=root.querySelector("#m-new").value.trim();if(!v)return;
   var names=s.names&&s.names.length?s.names:defaultNames(s);
   items.push({name:v,qty:1,who:"commun",owner:names[0]||"Adulte 1",done:false});render();
  });
  var b=root.querySelector("#m-budget");
  b.addEventListener("input",function(){s.budget=Number(b.value)||0;
   root.querySelector("[data-budget-out]").textContent=s.budget?"Soit "+eur(s.budget/people)+" par voyageur.":""});
  root.querySelector("[data-share]").addEventListener("click",function(){
   var url=shareLink(s),msg=root.querySelector("[data-share-msg]");
   if(navigator.share){navigator.share({title:"Notre voyage Nomadly",url:url}).catch(function(){})}
   else if(navigator.clipboard){navigator.clipboard.writeText(url).then(function(){msg.textContent="Lien copié. Envoie-le seulement aux personnes du voyage."})}
   else{msg.textContent=url}
  });
  root.querySelector("[data-reset]").addEventListener("click",function(){
   if(!confirm("Réinitialiser Mission Sac et repartir de zéro ?"))return;
   s={destination:"",days:7,laundry:"parfois",mode:"velo",couchage:"Camping",adults:2,kids:1,names:[],budget:0};
   items=generate(s);render();
  });
 }
 function collect(){
  s.mode=root.querySelector("#m-mode").value;
  s.destination=root.querySelector("#m-dest").value.trim();
  s.days=Math.max(1,Number(root.querySelector("#m-days").value)||1);
  s.couchage=root.querySelector("#m-couchage").value;
  s.adults=Math.max(1,Number(root.querySelector("#m-adults").value)||1);
  s.kids=Math.max(0,Number(root.querySelector("#m-kids").value)||0);
  s.names=root.querySelector("#m-names").value.split(",").map(function(x){return x.trim()}).filter(Boolean);
  s.laundry=root.querySelector("#m-laundry").value;
 }
 render();
}

/* ---------- Mission Noma jouable, démonstration du mode enfants ---------- */
var NOMA_MISSIONS={
 famille:{bag:"ton sac",items:[["🥤","Ta gourde"],["🧢","Ta casquette"],["🔦","Ta lampe"],["🧥","Ton pull chaud"],["🪥","Ta brosse à dents"]],choice:[["📖","Un livre"],["🃏","Un jeu de cartes"]]},
 velo:{bag:"ta sacoche",items:[["🥤","Ta gourde"],["⛑️","Ton casque"],["🧢","Ta casquette"],["🔦","Ta lampe"],["🧥","Ton pull chaud"]],choice:[["📖","Un livre"],["🃏","Un jeu de cartes"]]},
 van:{bag:"ton sac",items:[["🥤","Ta gourde"],["👕","Ton pyjama"],["🔦","Ta lampe"],["🧢","Ta casquette"],["🧸","Ton doudou"]],choice:[["📖","Un livre"],["🎨","Tes crayons"]]},
 pied:{bag:"ton sac à dos",items:[["🥤","Ta gourde"],["🧢","Ta casquette"],["🔦","Ta lampe"],["🧥","Ton pull chaud"],["🍎","Ton goûter"]],choice:[["📖","Un livre"],["🔭","Tes jumelles"]]}
};
function initNoma(root){
 var mode=NOMA_MISSIONS[root.dataset.noma]?root.dataset.noma:"famille";
 var m=NOMA_MISSIONS[mode];
 var total=m.items.length+1;
 var ctaHref=root.dataset.cta||"#beta",ctaLabel=root.dataset.ctaLabel||"Rejoindre la bêta gratuite";
 var step=0,found=[];
 function stars(){
  var out="";for(var i=0;i<total;i++)out+='<span class="'+(i<found.length?"on":"")+'">★</span>';
  return out;
 }
 function shell(inner){
  var pct=Math.round(found.length/total*100);
  root.innerHTML=
  '<div class="noma-head"><span class="noma-face" aria-hidden="true">🦊</span><div><span class="pill">Démonstration</span><h3>Mission Noma</h3></div></div>'+
  '<div class="noma-bag"><span class="noma-bag-icon" data-bag aria-hidden="true">🎒</span>'+
  '<div style="flex:1"><div class="noma-progress" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100" aria-label="Sac rempli"><i style="width:'+pct+'%"></i></div>'+
  '<p class="note" aria-live="polite">'+found.length+" sur "+total+" objets dans "+m.bag+".</p></div></div>"+
  '<p class="noma-stars" aria-label="'+found.length+" étoile"+(found.length>1?"s":"")+' gagnée'+(found.length>1?"s":"")+'">'+stars()+"</p>"+
  '<div class="noma-items">'+found.map(function(f){return '<span class="noma-chip">'+f[0]+" "+esc(f[1])+"</span>"}).join("")+"</div>"+
  inner+
  '<p class="note">Démonstration du mode enfants, distincte de ta liste de famille ci-dessus. Rien n\'est enregistré, aucun prénom demandé.</p>';
 }
 function render(){
  if(step<m.items.length){
   var it=m.items[step];
   shell('<p class="noma-speech">'+(step===0?"Salut ! Aide-moi à remplir "+m.bag+".":"Bravo, une étoile ! On continue.")+"</p>"+
   '<p>Tu peux trouver cet objet ?</p>'+
   '<div class="noma-object"><span class="big" aria-hidden="true">'+it[0]+"</span><strong>"+esc(it[1])+"</strong></div>"+
   '<div class="noma-actions"><button type="button" class="btn" data-found>Je l\'ai trouvé !</button></div>');
   root.querySelector("[data-found]").addEventListener("click",function(){found.push(it);step++;render(true)});
  }else if(step===m.items.length){
   shell('<p class="noma-speech">Presque fini !</p><p>Choisis un objet plaisir à emporter. C\'est toi qui décides.</p>'+
   '<div class="noma-actions">'+m.choice.map(function(c,i){
    return '<button type="button" class="noma-choice" data-choice="'+i+'"><span class="big" aria-hidden="true">'+c[0]+"</span>"+esc(c[1])+"</button>";
   }).join("")+"</div>");
   root.querySelectorAll("[data-choice]").forEach(function(b){
    b.addEventListener("click",function(){found.push(m.choice[Number(b.dataset.choice)]);step++;render(true)});
   });
  }else{
   shell('<p class="noma-speech">Mission réussie ! '+m.bag.charAt(0).toUpperCase()+m.bag.slice(1)+' est plein, '+total+" étoiles gagnées.</p>"+
   '<p>Dans l\'application, les choix de ton enfant arrivent dans ta liste. Tu valides, personne d\'autre ne le voit.</p>'+
   '<div class="noma-actions"><a class="btn" href="'+esc(ctaHref)+'">'+esc(ctaLabel)+'</a>'+
   '<button type="button" class="btn ghost" data-replay>Rejouer la mission</button></div>');
   root.querySelector("[data-replay]").addEventListener("click",function(){step=0;found=[];render()});
  }
  if(arguments[0]){
   var bag=root.querySelector("[data-bag]");
   if(bag&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){bag.classList.add("bump");setTimeout(function(){bag.classList.remove("bump")},260)}
   var next=root.querySelector("[data-found],[data-choice],.noma-actions .btn");
   if(next)next.focus({preventScroll:true});
  }
 }
 render();
}

/* ---------- Bêta, un seul champ ---------- */
function initBeta(){
 document.querySelectorAll(".beta-form").forEach(function(form){
  form.addEventListener("submit",function(e){
   e.preventDefault();
   var msg=form.querySelector(".beta-message");
   var email=(form.querySelector('input[type="email"]').value||"").trim();
   var mode=form.dataset.mode||"famille";
   if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){msg.textContent="Vérifie ton e-mail, il semble incomplet.";return}
   var btn=form.querySelector('button[type="submit"]');btn.disabled=true;msg.textContent="Envoi en cours…";
   var cfg=window.NOMADLY_CONFIG||{};
   var req;
   if(cfg.supabaseUrl&&cfg.supabaseAnonKey){
    req=fetch(cfg.supabaseUrl.replace(/\/$/,"")+"/rest/v1/beta_signups",{method:"POST",
     headers:{"Content-Type":"application/json",Accept:"application/json",apikey:cfg.supabaseAnonKey,Authorization:"Bearer "+cfg.supabaseAnonKey,Prefer:"return=minimal"},
     body:JSON.stringify({email:email,travel_mode:mode,source:"website"})})
     .then(function(r){if(!r.ok&&r.status!==409)throw new Error("beta")});
   }else{
    req=fetch("https://formsubmit.co/ajax/nomadly.portugal@gmail.com",{method:"POST",
     headers:{"Content-Type":"application/json",Accept:"application/json"},
     body:JSON.stringify({email:email,mode:mode,_subject:"Inscription à la bêta nomadly",_template:"table",_captcha:"false"})})
     .then(function(r){return r.json()}).then(function(res){if(String(res.success)!=="true")throw new Error("beta")});
   }
   req.then(function(){msg.textContent="Inscription enregistrée. Merci, on t'écrit quand ta version ouvre.";form.reset()})
      .catch(function(){msg.textContent="L'envoi n'a pas marché. Écris-nous à nomadly.portugal@gmail.com et on t'ajoute à la main."})
      .then(function(){btn.disabled=false});
  });
 });
}
document.addEventListener("DOMContentLoaded",function(){
 document.querySelectorAll("[data-quiz]").forEach(initQuiz);
 var m=document.getElementById("mission-app");if(m)initMission(m);
 document.querySelectorAll("[data-noma]").forEach(initNoma);
 initBeta();
});
})();
