const T=THREE,world=document.querySelector('canvas'),scene=new T.Scene(),cam=new T.OrthographicCamera(-10,10,10,-10,.1,100)
const spots=[[-5,1],[0,-5],[5,1]],keys={},rewards=[],labels=[],crystals=[]
let altitude=0,shadow,renderer,goal,hero,angle=0,previous=0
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
 try{renderer=new T.WebGLRenderer({canvas:world,antialias:true})}catch(e){world.hidden=true;return}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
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
 spots.forEach(([x,z],i)=>{
  const p=group(x,0,z),c=[blue,0x11a5ae,0xb05e52][i]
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
  else {drum(0,2.32,0,1.98,.9,c,p,4,.18).rotation.y=Math.PI/4}
  const reward=group(0,0,0,p);rewards.push(reward)
  for(let j of [-1,1]){ball(j*1.26,.4,1.23,.44,0x45b872,reward);ball(j*1.26,.78,1.23,.22,gold,reward)}
  box(0,3.15,0,.065,.94,.065,navy,reward);box(.37,3.4,0,.72,.44,.08,mint,reward)
 })
 hero=group(0,0,4.4)
 hero.rotation.x=-.32;const face=arch(hero,1.04)
 for(let i of [-1,1])ball(i*.33,1.29,.295,.087,navy,face)
 ball(0,1.13,.29,.096,navy,face).scale.set(1,.63,.5)
 for(let i=0;i<28;i++){
  const a=i*2.4
  crystals.push(ball(2.1*Math.sin(a),0,2.1*Math.cos(a),.095,[gold,mint,pink][i%3]))
 }
 resize();requestAnimationFrame(frame)
}
function resize(){
 if(!renderer)return
 const ratio=innerWidth/innerHeight,w=Math.max(16.8,18.5*ratio)
 cam.left=-w/2;cam.right=w/2;cam.top=w/ratio/2;cam.bottom=-cam.top
 cam.position.set(0,19,19);cam.lookAt(0,.6,0);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 renderer.setSize(innerWidth,innerHeight)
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
function visit(i){if(!renderer)return launch(i);walk(spots[i][0],spots[i][1]+1.9,i)}
world.onpointerdown=e=>{
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
 const v=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
 const i=spots.findIndex(([x,z])=>Math.abs(v.x-x)<1.55&&v.z>z-3.1&&v.z<z+1.3)
 if(i>=0)visit(i);else walk(v.x,v.z)
}
onkeydown=e=>{
 if(panel.open||game.hidden)return
 if(e.key.startsWith('Arrow'))e.preventDefault()
 keys[e.key.toLowerCase()]=true
 if(e.key===' '&&hero&&e.target.tagName!=='BUTTON')spots.forEach(([x,z],i)=>{if(Math.hypot(x-hero.position.x,z-hero.position.z)<2.6)launch(i)})
}
onkeyup=e=>delete keys[e.key.toLowerCase()]
onblur=()=>Object.keys(keys).forEach(k=>delete keys[k])
function frame(t){
 requestAnimationFrame(frame)
 if(game.hidden||panel.open||t-previous<30)return
 const dt=Math.min(.06,(t-previous)/1000);previous=t
 const p=hero.position
 const dx=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),dz=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))
 if(dx||dz)walk(p.x+dx,p.z+dz)
 if(goal){
  // Levita ao passar por cima de obstáculos.
 
  const a=goal.x-p.x,b=goal.z-p.z,d=Math.hypot(a,b)
  if(d<.12){const i=goal.mission;goal=null;if(i!=null)launch(i)}
  else{const f=Math.min(1,dt*7/d);p.x+=a*f;p.z+=b*f;hero.rotation.y=a/d*.65}
 }
 shadow.position.x=p.x;shadow.position.z=p.z;p.y=.50+.1*Math.sin(t*.004);const roof=spots.some(([x,z])=>Math.abs(p.x-x)<1.95&&Math.abs(p.z-z)<1.65)
 altitude+=((roof||Math.hypot(p.x,p.z)<2.2?3.1:0)-altitude)*Math.min(1,dt*12);p.y+=altitude
 shadow.visible=p.y<1
 hero.rotation.z=goal?.08*Math.sin(t*.014):0
 crystals.forEach((c,i)=>{c.visible=won().length===3;c.position.y=2.8+Math.sin(t*.002+i)*1.4;c.rotation.y=t*.003})
 labels.forEach((l,i)=>{
  const [x,z]=spots[i],pt=project(x,3,z)
  l.style.left=pt[0]+'px';l.style.top=Math.max(innerHeight<550?82:116,pt[1])+'px';rewards[i].visible=won().includes(i)
 })
 renderer.render(scene,cam)
}
