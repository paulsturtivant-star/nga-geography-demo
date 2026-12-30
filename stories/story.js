/* Engine for the NGA case study story maps. Each page sets window.STORY = {start, pins, flows, layers, themes, charts, terms, spec, rag}. */
{
const S=window.STORY,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css=v=>getComputedStyle(probe).getPropertyValue(v);
const probe=document.body;

/* ---------- charts ---------- */
const NS='http://www.w3.org/2000/svg';
function tipFor(plot){const t=document.createElement('div');t.className='tip';plot.append(t);
 return{show(x,y,h){t.innerHTML=h;t.style.left=Math.max(60,Math.min(plot.clientWidth-60,x))+'px';t.style.top=y+'px';t.style.opacity=1},hide(){t.style.opacity=0}}}
const col=['var(--s1)','var(--s2)'];
const barR=(x,y,w,h,r=4)=>{r=Math.min(r,w);return `M${x},${y}h${w-r}q${r},0 ${r},${r}v${h-2*r}q0,${r} ${-r},${r}h${-(w-r)}z`};
const barL=(x,y,w,h,r=4)=>{r=Math.min(r,w);return `M${x},${y}h${-(w-r)}q${-r},0 ${-r},${r}v${h-2*r}q0,${r} ${r},${r}h${w-r}z`};
const DRAW={
 bars(c,W){ // horizontal bars, one or two series
  const n=c.series?c.series.length:1,bh=n>1?13:20,row=n>1?42:32,L=Math.min(c.left||120,W*.42),R=52,max=c.max||Math.max(...c.data.flatMap(d=>d.slice(1)));
  const x=v=>(W-L-R)*v/max;let s='';
  c.data.forEach((d,i)=>{const y=i*row+4;s+=`<text x="${L-10}" y="${y+(n>1?bh+5:bh/2+5)}" text-anchor="end">${esc(d[0])}</text>`;
   for(let k=0;k<n;k++){const v=d[k+1],yy=y+k*(bh+2),f=n>1?col[k]:(c.hi&&!c.hi.includes(d[0])?'var(--grey)':col[0]);
    s+=`<path d="${barR(L,yy,Math.max(1,x(v)),bh)}" fill="${f}"/><text x="${L+x(v)+6}" y="${yy+bh/2+5}">${fmt(c,v)}</text><rect data-t="${esc(d[0])}${n>1?', '+esc(c.series[k]):''}: ${fmt(c,v)}" x="${L}" y="${yy-1}" width="${W-L}" height="${bh+2}" fill="transparent"/>`}});
  s+=`<line x1="${L}" x2="${L}" y1="0" y2="${c.data.length*row}" stroke="var(--muted)"/>`;return[s,c.data.length*row+4]},
 lines(c,W){
  const H=230,L=40,R=c.series.length>1?92:44,T=14,B=26,xs=c.data.map(d=>d[0]),x0=xs[0],x1=xs.at(-1),max=c.max;
  const x=v=>L+(W-L-R)*(v-x0)/(x1-x0),y=v=>T+(H-T-B)*(1-v/max);let s='';
  c.ticks.forEach(t=>s+=`<line x1="${L}" x2="${W-R}" y1="${y(t)}" y2="${y(t)}" stroke="var(--rule)"/><text class="m" x="${L-7}" y="${y(t)+5}" text-anchor="end">${fmt(c,t,1)}</text>`);
  (c.xt||xs).forEach(t=>s+=`<text class="m" x="${x(t)}" y="${H-6}" text-anchor="middle">${t}</text>`);
  c.series.forEach((n,k)=>{const p=c.data.filter(d=>d[k+1]!=null);
   s+=`<path d="M${p.map(d=>x(d[0]).toFixed(1)+','+y(d[k+1]).toFixed(1)).join('L')}" fill="none" stroke="${col[k]}" stroke-width="2.5" stroke-linejoin="round"/>`;
   p.forEach(d=>s+=`<circle cx="${x(d[0])}" cy="${y(d[k+1])}" r="${p.length>14?2.5:4.5}" fill="${col[k]}" stroke="var(--panel)" stroke-width="${p.length>14?0:2}"/>`);
   const e=p.at(-1),f=p[0];s+=`<text x="${x(e[0])+9}" y="${y(e[k+1])+5}" font-weight="600">${c.series.length>1?esc(n)+' ':''}${fmt(c,e[k+1])}</text>`;
   if(c.series.length==1)s+=`<text x="${x(f[0])}" y="${y(f[k+1])+(p[1][k+1]>f[k+1]?21:-10)}">${fmt(c,f[k+1])}</text>`});
  const step=(W-L-R)/(xs.length);
  c.data.forEach(d=>s+=`<rect data-t="<b>${d[0]}</b> ${c.series.map((n,k)=>d[k+1]==null?'':(c.series.length>1?esc(n)+' ':'')+fmt(c,d[k+1])).filter(Boolean).join(' · ')}" x="${x(d[0])-step/2}" y="0" width="${step}" height="${H-B}" fill="transparent"/>`);
  return[s,H]},
 pyramid(c,W){ // two pyramids side by side: males left, females right
  const two=W>470,PW=two?(W-24)/2:W,rh=13,n=c.ages.length,gap=44;let s='',H=0;
  c.sets.forEach((p,i)=>{const ox=two?i*(PW+24):0,oy=two?0:i*(n*rh+66),mid=ox+PW/2,x=v=>(PW/2-gap/2)*v/c.max;
   s+=`<text x="${mid}" y="${oy+15}" text-anchor="middle" font-weight="600" style="font-size:17px">${esc(p.name)}</text>`;
   c.ages.forEach((a,j)=>{const y=oy+24+(n-1-j)*rh,m=p.m[j],f=p.f[j];
    s+=`<path d="${barL(mid-gap/2,y,x(m),rh-2,2)}" fill="var(--s1)"/><path d="${barR(mid+gap/2,y,x(f),rh-2,2)}" fill="var(--s2)"/>`+(j%2?'':`<text class="m" x="${mid}" y="${y+rh-2}" text-anchor="middle" style="font-size:12px">${a}</text>`)+
    `<rect data-t="${esc(p.name)}, ${a}: male ${m.toFixed(1)}%, female ${f.toFixed(1)}%" x="${ox}" y="${y-1}" width="${PW}" height="${rh}" fill="transparent"/>`});
   s+=`<text class="m" x="${mid-gap/2-4}" y="${oy+n*rh+40}" text-anchor="end">Male %</text><text class="m" x="${mid+gap/2+4}" y="${oy+n*rh+40}">Female %</text>`;H=oy+n*rh+46});
  return[s,H]}
};
const fmt=(c,v,t)=>(c.pre||'')+(c.big?(v/1e6).toFixed(t?0:v<1e7?2:1).replace(/\.00$/,'')+'m':v.toLocaleString('en-GB'))+(c.unit||'');
$$('[data-chart]').forEach(el=>{const c=S.charts[el.dataset.chart];if(!c)return;
 const heads=c.kind=='pyramid'?['Age',...c.sets.flatMap(p=>[p.name+' male %',p.name+' female %'])]:[c.cat||'',...(c.series||[c.val||'Value'])];
 const rows=c.kind=='pyramid'?c.ages.map((a,j)=>[a,...c.sets.flatMap(p=>[p.m[j].toFixed(1),p.f[j].toFixed(1)])]):c.data.map(d=>[d[0],...d.slice(1).map(v=>v==null?'':fmt(c,v))]);
 const leg=c.series&&c.series.length>1?c.series:c.kind=='pyramid'?['Male','Female']:null;
 el.className='chart';
 el.innerHTML=`<h4>${esc(c.title)}</h4><p class="sub">${esc(c.sub)}</p>${leg?`<div class="leg">${leg.map((n,k)=>`<span><i style="background:${col[k]}"></i>${esc(n)}</span>`).join('')}</div>`:''}<div class="plot"><svg role="img" aria-label="${esc(c.title)}"></svg></div><details><summary>Show the data</summary><table><tr>${heads.map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table></details>`;
 const plot=$('.plot',el),svg=$('svg',el),tip=tipFor(plot);let last=0;
 const draw=()=>{const W=Math.round(plot.clientWidth);if(!W||W==last)return;last=W;const[s,H]=DRAW[c.kind](c,W);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.style.height=H+'px';svg.innerHTML=s};
 const ro=new ResizeObserver(draw);ro.observe(plot);draw();
 svg.addEventListener('pointermove',e=>{const t=e.target.dataset&&e.target.dataset.t;if(!t)return tip.hide();const b=plot.getBoundingClientRect(),r=e.target.getBoundingClientRect();tip.show(e.clientX-b.left,Math.max(26,(c.kind=='lines'?e.clientY:r.top)-b.top),t)});
 svg.addEventListener('pointerleave',()=>tip.hide())});

/* ---------- map ---------- */
const map=L.map('map',{zoomControl:false,scrollWheelZoom:false,zoomSnap:.25,minZoom:1.5,maxZoom:16,worldCopyJump:false,attributionControl:true});
map.attributionControl.setPrefix('');
L.control.zoom({position:'topleft'}).addTo(map);
for(const [n,z] of [['base',200],['city',210],['sat',220],['theme',230],['lines',420]]){map.createPane(n).style.zIndex=z}
map.getPane('sat').style.pointerEvents='none';
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t=='dark':matchMedia('(prefers-color-scheme:dark)').matches};
const C=()=>dark()?{land:'#2b2f35',edge:'#4a505a',water:'#1b3a52',green:'#24402c',road:'#6d6a75',main:'#a39fae',rail:'#8d8a96'}:{land:'#f7f5f0',edge:'#c9c5bb',water:'#a9cfe4',green:'#cfe3c4',road:'#cfcad6',main:'#aaa3b6',rail:'#77727f'};
const rend={},cv=p=>rend[p]||(rend[p]=L.canvas({pane:p,padding:.3}));
const LY={},on=new Set();
const get=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()});
const SAT=S.sat&&L.imageOverlay(S.sat.src,S.sat.bounds,{pane:'sat',attribution:'Copernicus Sentinel data 2026'});
const J=(d,pane,style)=>L.geoJSON(d,{pane,renderer:cv(pane),interactive:false,style});
const ready=Promise.all([get('data/map_world.json').then(w=>{const c=C();LY.world=L.geoJSON(w,{pane:'base',renderer:cv('base'),interactive:false,style:f=>({color:c.edge,weight:.8,fillColor:(S.focus||[]).includes(f.properties.a)?(dark()?'#4d3a5e':'#e3d6ee'):c.land,fillOpacity:1}),attribution:'Natural Earth'}).addTo(map)}),
 ...(S.cityMap?[get(S.cityMap).then(d=>{const c=C(),add=(k,s)=>d[k]&&(LY[k]=J(d[k],'city',s));
  LY.city=L.layerGroup([J(d.green,'city',{stroke:false,fillColor:c.green,fillOpacity:1}),J(d.water,'city',{stroke:false,fillColor:c.water,fillOpacity:1}),...(d.stream?[J(d.stream,'city',{color:c.water,weight:1.6})]:[]),...(d.bld?[J(d.street,'city',{color:c.road,weight:2.2}),J(d.bld,'city',{stroke:false,fillColor:dark()?'#4a4653':'#dcd6e2',fillOpacity:1})]:[]),...(d.r_secondary?[J(d.r_secondary,'city',{color:c.road,weight:1})]:[]),J(d.r_primary,'city',{color:c.road,weight:1.6}),J(d.r_trunk,'city',{color:c.main,weight:2}),J(d.r_motorway,'city',{color:c.main,weight:3}),J(d.rail,'city',{color:c.rail,weight:1.2,dashArray:'4 4'})]);
  L.geoJSON(null,{attribution:'© OpenStreetMap, Overture Maps'}).addTo(LY.city);
  LY.boundary=J(d.boundary,'lines',{color:'#8357a3',weight:3,fill:false});
  if(d.tram)LY.tram=J(d.tram,'lines',{color:'#d07a00',weight:4});
  if(d.metro)LY.metro=J(d.metro,'lines',{color:'#d07a00',weight:4});
  if(d.fairham)LY.fairham=J(d.fairham,'lines',{color:'#d07a00',weight:3,fillColor:'#d07a00',fillOpacity:.18})})]:[]),
 ...(S.brazil?[get('data/map_brazil.json').then(d=>{LY.brazil=L.geoJSON(d,{pane:'theme',renderer:cv('theme'),interactive:false,style:f=>({color:dark()?'#7a6b88':'#fff',weight:1,fillColor:f.properties.r=='Nordeste'?'#d07a00':f.properties.r=='Sudeste'?'#8357a3':'#b9b8c0',fillOpacity:f.properties.r=='Nordeste'||f.properties.r=='Sudeste'?.6:.45})})})]:[]),
 ...(S.nigeria?[get('data/map_nigeria.json').then(d=>{LY.ng=d})]:[])]);
