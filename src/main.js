const $=(s,r=document)=>r.querySelector(s); 
const app=$('#app');

const categories={
 Slimes:['Clear Glass','Milk / Glossy Thick','Water / Jiggly','Butter / Soft Clay','Cloud / Snow','Jelly Cube','Icee','Floam','Metallic / Pearl','Crunchy Bingsu'],
 Squishies:['Slow-Rising PU Foam','NeeDoh Stress Ball','Clear Bead Ball','Bingsu Squishy','Coconut-Oil Liquid','Vaseline-Gel','Maltose Syrup','Orbeez Water Ball','Wax-Core Cracking','Wax-Dipped Cracking'],
 'Pop & Crinkle':['Double Pop-It','Bubble Wrap','Pimple Pad','Crisp Paper','Aluminum Foil','Delicate Tissue','Pop Tube','Snap Button Pad','Peeling Sticker','Bubble Foil Mailer'],
 Fidgets:['Fidget Spinner','Chain Roller','Fidget Cube','Magnetic Slider','Infinity Cube','Marble Mesh Tube','Clicky Keycaps','Worry Coin','Acupressure Roller','Tangle Twist'],
 'Sand & Molding':['Classic Kinetic','Soft Moon Sand','Foam Sand','Velvet Cloud','Crunchy Bead','Glitter Kinetic','Slicing Knife','Ice Cream Scoop','Mold Pack','Rolling Pin']
};
const icon={Slimes:'◉',Squishies:'●','Pop & Crinkle':'••',Fidgets:'✿','Sand & Molding':'⛱'};
let cart={}, tray=[], placed=[], activeCat='Slimes', monitorOpen=false, selected=null, slotOccupied=[];

app.innerHTML=`<main class="scene">
 <header class="brand"><div class="brandmark">sf.</div><div><b>softly</b><span>fidgets & feelings</span></div></header>
 <div class="top-actions"><button id="soundBtn">◔ sound</button><button id="camBtn">⌗ default view</button></div>
 <div class="desk">
  <div class="sun"></div><div class="mat"><div class="mat-label">slow down & play</div><div class="slots" id="slots"></div></div>
  <div class="monitor" id="monitor"><div class="screen"><div class="wallpaper"><i class="cloud c1"></i><i class="cloud c2"></i><div class="spark s1">✦</div><div class="spark s2">✧</div><div class="bunny">♡</div></div><button id="orderBtn">ORDER</button></div><div class="stand"></div></div>
  <div class="tray" id="tray"><div class="tray-title">held / ready</div><div id="trayItems"></div></div>
 </div>
 <aside class="panel" id="panel"><div class="panel-head"><button class="close">×</button></div><div id="shop"></div></aside>
 <div class="toast" id="toast"></div>
</main>`;

const slots=$('#slots');
for(let i=0;i<12;i++){const d=document.createElement('button');d.className='slot';d.dataset.i=i;d.title='placement spot';d.onclick=()=>placeOnSlot(i);slots.append(d)}

function renderSlot(s){const el=[...slots.children][s];el.innerHTML='';if(placed[s]){const p=placed[s];el.innerHTML=`<div class="toy ${toyClass(p)}" style="--c:${toyColor(p)}"><span>${toyGlyph(p)}</span></div><small>${p.name}</small>`;el.onclick=()=>selectPlaced(s)}}
function toyGlyph(p){const n=p.name;if(n.includes('Spinner'))return '✺';if(n.includes('Cube'))return '▦';if(n.includes('Sand'))return '···';if(n.includes('Foam')||n.includes('Stress'))return '●';if(n.includes('Knife'))return '⌁';if(n.includes('Scoop'))return '◕';if(n.includes('Pin'))return '━';if(n.includes('Pop')||n.includes('Bubble'))return '◌';return '◉'}
function toyClass(p){return p.name.toLower.includes('s')?'soft':''}
function toyColor(p){const cat=p.cat;if(cat==='Slimes')return '#adced0';if(cat==='Squishies')return '#d7b6b4';if(cat==='Pop & Crinkle')return '#d4b8dc';if(cat==='Fidgets')return '#bea9cf';return '#dfbfa1'}

function openShop(){monitorOpen=true;$('.panel').classList.add('open');$('#monitor').classList.add('active');renderShop()}
$('#orderBtn').onclick=openShop;$('.close').onclick=()=>{ $('.panel').classList.remove('open');$('#monitor').classList.remove('active');monitorOpen=false};

