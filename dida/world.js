let T,scene,cam;const world=document.querySelector('#world')
const spots=[[-5,1],[0,-5],[5,1]],keys={},rewards=[],labels=[],crystals=[],festival=[],npcs=[],districtLayers=[]
let altitude=0,shadow,renderer,goal,hero,previous=0,heading=0,contextLost=false
const navy=0x183775,blue=0x3454d1,mint=0x52edca,white=0xffffff,pink=0xff8898,gold=0xffbb44
function group(x,y,z,parent=scene){const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
const mats=new Map(),geos=new Map()
function mesh(type,dims,c,x,y,z,parent=scene){
 const k=type.name+dims.join(',')
 if(!geos.has(k))geos.set(k,new type(...dims))
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,flatShading:true}))
 const o=new T.Mesh(geos.get(k),mats.get(c));parent.add(o);o.position.set(x,y,z);return o
}
const box=(x,y,z,a,b,d,c,p)=>mesh(T.BoxGeometry,[a,b,d],c,x,y,z,p)
const drum=(x,y,z,r,h,c,p,n=32,r2=r)=>mesh(T.CylinderGeometry,[r2,r,h,n],c,x,y,z,p)
const ball=(x,y,z,r,c,p)=>mesh(T.IcosahedronGeometry,[r,1],c,x,y,z,p)
function arch(p,s){
 const g=group(0,0,0,p);g.scale.setScalar(s)
 for(let i=-1;i<=1;i+=2) {
  drum(.7*i,.49,0,.29,1,white,g,12,.32).rotation.z=i*.19
  ball(.79*i,.04,0,.29,white,g)
 }
 mesh(T.TorusGeometry,[.61,.32,10,24,Math.PI],white,0,.98,0,g)
 box(0,1,0,1.22,.58,.55,white,g)
 const a=box(-.34,2.08,0,.63,.16,.2,mint,g);a.rotation.z=.32
 drum(0,.35,0,.24,.14,mint,g,3).rotation.set(Math.PI/2,Math.PI/2,0)
 return g
}
function build(){
 if(contextLost)return false
 T=window.THREE;
 if(!T)return false
 scene=new T.Scene();cam=new T.OrthographicCamera(-10,10,10,-10,.1,100)
 try{renderer=new T.WebGLRenderer({canvas:world,antialias:true})}catch(e){renderer=null;return false}
 renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.25:1.5))
 scene.background=new T.Color(0xade2fa)
 scene.add(new T.HemisphereLight(0xfffffa,0xc4d9ff,1.95))
 const light=new T.DirectionalLight(0xfff4dd,2.1);light.position.set(-6,12,6);scene.add(light)
 for(let i=0;i<24;i++){
  const x=Math.cos(i*18.23)*15,z=(i%2?1:-1)*(11+(i%9)*1.9)
  for(let j=-1;j<=1;j++)ball(x+j*1.36,-3,z,1.6-Math.abs(j)*.45,0xe8f6ff).scale.y=.63
 }
 shadow=drum(0,.061,0,.85,.018,0x9db9dc)
 
 drum(0,-1,0,9.55,1.45,0x42799b,scene,48,10)
 drum(0,-.25,0,10,.45,0x71c6a3,scene,48)
 drum(0,-.04,0,8.3,.08,0xe6edfa,scene,64)
 for(let i=0;i<12;i++){
  const p=group(0,0,0);p.rotation.y=i*Math.PI/6
  box(0,.016,4.2,.12,.02,7.6,0xaac4ec,p)
  if(i%2)box(0,.024,5.3,1.15,.02,5.5,0x90baf5,p)
  for(let j of [-1,1]){
   const t=group(j*.95,0,8.4,p),h=1+.35*Math.sin(i*12+j)
   drum(0,.12,0,.88,.24,0x52b58d,t,8)
   drum(0,.67,0,.13,1.3,0x93664e,t,7)
   ball(0,h+.68,0,.79,i%4?0x38b48c:pink,t).scale.y=h*1.2
   ball(.35,h+.4,.21,.52,i%4?0x83dc80:0xffb6bd,t)
  }
  if(i%2===0){box(0,.4,6.8,1.6,.2,.54,0xe3a16e,p);for(let s of [-.55,.55])box(s,.2,6.8,.1,.4,.4,navy,p)}
 }
 for(let r of [2.25,3.9,7.28])mesh(T.TorusGeometry,[r,.06,5,64],blue,0,.035,0).rotation.x=Math.PI/2
 drum(0,.14,0,1.77,.27,blue);drum(0,.33,0,1.59,.16,white);drum(0,.45,0,1.38,.12,0x48cfee)
 arch(group(0,.58,0),1.29)
 for(let d=0;d<2;d++)districtLayers.push(group(0,0,0))
 missions.forEach((mission,i)=>{
  const [x,z]=spots[i%3],layer=districtLayers[Math.floor(i/3)]
  const p=group(x,0,z,layer),c=[blue,0x11a5ae,0xb05e52,0x815bd6,0x167e83,0xe29942][i]
  p.rotation.y=-x*.083
  drum(0,.12,0,2,.22,0xb4cce8,p)
  box(0,1,0,2.54,1.65,2,white,p)
  box(0,1.8,0,2.88,.24,2.36,c,p)
  box(0,.75,1.03,.56,1.14,.08,navy,p)
  for(let j of [-1,1]){
   box(.8*j,1,1.03,.52,.69,.08,0x42bce6,p)
   box(.8*j,1.05,1.09,.055,.69,.04,white,p)
   box(1.28*j,1,0,.06,.68,1.55,navy,p)
  }
  if(i===1){ball(0,1.9,0,1,0x52dadd,p);drum(0,1.97,0,1.16,.14,navy,p)}
  else if(i===3){ // Estação da memória: arco, relógio e pequenos vagões.
   drum(0,2.05,0,1.65,.4,c,p,8)
   const clock=drum(0,2.6,.8,.42,.16,white,p,24);clock.rotation.x=Math.PI/2
   box(0,2.6,.91,.025,.35,.035,navy,p);box(.1,2.7,.91,.22,.035,.035,navy,p)
   for(let k=0;k<3;k++){const train=group(-1.16+k*.75,.22,1.69,p);box(0,.23,0,.67,.46,.4,c,train);for(const side of [-1,1])ball(.2*side,0,.12,.12,navy,train)}
  }else if(i===4){ // Guardião: escudo na fachada e antenas de segurança.
   drum(0,2.15,0,1.72,.65,c,p,6,.65)
   const shield=group(0,2.03,1.12,p);box(0,.24,0,.9,.48,.18,mint,shield)
   const point=box(0,-.04,0,.62,.62,.18,mint,shield);point.rotation.z=Math.PI/4
   box(0,.2,.13,.15,.52,.12,navy,shield);box(0,.2,.13,.45,.15,.12,navy,shield)
  }else if(i===5){ // Jornal: telhado de imprensa e caderno aberto.
   box(0,2.17,0,2.88,.25,2.34,c,p)
   for(let k of [-1,1]){
    const page=box(k*.46,2.55,.2,.9,.14,1.15,white,p);page.rotation.z=k*.18
    for(let line=0;line<3;line++)box(k*.46,2.65,-.13+line*.25,.53,.035,.045,navy,p)
   }
  }else {drum(0,2.32,0,1.98,.9,c,p,4,.18).rotation.y=Math.PI/4}
  const reward=group(0,0,0,p);rewards.push(reward)
  for(let j of [-1,1]){ball(j*1.26,.4,1.23,.44,0x45b872,reward);ball(j*1.26,.78,1.23,.22,gold,reward)}
  box(0,3.15,0,.065,.94,.065,navy,reward);box(.37,3.4,0,.72,.44,.08,mint,reward)
  // Moradores próprios, cada um com silhueta e cor de missão.
  const npc=group(-1.4,.3,1.76,p);npcs.push(npc)
  drum(0,.55,0,.34,.7,c,npc,8)
  const head=i===0||i===4?box(0,1.12,0,.68,.6,.58,i===0?gold:mint,npc):ball(0,1.13,0,.4,i===1?mint:white,npc)
  for(let side of [-1,1])ball(side*.13,1.14,.31,.06,navy,npc)
  if(i===2){box(0,1.64,0,.5,.12,.44,blue,npc);box(0,1.57,0,.76,.07,.55,blue,npc)}
  if(i===1){box(.34,.62,.17,.26,.44,.28,white,npc);ball(0,1.53,0,.12,gold,npc)}
  if(i===3){box(0,1.53,0,.7,.12,.6,c,npc);box(0,1.46,.3,.88,.1,.4,navy,npc)}
  if(i===4){box(0,.7,.3,.46,.42,.18,blue,npc);box(0,.7,.42,.23,.1,.08,white,npc)}
  if(i===5){box(.36,.65,.35,.36,.5,.08,white,npc);box(.36,.73,.41,.24,.065,.04,navy,npc)}
 })
 // Lanternas e varais de bandeirinhas ao redor das árvores.
 for(let i=0;i<12;i++){
  const a=(i+.5)*Math.PI/6,post=group(Math.cos(a)*7.7,0,Math.sin(a)*7.7)
  post.rotation.y=-a
  drum(0,1.25,0,.06,2.5,navy,post,8)
  drum(0,2.65,0,.21,.44,gold,post,8)
  drum(0,2.96,0,.32,.22,navy,post,8,.06)
  const garland=group(0,0,0,post);festival.push(garland)
  for(let j=0;j<5;j++){
   const b=(j+1)*Math.PI/36
   drum(7.7*(Math.cos(b)-1),2.44-.3*Math.sin(6*b),7.7*Math.sin(b),.025,.44,[mint,pink,gold][j%3],garland,4,.23)
  }
 }
 hero=group(0,0,4.4)
 hero.rotation.x=-.32;const face=arch(hero,1.04)
 for(let i of [-1,1])ball(i*.33,1.29,.295,.087,navy,face)
 ball(0,1.13,.29,.096,navy,face).scale.set(1,.63,.5)
 for(let i=0;i<28;i++){
  const a=i*2.4
  crystals.push(ball(2.1*Math.sin(a),0,2.1*Math.cos(a),.095,[gold,mint,pink][i%3]))
 }
 // A festa é desbloqueada ao completar as seis missões. Fitas e luminárias não dependem só de cor.
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,p=group(Math.cos(a)*3.65,0,Math.sin(a)*3.65)
  drum(0,1.8,0,.065,3.6,navy,p,8)
  ball(0,3.66,0,.23,i%2?gold:mint,p)
  const pennant=box(0,3.13,0,.65,.42,.068,i%2?pink:blue,p)
  p.rotation.y=-a; pennant.rotation.z=.21;festival.push(p)
 }
 resize();requestAnimationFrame(frame);return true
}
function setDistrictScene(i){
 if(!scene||!hero)return;
 districtLayers.forEach((layer,d)=>{layer.visible=d===i})
 scene.background.set(i===0?0xade2fa:0xd8d3ff);
 hero.position.set(0,.5,4.4);altitude=0;goal=null;
}
function resize(){
 if(!renderer)return
 const ratio=innerWidth/innerHeight,w=Math.max(16.8,18.5*ratio)
 cam.left=-w/2;cam.right=w/2;cam.top=w/ratio/2;cam.bottom=-cam.top
 cam.position.set(0,19,19);cam.lookAt(0,.6,0);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.25:1.5));renderer.setSize(innerWidth,innerHeight)
}
window.addEventListener('resize',resize)
function project(x,y,z){
 const v=new T.Vector3(x,y,z).project(cam)
 return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]
}
function walk(x,z,mission){
 let k=Math.max(1,Math.hypot(x,z)/7.4)
 goal={x:x/k,z:z/k,mission}
}
function visit(i){if(!canVisit(i))return;if(!active3D)return launch(i);walk(spots[i%3][0],spots[i%3][1]+1.9,i)}
world.onpointerdown=e=>{
 if(!active3D||panel.open)return;
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
 const v=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
 if(!v)return;
 const i=spots.findIndex(([x,z])=>Math.abs(v.x-x)<1.55&&v.z>z-3.1&&v.z<z+1.3)
 if(i>=0)visit(i+district*3);else walk(v.x,v.z)
}
onkeydown=e=>{
 if(panel.open||game.hidden||!active3D)return
 if(e.key.startsWith('Arrow'))e.preventDefault()
 keys[e.key.toLowerCase()]=true
 if(e.key===' '&&hero&&e.target.tagName!=='BUTTON')spots.forEach(([x,z],i)=>{if(Math.hypot(x-hero.position.x,z-hero.position.z)<2.6)launch(i+district*3)})
}
onkeyup=e=>delete keys[e.key.toLowerCase()]
function clearKeys(){Object.keys(keys).forEach(k=>delete keys[k])}
onblur=clearKeys
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearKeys()})
world.addEventListener('webglcontextlost',event=>{
 event.preventDefault();contextLost=true;active3D=false;renderer=null;goal=null;world.hidden=true;
 game.classList.add('lite');labels.forEach(b=>{b.style.left='';b.style.top=''});refresh();
})
function frame(t){
 requestAnimationFrame(frame)
 if(!active3D||!renderer||document.hidden||game.hidden||panel.open||t-previous<30)return
 const dt=Math.min(.06,(t-previous)/1000);previous=t
 const p=hero.position
 const dx=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),dz=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))
 if(dx||dz)walk(p.x+dx,p.z+dz)
 if(goal){
  // Levita ao passar por cima de obstáculos.
 
  const a=goal.x-p.x,b=goal.z-p.z,d=Math.hypot(a,b)
  if(d<.12){const i=goal.mission;goal=null;if(i!=null)launch(i)}
  else{const f=Math.min(1,dt*6.3/d);p.x+=a*f;p.z+=b*f;heading=Math.atan2(a,b);hero.rotation.y+=Math.atan2(Math.sin(heading-hero.rotation.y),Math.cos(heading-hero.rotation.y))*Math.min(1,dt*9)}
 }
 shadow.position.x=p.x;shadow.position.z=p.z;p.y=.50+(reducedMotion?0:.1*Math.sin(t*.004));const roof=spots.some(([x,z])=>Math.abs(p.x-x)<1.95&&Math.abs(p.z-z)<1.65)
 altitude+=((roof||Math.hypot(p.x,p.z)<2.2?3.1:0)-altitude)*Math.min(1,dt*12);p.y+=altitude
 shadow.visible=p.y<1
 hero.rotation.z=goal&&!reducedMotion?.08*Math.sin(t*.014):0
 const allDone=won().length===missions.length
 festival.forEach((p,i)=>{p.visible=allDone||i<2*won().length})
 crystals.forEach((c,i)=>{c.visible=allDone;c.position.y=2.8+(reducedMotion?0:Math.sin(t*.002+i)*1.4);c.rotation.y=reducedMotion?0:t*.003})
 npcs.forEach((npc,i)=>{npc.rotation.y=reducedMotion?0:Math.sin(t*.0014+i)*.18})
 const headerHeight=document.querySelector('#game header').offsetHeight
 labels.forEach((l,i)=>{
  rewards[i].visible=done(i);
  if(l.hidden)return;
  const [x,z]=spots[i%3],pt=project(x,3,z)
  const half=l.offsetWidth/2+5
  l.style.left=Math.max(half,Math.min(innerWidth-half,pt[0]))+'px';
  l.style.top=Math.max(headerHeight+l.offsetHeight+3,pt[1])+'px';
  rewards[i].visible=done(i)
 })
 renderer.render(scene,cam)
}