const toggle=(k,v)=>{const l=k=='sat'?SAT:LY[k];if(!l)return;if(v&&!map.hasLayer(l))l.addTo(map);if(!v&&map.hasLayer(l))map.removeLayer(l)};
const pinG=L.layerGroup().addTo(map),flowG=L.layerGroup().addTo(map),themeG=L.layerGroup().addTo(map);
const key=$('#mapkey'),lab=$('#maplabel');
let cur=null,satUser=null;
function arc(a,b){const n=40,out=[],dx=b[1]-a[1],dy=b[0]-a[0],k=.18;for(let i=0;i<=n;i++){const t=i/n,o=Math.sin(Math.PI*t)*k;out.push([a[0]+dy*t+dx*o,a[1]+dx*t-dy*o])}return out}
function theme(id){themeG.clearLayers();const T=S.themes&&S.themes[id];
 if(!T){key.hidden=!(cur&&cur.dataset.key);if(!key.hidden){const K=S.keys[cur.dataset.key];key.innerHTML=`<b>${K.t}</b>`+K.r.map(r=>`<div><i style="background:${r[0]};${r[2]?'height:4px;vertical-align:4px':''}"></i>${r[1]}</div>`).join('')}return}
 const ramp=['#efe6f6','#d3bbe4','#b48fd0','#8f62b0','#5d367a'],cls=v=>T.breaks.filter(b=>v>=b).length;
 L.geoJSON(LY.ng.states,{pane:'theme',renderer:cv('theme'),interactive:false,style:f=>{const v=T.data[f.properties.z];return{color:'#fff',weight:.5,fillColor:v==null?'#e3d6ee':ramp[cls(v)],fillOpacity:1}}}).addTo(themeG);
 const zc={'North West':[11.9,6.7],'North East':[10.7,11.6],'North Central':[8.9,6.6],'South East':[6.05,7.6],'South South':[5.1,6.2],'South West':[7.75,4.0]};
 L.geoJSON(LY.ng.zones,{pane:'lines',interactive:false,style:{color:'#191919',weight:1.4,fill:false}}).addTo(themeG);
 const sm=innerWidth<900,ab=z=>sm?z.replace(/(\w)\w* (\w)\w*/,'$1$2'):z;
 if(!cur.dataset.flows)for(const z in zc)L.marker(zc[z],{interactive:false,icon:L.divIcon({className:'',iconSize:[0,0],html:`<div style="transform:translate(-50%,-50%);width:max-content;text-align:center;font:600 ${sm?12:14}px/1.1 'Barlow Condensed',sans-serif;color:#191919;background:rgba(255,255,255,.9);border-radius:5px;padding:${sm?'1px 4px':'3px 6px'}">${ab(z)}${T.data[z]==null?'':`<br><span style="font-size:${sm?14:18}px">${T.fmt?T.fmt(T.data[z]):T.data[z]}</span>`}</div>`})}).addTo(themeG);
 const b=T.breaks;key.hidden=!b.length;key.innerHTML=`<b>${T.t}</b>`+ramp.slice(0,b.length+1).map((r,i)=>`<div><i style="background:${r}"></i>${i==0?'under '+b[0]:i==b.length?b[i-1]+' or more':b[i-1]+' to '+b[i]}</div>`).join('')}
