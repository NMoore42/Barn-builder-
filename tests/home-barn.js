// Tom's barn as the starting point: the 12 ft lean-tos, the loft with stairs beside it, and the Refresh barn button.
const {chromium}=require('playwright');const path=require('path');const L=process.env.LIBS||path.join(__dirname,'libs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
let pass=0,fail=0;const res=(ok,n,x)=>{ok?pass++:fail++;console.log((ok?'PASS ':'FAIL ')+n+(x!==undefined?'  ('+x+')':''));};
const p=await b.newPage({viewport:{width:1180,height:820}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
for(const [re,f] of [[/three\.min\.js/,'three.min.js'],[/OrbitControls\.js/,'OrbitControls.js'],[/jspdf\.umd\.min\.js/,'jspdf.umd.min.js']])await p.route(re,r=>r.fulfill({path:path.join(L,f),contentType:'text/javascript'}));
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.waitForTimeout(1400);await p.click('#sheet button.primary');
const ev=f=>p.evaluate(f);
let r=await ev(()=>{const s=window.__barn.getState();return {n:s.items.length,b:s.b,loft:s.items.find(i=>i.t==='loft'),st:s.items.find(i=>i.t==='sidestairs')};});
res(r.n===18&&r.b.wall===14&&r.b.siding==='#5f7890','opens on his barn',JSON.stringify([r.n,r.b.wall,r.b.siding]));
res(r.loft.L===24&&r.loft.W===12&&r.loft.H===8,'loft is 12 x 24 with its floor at 8 ft (7 ft clear underneath)',JSON.stringify(r.loft));
res(r.st&&r.st.side===1&&r.st.H===8,'stairs beside the loft, loft on their right',JSON.stringify(r.st));
r=await ev(()=>{const w=window.__barn.walls;return ['shop-div','w-main','shop-w','lw-w','shop-s','le-e'].map(k=>[k,w[k].L,w[k].def.a]);});
res(JSON.stringify(r.map(x=>x[1]))==='[32,16,32,16,12,48]'&&r[5][2][0]===58&&r[2][2][0]===2,'workshop 12 x 32, parking 12 x 16, right lean-to 12 wide',JSON.stringify(r));
// the parking lean-to: stove outside the shop, 3 ft from the car, barn door opening clear of the stove; tractor clear of the stairs
r=await ev(()=>{const s=window.__barn.getState(),f=t=>s.items.find(i=>i.t===t),c=f('car'),st=f('jacketstove'),tr=f('tractor'),ss=f('sidestairs'),d=s.walls['w-main'].o[0];
  return {gap:+((st.x-1.15)-(c.x+6.05/2)).toFixed(2),stoveZ:[st.z-1.45,st.z+1.45],carZ:[c.z-15.25/2,c.z+15.25/2],door:[32+d.u-d.w/2,32+d.u+d.w/2],tr:[tr.x-3,tr.x+3,tr.z-6.25,tr.z+6.25],ss:[ss.x-1.75,ss.x+1.75,ss.z-6.75,ss.z+6.75]};});
res(r.gap>=1.25,'car body at least 15 in from the stove jacket',r.gap);
{const m=await ev(()=>{const c=window.__barn.getState().items.find(i=>i.t==='car');return +((c.x-6.05/2-.46)-2.25).toFixed(2);});res(m>=.3,'mirrors clear the lean-to posts when backing in',m);}
res(r.stoveZ[0]>=32.25&&r.carZ[0]>=32.25&&r.carZ[1]<=48,'stove outside the shop, car fully under the lean-to',JSON.stringify([r.stoveZ,r.carZ]));
res(r.door[0]>r.stoveZ[1],'barn door into the parking opens past the stove',JSON.stringify(r.door));
res(r.tr[2]>r.ss[3]&&r.tr[2]>24.25&&r.tr[0]>=33.75,'tractor in front of the loft, right side, clear of the stairs',JSON.stringify(r.tr));
// stove 1 ft off both walls behind shields; duct meets the stove's wall stub; bench stops short of the return grille; chimney tall enough
r=await ev(()=>{const s=window.__barn.getState(),f=t=>s.items.filter(i=>i.t===t),st=f('jacketstove')[0],sh=f('shield'),du=f('duct')[0],wb=f('workbench')[0];
  return {back:+((st.z-1.45)-32.25).toFixed(2),side:+(13.75-(st.x+1.15)).toFixed(2),shields:sh.length,ductStart:du.z+7,stub:st.z-1.45-1.6,benchEnd:wb.x+4,grille:st.x-.8,chim:window.__barn.chimneyTop(st.x,st.z)};});
res(r.back>=1&&r.side>=1&&r.shields===2,'stove 1 ft off both walls, two shields',JSON.stringify(r));
res(Math.abs(r.ductStart-r.stub)<.3,'supply duct meets the stub through the wall',JSON.stringify([r.ductStart,r.stub]));
res(r.benchEnd<r.grille,'bench stops before the return grille',JSON.stringify([r.benchEnd,r.grille]));
res(r.chim>=18&&r.chim<=19.5,'chimney 2 ft above the barn roof within 10 ft',r.chim);
// branch into the barn: damper on the branch, register past the barn wall, clear of the slider; transfer grille high in the same wall
r=await ev(()=>{const s=window.__barn.getState(),du=s.items.filter(i=>i.t==='duct'),br=du.find(d=>d.r===0),dm=s.items.find(i=>i.t==='damper'),tg=s.items.find(i=>i.t==='transfer'),sl=s.walls['shop-div'].o[0];
  return {brEnd:br.x+br.L/2,brStart:br.x-br.L/2,brZ:br.z,dm:[dm.x,dm.z,!!dm.shut],slider:[sl.u-sl.w/2,sl.u+sl.w/2],tg:[tg.x,tg.z,tg.H||10.5]};});
res(r.brStart<=11.7&&r.brEnd>14.5&&(r.brZ>r.slider[1]+1||r.brZ<r.slider[0]-1),'branch runs from the main duct into the barn, clear of the slider',JSON.stringify(r));
res(r.dm[0]>r.brStart&&r.dm[0]<13.75&&r.dm[1]===r.brZ&&!r.dm[2],'damper on the shop side of the branch, open',JSON.stringify(r.dm));
res(r.tg[0]===14&&r.tg[2]>=9&&(r.tg[1]<r.slider[0]-1||r.tg[1]>r.slider[1]+1),'transfer grille high in the shop-to-barn wall',JSON.stringify(r.tg));
r=await ev(()=>{const B=window.__barn,s=B.getState();s.items.find(i=>i.t==='damper').shut=1;const l=B.encodeLink(Object.assign({},s,{name:'x'}));B.applyState(B.decode('https://h/#'+l));return !!B.getState().items.find(i=>i.t==='damper').shut;});
res(r,'a closed damper stays closed through a share link');
// snapping: drop the stairs out in the barn near the loft's left edge and they line up with it, landing beside the loft
r=await ev(()=>{const B=window.__barn,st=B.items().find(i=>i.t==='sidestairs');st.x=31;st.z=20;st.r=272;const ok=B.snapStairs(st);return [ok,st.x,st.z,st.r,st.side];});
res(r[0]&&r[1]===32&&Math.abs(r[2]-20)<.01&&r[3]===270&&r[4]===1,'stairs snap along the loft edge',JSON.stringify(r));
r=await ev(()=>{const B=window.__barn,st=B.items().find(i=>i.t==='sidestairs');st.z=2;B.snapStairs(st);return [st.x,st.z];});
res(r[0]===32&&r[1]>=6.99,'landing cannot run past the end of the loft',JSON.stringify(r));
r=await ev(()=>{const B=window.__barn,st=B.items().find(i=>i.t==='sidestairs');st.r=90;st.z=12;B.snapStairs(st);return [st.x,st.r,st.side];});
res(r[0]===32&&r[1]===90&&r[2]===-1,'turned around, they climb the other way with the loft still beside them',JSON.stringify(r));
// walking: up the flight toward the back wall, onto the landing, then right onto the loft
const walkTo=(x,z,y,tx,tz)=>p.evaluate(([x,z,y,tx,tz])=>{const W=window.__barn,w=W.walk;w.on=true;w.x=x;w.z=z;w.y=y;
  for(let i=0;i<4000;i++){const dx=tx-w.x,dz=tz-w.z,l=Math.hypot(dx,dz);if(l<.1)break;const s=Math.min(.08,l);if(!W.tryStep(w.x+dx/l*s,w.z+dz/l*s))break;}
  return [+w.x.toFixed(1),+w.z.toFixed(1),+w.y.toFixed(1)];},[x,z,y,tx,tz]);
await ev(()=>{const B=window.__barn,s=B.getState();s.items=s.items.filter(i=>['loft','sidestairs'].includes(i.t));const st=s.items.find(i=>i.t==='sidestairs');st.x=32;st.z=7;st.r=270;st.side=1;B.applyState(s);});
r=await walkTo(32,16,0,32,1.6);res(r[2]===8&&r[1]<3,'climb the stairs to the landing',JSON.stringify(r));
r=await walkTo(r[0],r[1],r[2],38,r[1]);res(r[0]>37&&r[2]===8,'step off the landing onto the loft',JSON.stringify(r));
r=await walkTo(32,9,4.3,38,9);res(r[0]<34.5,'the loft railing stops you partway up the flight',JSON.stringify(r));
r=await walkTo(32,2,8,28,2);res(r[0]>30,'the landing guard stops you on the open side',JSON.stringify(r));
// Refresh barn
await ev(()=>{const B=window.__barn,s=B.getState();s.b.siding='#a8322a';s.items=[];B.applyState(s);});
r=await p.$eval('#mReset',e=>e.innerText);res(/Refresh barn/.test(r)&&/latest from Nick/.test(r),'Refresh barn button with its note',JSON.stringify(r));
await ev(()=>document.getElementById('mReset').click());
r=await p.$eval('#modal',e=>e.innerText);res(/Load your latest barn/i.test(r)&&/Yes, load it/.test(r),'asks before replacing',JSON.stringify(r.slice(0,80)));
await p.click('#modal button:has-text("Yes, load it")');
r=await ev(()=>{const s=window.__barn.getState();return [s.items.length,s.b.siding];});res(r[0]===18&&r[1]==='#5f7890','loads his barn back',JSON.stringify(r));
r=await p.$eval('#toast',e=>e.textContent);res(r==='Your barn is loaded.','says it is loaded',r);
r=await ev(()=>JSON.parse(localStorage.getItem('poleBarnPlanner.v1.layers')));res(r&&r.roof===true&&r.trusses===true&&r.hvac!==false,'roof, trusses and heating turned on',JSON.stringify(r));
// Heating layer
await ev(()=>document.getElementById('btnLayers').click());
r=await ev(()=>{const cb=document.getElementById('lay-hvac');const lab=cb.parentElement.textContent;cb.click();
  const it=window.__barn.items();const heat=it.filter(i=>['jacketstove','duct','damper','transfer','shield'].includes(i.t));
  const out=[lab,heat.length,heat.every(i=>!i.g.visible),it.filter(i=>!heat.includes(i)).every(i=>i.g.visible)];cb.click();out.push(heat.every(i=>i.g.visible));return out;});
await ev(()=>document.getElementById('btnLayers').click());
res(/Heating/.test(r[0])&&r[1]>=5&&r[2]&&r[3]&&r[4],'Heating layer hides only the stove and ducts, and brings them back',JSON.stringify(r));
await p.click('#btnUndo');r=await ev(()=>window.__barn.getState().items.length);res(r===0,'Undo brings back what was there',r);
// blueprint sizes
r=(await ev(()=>window.__barn.blueprintSheets().join(''))).replace(/&#39;/g,"'").replace(/&quot;/g,'"');
res(r.includes("56'-0\" overall")&&r.includes("32'-0\"")&&r.includes("16'-0\"")&&r.includes("12'-0\""),'blueprint shows 12 / 32 / 12 and 56 overall');
res(r.includes("56'-0\" x 48'-0\""),'blueprint list has 56 x 48');
console.log('errors',errs);console.log('TOTAL '+pass+' passed, '+fail+' failed');await b.close();})();