function renderShop(){
 const tabs=Object.keys(categories).map(c=>`<button class="tab ${c===activeCat?'active':''}" data-cat="${c}"><b>${icon[c]}</b><span>${c}</span></button>`).join('');
 const items=categories[activeCat].map((name,i)=>`<button class="item" data-name="${name}" data-i="${i}"><div class="item-art ${name.toLowerCase().includes('slime')?'slime':''}">${toyArt(name,i)}</div><div class="item-info"><b>${name}</b><span>$0 · free</span></div><div class="plus">${cart[name+'|'+activeCat]?cart[name+'|'+activeCat]: '+'}</div></button>`).join('');
 const cartCount=Object.values(cart).reduce((a,b)=>a+b,0);
 $('#shop').innerHTML=`<div class="browser-bar"><span>⌂ cozy corner</span><b>free shop</b><button class="cart-pill">cart ${cartCount}</button></div><nav class="tabs">${tabs}</nav><div class="shop-body"><div class="catalog-head"><div><small>COLLECTION 01</small><h2>${activeCat}</h2></div><button class="customize">✦ toppings</button></div><div class="items">${items}</div><div class="cart-dock"><span>${cartCount?cartCount+' item'+(cartCount>1?'s':''):'Your cart is empty'}</span><button id="placeOrder" ${cartCount?'':'disabled'}>Place Order · $0</button></div></div>`;
 document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{activeCat=t.dataset.cat;renderShop()});
 document.querySelectorAll('.item').forEach(e=>e.onclick=()=>addCart(e.dataset.name));
 $('#placeOrder').onclick=placeOrder;
}
function toyArt(name,i){if(name.includes('Foam'))return '<i class="foam-art"></i>';if(name.includes('Spinner'))return '<i class="spinner-art">✺</i>';if(name.includes('Mold')||name.includes('Sand'))return '<i class="sand-art">◆</i>';return `<i class="blob-art" style="--hue:${i*28}"></i>`}
function addCart(name){const k=name+'|'+activeCat;if(!cart[k])cart[k]=0;if(cart[k]<5){cart[k]++;playTone(520+cart[k]*50,.04,'sine')}renderShop()}
function placeOrder(){const entries=[];Object.entries(cart).forEach(([k,q])=>{const [name,cat]=k.split('|');for(let i=0;i<q;i++)entries.push({name,cat})});tray.push(...entries);cart={};renderShop();renderTray();parcel();}
function parcel(){const d=document.createElement('div');d.className='parcel';d.innerHTML='⌒<small>parcel</small>';document.querySelector('.desk').append(d);setTimeout(()=>d.remove(),2300);toast('A parcel arrived!')}
function renderTray(){const el=$('#trayItems');el.innerHTML=tray.map((p,i)=>`<button class="tray-item" data-i="${i}"><i style="background:${toyColor(p)}">${toyGlyph(p)}</i><span>${p.name}</span></button>`).join('');document.querySelectorAll('.tray-item').forEach(b=>b.onclick=()=>pickTray(+b.dataset.i))}
function pickTray(i){const p=tray[i];selected=p;tray.splice(i,1);renderTray();highlightSlots();toast(`Placing ${p.name} — choose a spot`)}
function highlightSlots(){[...slots.children].forEach((e,i)=>e.classList.toggle('valid',!placed[i]))}
function placeOnSlot(i){if(!selected)return;if(placed[i]){toast('That spot is already occupied');return}placed[i]=selected;selected=null;highlightSlots();renderSlot(i);playSound('drop')}
function selectPlaced(i){const p=placed[i];if(!p)return;const el=slots.children[i];el.animate([{transform:'scale(1)'},{transform:'scale(.92)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:550});playTone(p.cat==='Fidgets'?220:160,.08,'sine');toast(`${p.name} selected · tap to play`)}

function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1800)}
let audio;function playTone(freq,d=.08,type='sine'){try{audio||=new AudioContext;const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.025,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch(e){}}
function playSound(k){playTone(k==='drop'?120:220,.12,'triangle')}
$('#soundBtn').onclick=()=>{playTone(330,.15,'sine');toast('ASMR sound enabled')};
$('#camBtn').onclick=()=>{$('.desk').classList.toggle('focus');$('#camBtn').textContent=$('.desk').classList.contains('focus')?'⌗ focus view':'⌗ default view'};
renderTray();