function go(ch,jump){if(ch==cur)return;cur=ch;const d=ch.dataset,ls=(d.layers||'').split(' ');
 const [a,b,z]=d.view.split(',').map(Number),small=innerWidth<900;
 for(const k of ['city','boundary','tram','metro','fairham','brazil'])toggle(k,ls.includes(k)||(k=='city'&&(ls.includes('sat')||ls.includes('map'))));
 const cityV=ls.includes('sat')||ls.includes('map');toggle('sat',cityV&&(satUser==null?ls.includes('sat'):satUser));satEl.parentNode.hidden=!cityV||!SAT;satText();
 pinG.clearLayers();(d.pins||'').split(' ').filter(Boolean).forEach(id=>{const p=S.pins[id];if(!p)return console.warn('pin',id);
  L.marker(p.at,{title:p.n,icon:L.divIcon({className:'',iconSize:[22,22],iconAnchor:[11,25],popupAnchor:[0,-24],html:'<div class="pinm"></div>'})}).bindTooltip(p.n,{permanent:true,direction:p.d||'right',offset:p.d=='left'?[-12,-12]:p.d=='top'?[0,-24]:p.d=='bottom'?[0,2]:[12,-12],className:'lab'}).bindPopup(`<b>${esc(p.n)}</b>${p.t}`).addTo(pinG)});
 flowG.clearLayers();(d.flows||'').split(' ').filter(Boolean).forEach(id=>{const f=S.flows[id];const pts=arc(f.a,f.b);
  L.polyline(pts,{pane:'lines',color:'#fff',weight:(f.w||3)+3,opacity:.75}).addTo(flowG);L.polyline(pts,{pane:'lines',color:f.c||'#8357a3',weight:f.w||3}).bindTooltip(f.n,{sticky:true,className:'lab'}).addTo(flowG);
  const e=pts[40],q=pts[37],an=Math.atan2(-(e[0]-q[0]),e[1]-q[1])*180/Math.PI;L.marker(e,{interactive:false,icon:L.divIcon({className:'',iconSize:[18,18],iconAnchor:[9,9],html:`<svg width="18" height="18" viewBox="-9 -9 18 18" style="transform:rotate(${an}deg)"><path d="M8,0L-7,-7L-3,0L-7,7z" fill="${f.c||'#8357a3'}" stroke="#fff" stroke-width="1.5"/></svg>`})}).addTo(flowG);
  if(f.l)L.marker(pts[S.brazil?6:20],{interactive:false,icon:L.divIcon({className:'',iconSize:[0,0],html:`<div style="transform:translate(-50%,-50%);width:max-content;max-width:140px;text-align:center;background:rgba(255,255,255,.94);color:#191919;border-radius:5px;padding:3px 7px;font:600 14px/1.2 'Barlow Condensed',sans-serif">${f.l}</div>`})}).addTo(flowG)});
 theme(d.theme);
 lab.innerHTML=d.label?`<span>${esc(d.label)}</span>`:'';
 const zz=z-(small?(z>8?1:S.nigeria?(d.flows?.35:1.25):.9):0),la=small&&S.nigeria&&!d.flows?a-.9:a;
 jump||calm?map.setView([la,b],zz,{animate:false}):map.flyTo([la,b],zz,{duration:1.3});
 sel.value=ch.id;$('.top .bar').style.width=(100*chs.indexOf(ch)/(chs.length-1))+'%'}
