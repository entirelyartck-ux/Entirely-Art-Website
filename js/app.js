(function(){
var D=window.EA_DATA,draft=null;try{draft=JSON.parse(localStorage.getItem('ea_draft'))}catch(e){}
if(draft&&!/admin/.test(location.pathname))D=draft;
var S=D.settings,P=D.paintings.filter(function(p){return p.show!==false});
var $=function(s,r){return(r||document).querySelector(s)},esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var money=function(n){return S.currency+Number(n).toLocaleString('en-US')};
var cart=function(){try{return JSON.parse(localStorage.getItem('ea_cart'))||[]}catch(e){return[]}};
var setCart=function(c){localStorage.setItem('ea_cart',JSON.stringify(c))};
var gi=function(g){return Math.max(0,S.groups.indexOf(g))},gc=function(g){return S.colors[gi(g)]||'#1c2030'};
var byId=function(id){return P.filter(function(p){return p.id===id})[0]};
var size=function(p){return p.w+' × '+p.h+' cm'};
var wa=function(t){return'https://wa.me/'+String(S.whatsapp).replace(/\D/g,'')+'?text='+encodeURIComponent(t)};
window.EA={D:D,S:S,P:P,esc:esc,money:money,cart:cart,setCart:setCart,gc:gc,size:size,wa:wa,$:$};
// shell
function shell(){
 var b=document.body,h='';
 if(draft&&!/admin/.test(location.pathname))h+='<div id="draft">Previewing your unpublished edits. <a href="#" id="clr">Stop previewing</a></div>';
 h+='<header><div class="wrap"><a class="logo" href="index.html">'+esc(S.name)+'</a><div class="hr"><a class="iconb" href="order.html" aria-label="Your order">Order ('+cart().length+')</a><button class="iconb" id="mb" aria-label="Open menu"><i></i><i></i><i></i></button></div></div></header>';
 h+='<nav id="menu" aria-label="Main menu"><button class="x" id="mx" aria-label="Close menu">&times;</button><a href="index.html">Home</a><a href="gallery.html">Gallery</a><a href="contact.html">Contact information</a></nav>';
 b.insertAdjacentHTML('afterbegin',h);
 b.insertAdjacentHTML('beforeend','<footer><div class="wrap">&copy; '+new Date().getFullYear()+' '+esc(S.name)+' &middot; '+esc(S.artist)+(S.instagram?' &middot; <a href="https://instagram.com/'+esc(S.instagram)+'">@'+esc(S.instagram)+'</a>':'')+(S.email?' &middot; <a href="mailto:'+esc(S.email)+'">'+esc(S.email)+'</a>':'')+'</div></footer>');
 $('#mb').onclick=function(){$('#menu').classList.add('open')};$('#mx').onclick=function(){$('#menu').classList.remove('open')};
 document.addEventListener('keydown',function(e){if(e.key==='Escape')$('#menu').classList.remove('open')});
 var c=$('#clr');if(c)c.onclick=function(e){e.preventDefault();localStorage.removeItem('ea_draft');location.reload()};
}
function tile(p){return'<a class="tile" href="painting.html?id='+p.id+'"><div class="m"><img src="'+p.thumb+'" alt="'+esc(p.title)+'" loading="lazy"></div><b>'+esc(p.title)+'</b><small>'+size(p)+' &middot; '+(p.status==='sold'?'<span class="sold">Sold</span>':p.price?money(p.price):'Price on request')+'</small></a>'}
var pages={
home:function(m){
 var av=P.filter(function(p){return p.status!=='sold'});
 m.innerHTML='<section class="hero wrap"><div class="sign">'+esc(S.artist)+'</div><h1>'+esc(S.name)+'</h1><p>'+esc(S.tagline)+'</p><a class="btn" href="gallery.html">Enter the gallery</a></section><div class="hang">'+P.map(function(p){return'<a href="painting.html?id='+p.id+'"><img src="'+p.thumb+'" alt="'+esc(p.title)+'"></a>'}).join('')+'</div><div class="rail"></div>'+
 '<section class="sec wrap"><h2>Browse by group</h2><div class="groups">'+S.groups.map(function(g){var l=P.filter(function(p){return p.group===g});if(!l.length)return'';return'<a class="gcard" style="--c:'+gc(g)+'" href="gallery.html#'+encodeURIComponent(g)+'"><div class="m"><img src="'+l[0].thumb+'" alt=""></div><h3>'+esc(g)+'</h3><span>'+l.length+' painting'+(l.length>1?'s':'')+'</span></a>'}).join('')+'</div></section>'+
 '<section class="sec wrap" style="padding-top:0"><h2>About the work</h2><p style="max-width:38em;font-size:1.15rem">'+esc(S.about)+'</p><a class="btn alt" href="contact.html">Contact information</a></section>';
},
gallery:function(m){
 function draw(){
  var f=decodeURIComponent(location.hash.slice(1)),gs=S.groups.filter(function(g){return!f||g===f});
  m.innerHTML='<div class="wrap" style="padding-top:36px"><h1 style="font-size:clamp(2.2rem,6vw,3.5rem)">Gallery</h1><div class="chips"><button class="chip'+(f?'':' on')+'" data-g="">All ('+P.length+')</button>'+S.groups.map(function(g){return'<button class="chip'+(g===f?' on':'')+'" data-g="'+esc(g)+'">'+esc(g)+'</button>'}).join('')+'</div>'+
  gs.map(function(g){var l=P.filter(function(p){return p.group===g});return l.length?'<div class="gh" style="--c:'+gc(g)+'"><i></i><h2>'+esc(g)+'</h2></div><div class="grid">'+l.map(tile).join('')+'</div>':''}).join('')+'<div style="height:70px"></div></div>';
  m.querySelectorAll('.chip').forEach(function(b){b.onclick=function(){location.hash=b.dataset.g?encodeURIComponent(b.dataset.g):'';if(!b.dataset.g)history.replaceState(null,'',location.pathname);draw()}});
 }
 draw();window.onhashchange=draw;
},
painting:function(m){
 var p=byId(new URLSearchParams(location.search).get('id'));
 if(!p){m.innerHTML='<div class="wrap sec"><h2>Painting not found</h2><a class="btn" href="gallery.html">Back to gallery</a></div>';return}
 document.title=p.title+' – '+S.name;var inC=cart().indexOf(p.id)>-1,sold=p.status==='sold';
 m.innerHTML='<div class="wrap item"><div class="m"><img src="'+p.img+'" alt="'+esc(p.title)+'"></div><div><a href="gallery.html#'+encodeURIComponent(p.group)+'" style="color:'+gc(p.group)+';font-weight:600">&larr; '+esc(p.group)+'</a><h1 style="font-size:clamp(2rem,5vw,3rem);margin-top:10px">'+esc(p.title)+'</h1><div class="price">'+(sold?'<span class="sold">Sold</span>':p.price?money(p.price):'Price on request')+'</div><div class="meta"><div><span>Size</span><b>'+size(p)+'</b></div><div><span>Medium</span><b>'+esc(p.medium)+'</b></div><div><span>Year</span><b>'+esc(p.year)+'</b></div></div>'+
 (sold?'<a class="btn alt" href="gallery.html">See available paintings</a>':p.price?'<button class="btn" id="buy">'+(inC?'Go to your order':'Order this painting')+'</button> <a class="btn alt" href="gallery.html">Keep browsing</a>':'<a class="btn" href="'+wa('Hi! I am interested in "'+p.title+'" ('+size(p)+').')+'">Ask about this painting</a>')+'</div></div>';
 var b=$('#buy');if(b)b.onclick=function(){var c=cart();if(c.indexOf(p.id)<0)c.push(p.id);setCart(c);location.href='order.html'};
},
order:function(m){
 var ids=cart().filter(byId),items=ids.map(byId),total=items.reduce(function(s,p){return s+Number(p.price||0)},0),pin=null,mk,map,done=false;
 if(!items.length){m.innerHTML='<div class="wrap sec"><h2>Your order is empty</h2><p>Pick a painting from the gallery to start.</p><a class="btn" href="gallery.html">Go to the gallery</a></div>';return}
 m.innerHTML='<div class="wrap order"><form id="f" novalidate><h1 style="font-size:2.4rem">Your order</h1><label for="n">Full name</label><input id="n" autocomplete="name"><label for="t">Phone number</label><input id="t" type="tel" autocomplete="tel" placeholder="+961 …"><label>Delivery location</label><button type="button" class="btn alt" id="loc">Use my current location</button><div id="map"></div><p style="color:var(--mute);margin:6px 0 0" id="ps">Tap the map or drag the pin to your exact spot.</p><label for="a">Address details</label><textarea id="a" rows="3" placeholder="Area, street, building, floor, landmark"></textarea><label>Payment method</label><div class="pay"><label><input type="radio" name="pm" value="Cash on delivery (COD)" checked> Cash on delivery (COD)</label><label><input type="radio" name="pm" value="Whish Money"> Whish Money</label><label><input type="radio" name="pm" value="OMT card"> OMT card</label></div><div class="note" id="pn"></div><div class="err" id="e" role="alert"></div><p><button class="btn" id="go" type="submit">Place order</button></p></form><aside><div class="sum"><h3>Summary</h3>'+items.map(function(p){return'<div class="row"><img src="'+p.thumb+'" alt=""><div><b>'+esc(p.title)+'</b><br><small>'+size(p)+'</small></div><span>'+money(p.price)+'</span><button type="button" class="iconb" data-rm="'+p.id+'" aria-label="Remove">&times;</button></div>'}).join('')+'<hr><div class="row"><div><b>Total</b></div><b>'+money(total)+'</b></div></div></aside></div>';
 var notes={'Cash on delivery (COD)':'Pay in cash when the painting arrives.','Whish Money':'Send the total via Whish Money'+(S.whish?': '+S.whish:'')+'. Then send the receipt screenshot in the WhatsApp chat.','OMT card':'Send the total via OMT'+(S.omt?': '+S.omt:'')+'. Then send the receipt screenshot in the WhatsApp chat.'};
 function pn(){$('#pn').textContent=notes[$('input[name=pm]:checked').value]}pn();document.querySelectorAll('input[name=pm]').forEach(function(r){r.onchange=pn});
 m.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){setCart(cart().filter(function(i){return i!==b.dataset.rm}));location.reload()}});
 function setPin(ll,z){pin=ll;if(mk)mk.setLatLng(ll);else mk=L.marker(ll,{draggable:true}).addTo(map).on('dragend',function(){setPin(mk.getLatLng())});if(z)map.setView(ll,z);$('#ps').textContent='Pin set: '+ll.lat.toFixed(5)+', '+ll.lng.toFixed(5)}
 var css=document.createElement('link');css.rel='stylesheet';css.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';document.head.appendChild(css);
 var sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';sc.onload=function(){map=L.map('map').setView([33.89,35.5],9);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map);map.on('click',function(e){setPin(e.latlng)})};document.head.appendChild(sc);
 $('#loc').onclick=function(){if(!navigator.geolocation||!map){$('#ps').textContent='Location is not available. Tap the map instead.';return}$('#ps').textContent='Finding you…';navigator.geolocation.getCurrentPosition(function(r){setPin(L.latLng(r.coords.latitude,r.coords.longitude),17)},function(){$('#ps').textContent='Could not get your location. Tap the map instead.'},{enableHighAccuracy:true,timeout:10000})};
 $('#f').onsubmit=function(e){e.preventDefault();var n=$('#n').value.trim(),t=$('#t').value.trim(),a=$('#a').value.trim(),er=$('#e');
  if(!n)return er.textContent='Please enter your name.';if(t.replace(/\D/g,'').length<7)return er.textContent='Please enter a valid phone number.';if(!pin&&!a)return er.textContent='Please drop a pin on the map or type your address.';er.textContent='';
  var msg='New order from '+S.name+'\n\n'+items.map(function(p){return'• '+p.title+' ('+size(p)+') – '+money(p.price)}).join('\n')+'\nTotal: '+money(total)+'\n\nName: '+n+'\nPhone: '+t+'\nAddress: '+(a||'-')+'\nMap pin: '+(pin?'https://www.google.com/maps?q='+pin.lat.toFixed(6)+','+pin.lng.toFixed(6):'not set')+'\nPayment: '+$('input[name=pm]:checked').value;
  setCart([]);m.innerHTML='<div class="wrap sec"><h1>Almost done</h1><p>Tap send in WhatsApp to confirm your order. '+esc(S.artist)+' will reply to arrange delivery.</p>'+(S.whatsapp?'<a class="btn" href="'+wa(msg)+'">Open WhatsApp</a> ':'')+'<a class="btn alt" href="mailto:'+esc(S.email)+'?subject='+encodeURIComponent('Order – '+S.name)+'&body='+encodeURIComponent(msg)+'">Send by email instead</a></div>';if(S.whatsapp)location.href=wa(msg)};
},
contact:function(m){
 m.innerHTML='<div class="wrap sec"><h1 style="font-size:clamp(2.2rem,6vw,3.5rem)">Contact information</h1><p style="max-width:34em;color:var(--mute)">Questions about a painting, a size or a custom piece? Write to '+esc(S.artist)+' directly.</p><div class="cards">'+(S.instagram?'<a class="card" href="https://instagram.com/'+esc(S.instagram)+'"><small>Instagram</small><b>@'+esc(S.instagram)+'</b></a>':'')+(S.email?'<a class="card" href="mailto:'+esc(S.email)+'"><small>Email</small><b>'+esc(S.email)+'</b></a>':'')+(S.whatsapp?'<a class="card" href="'+wa('Hi! I would like to ask about a painting.')+'"><small>WhatsApp</small><b>+'+esc(S.whatsapp)+'</b></a>':'')+'</div><h2 style="margin-top:56px">Sizes</h2><p style="color:var(--mute)">All sizes are canvas sizes in centimetres (width × height).</p></div>';
}};
shell();var m=document.createElement('main');document.body.insertBefore(m,$('footer'));pages[document.body.dataset.p](m);
})();