const SatC=L.Control.extend({options:{position:'topleft'},onAdd(){const w=L.DomUtil.create('div','leaflet-bar'),a=L.DomUtil.create('a','satbtn',w);a.href='#';a.role='button';L.DomEvent.on(a,'click',e=>{L.DomEvent.stop(e);satUser=!map.hasLayer(SAT);toggle('sat',satUser);satText()});this.a=a;return w}});
const sc=new SatC().addTo(map),satEl=sc.a;
function satText(){if(SAT)satEl.textContent=map.hasLayer(SAT)?'Show map':'Show satellite'}

/* ---------- moving through the story ---------- */
const chs=$$('.ch'),sel=$('#jump');
sel.innerHTML=chs.map(c=>`<option value="${c.id}">${esc($('h2',c).textContent)}</option>`).join('');
const jumpTo=c=>c&&c.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});
sel.onchange=()=>jumpTo(document.getElementById(sel.value));
const step=n=>jumpTo(chs[Math.max(0,Math.min(chs.length-1,chs.indexOf(cur)+n))]);
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#board').onclick=e=>{const b=document.body.classList.toggle('board');e.target.textContent=b?'Normal view':'Board mode';setTimeout(()=>map.invalidateSize(),50)};
addEventListener('keydown',e=>{if(!document.body.classList.contains('board')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key=='ArrowRight'||e.key=='PageDown'){e.preventDefault();step(1)}if(e.key=='ArrowLeft'||e.key=='PageUp'){e.preventDefault();step(-1)}});
let tick=0;
const pick=()=>{tick=0;const line=innerWidth<900?innerHeight*.36+150:innerHeight*.42;let best=chs[0];for(const c of chs)if(c.getBoundingClientRect().top<line)best=c;go(best)};
{const [a,b,z]=S.start;map.setView([a,b],z)}
ready.then(()=>{go(chs[0],true);addEventListener('scroll',()=>{if(!tick)tick=setTimeout(pick,120)},{passive:true});pick();window.storyReady=true}).catch(e=>{console.error(e);lab.innerHTML='<span>The map could not load. The story still works without it.</span>'});
const mo=new ResizeObserver(()=>map.invalidateSize());mo.observe($('.mapcol'));

/* ---------- key terms and specification wording ---------- */
const pop=$('#pop');let popFor=null;
function show(el,t,b){pop.innerHTML=`<b>${esc(t)}</b>${esc(b)}`;pop.hidden=false;const r=el.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight;pop.style.left=Math.max(12,Math.min(innerWidth-w-12,r.left))+'px';pop.style.top=(r.bottom+h+10>innerHeight?r.top-h-8:r.bottom+8)+'px';popFor=el}
$$('dfn').forEach(d=>{const k=(d.dataset.t||d.textContent).toLowerCase(),t=S.terms[k];if(!t)return console.warn('term',k);d.tabIndex=0;d.role='button';d.dataset.k=k});
document.addEventListener('click',e=>{const d=e.target.closest('dfn,[data-spec]');if(!d||popFor==d){pop.hidden=true;popFor=null;return}
 if(d.dataset.spec)show(d,'Specification '+d.dataset.spec,S.spec[d.dataset.spec]);else show(d,d.textContent,S.terms[d.dataset.k])});
addEventListener('keydown',e=>{if(e.key=='Escape'){pop.hidden=true;popFor=null}if(e.key=='Enter'&&e.target.matches&&e.target.matches('dfn'))e.target.click()});
addEventListener('scroll',()=>{if(!pop.hidden){pop.hidden=true;popFor=null}},{passive:true});
const gl=$('#gloss');if(gl)gl.innerHTML=[...new Set($$('dfn').map(d=>d.dataset.k).filter(Boolean))].sort().map(k=>`<li><b>${esc(k[0].toUpperCase()+k.slice(1))}:</b> ${esc(S.terms[k])}</li>`).join('');

/* ---------- before and after slider ---------- */
$$('.ba').forEach(b=>{const r=b.nextElementSibling,set=v=>{b.style.setProperty('--x',v+'%');r.value=v};r.oninput=()=>set(r.value);
 const mv=e=>{const q=b.getBoundingClientRect();set(Math.max(0,Math.min(100,100*(e.clientX-q.left)/q.width)))};b.onpointerdown=e=>{mv(e);b.setPointerCapture(e.pointerId);b.onpointermove=mv};b.onpointerup=b.onpointercancel=()=>b.onpointermove=null});

/* ---------- confidence ratings, shared with My checklist on the main site ---------- */
const box=$('#rag');if(box){let rag={};try{rag=JSON.parse(localStorage.getItem('nga-rag'))||{}}catch(e){}
 const dr=()=>{box.innerHTML=S.rag.map(([k,t])=>`<div class="ragrow"><span>${esc(t)}</span><span class="rag" role="group" aria-label="${esc(t)}">${[['r','Red'],['a','Amber'],['g','Green']].map(([v,n])=>`<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${rag[k]==v}" aria-label="${n}">${n[0]}</button>`).join('')}</span></div>`).join('')};dr();
 box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const{k,v}=b.dataset;if(rag[k]==v)delete rag[k];else rag[k]=v;try{localStorage.setItem('nga-rag',JSON.stringify(rag))}catch(x){}dr();box.querySelector(`[data-k="${CSS.escape(k)}"][data-v="${v}"]`).focus()}}

/* ---------- Egan's wheel ---------- */
const wh=$('.wheel');if(wh){const E=S.egan,n=E.length,svg=$('svg',wh),out=$('.out',wh),P=(r,a)=>[200+r*Math.cos(a),200+r*Math.sin(a)];
 const draw=k=>{svg.innerHTML=E.map((e,i)=>{const a=i/n*2*Math.PI-Math.PI/2-Math.PI/n,b=a+2*Math.PI/n,m=(a+b)/2,[x1,y1]=P(192,a),[x2,y2]=P(192,b),[x3,y3]=P(62,b),[x4,y4]=P(62,a),[tx,ty]=P(132,m),w=e.s;
  return `<path data-i="${i}" tabindex="0" role="button" aria-label="${esc(e.n)}" d="M${x1},${y1}A192,192 0 0 1 ${x2},${y2}L${x3},${y3}A62,62 0 0 0 ${x4},${y4}z" fill="${i==k?'var(--brand)':'var(--soft)'}"/>`+w.map((t,j)=>`<text x="${tx}" y="${ty+5+(j-(w.length-1)/2)*16}" fill="${i==k?'#fff':'var(--ink)'}">${t}</text>`).join('')}).join('')+'<text x="200" y="196" fill="var(--ink)" style="font-size:17px">Sustainable</text><text x="200" y="215" fill="var(--ink)" style="font-size:17px">community</text>';
  out.innerHTML=`<h4>${esc(E[k].n)}</h4><p style="margin:0 0 6px"><b>What it means:</b> ${E[k].m}</p><p style="margin:0"><b>In Nottingham:</b> ${E[k].x}</p>`};
 draw(0);const act=e=>{const i=e.target.dataset&&e.target.dataset.i;if(i!=null){draw(+i);svg.querySelector(`[data-i="${i}"]`).focus({preventScroll:true})}};svg.onclick=act;svg.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();act(e)}}}
}
