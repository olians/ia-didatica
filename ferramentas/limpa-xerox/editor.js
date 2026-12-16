'use strict';
(() => {
const before=get('before'), after=get('after'), sheet=get('sheet');
const ctx=before.getContext('2d',{willReadFrequently:true});
const original=document.createElement('canvas');
let worker, serial=0, timer, corners, loading=false, demo=true;
let masks={done:[],redo:[]}, cleanPage, drag=null, box=null;
const eraser=get('eraser'), selection=get('selection');
function renderPage(){
  const out=after.getContext('2d');
  out.putImageData(cleanPage,0,0);
  out.fillStyle='#fff';
  for(const polygon of masks.done){
    out.beginPath();
    polygon.forEach(([x,y])=>out.lineTo(x*after.width,y*after.height));
    out.closePath();
    out.fill();
  }
  const n=masks.done.length;
  get('undo').disabled=!n;
  get('redo').disabled=!masks.redo.length;
  get('eraseCount').textContent=n===1?'1 área apagada':n+' áreas apagadas';
  get('erase').textContent=n?'Apagar áreas ('+n+')':'Apagar áreas';
}
function eraseMode(active){
  drag=box=null;
  selection.hidden=true;
  sheet.classList.toggle('erasing',active);
  for(const id of ['compare','split','legend','controls']) get(id).hidden=active;
  eraser.hidden=get('erasePanel').hidden=!active;
  if(active){
    eraser.focus({preventScroll:true});
    get('stage').scrollIntoView({block:'nearest'});
  }else if(masks.done.length){
    bar.value=0;
    bar.oninput();
    statusText('Áreas apagadas no PDF e no PNG. Deslize para comparar.');
  }
}
get('erase').onclick=()=>eraseMode(true);
get('finish').onclick=()=>eraseMode(false);
function historyStep(from,to){
  if(!from.length) return;
  to.push(from.pop());
  renderPage();
}
get('undo').onclick=()=>historyStep(masks.done,masks.redo);
get('redo').onclick=()=>historyStep(masks.redo,masks.done);
function showBox(x,y,w,h){
  box={x,y,w,h};
  Object.assign(selection.style,{left:x*100+'%',top:y*100+'%',width:w*100+'%',height:h*100+'%'});
  selection.hidden=false;
}
function commitBox(){
  if(!box) return;
  const {x,y,w,h}=box;
  if(w*eraser.clientWidth>=2 && h*eraser.clientHeight>=2){
    masks.done.push([[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);
    masks.redo=[];
    renderPage();
  }
  box=null;
  selection.hidden=true;
}
function position(e){
  const r=eraser.getBoundingClientRect();
  return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(n=>Math.min(1,Math.max(0,n)));
}
eraser.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0) return;
  eraser.setPointerCapture(e.pointerId);
  const [x,y]=position(e);
  drag={x,y,id:e.pointerId};
  showBox(x,y,0,0);
};
eraser.onpointermove=e=>{
  if(drag?.id!==e.pointerId) return;
  const [x,y]=position(e);
  showBox(Math.min(x,drag.x),Math.min(y,drag.y),Math.abs(x-drag.x),Math.abs(y-drag.y));
};
eraser.onpointerup=e=>{
  if(drag?.id!==e.pointerId) return;
  eraser.onpointermove(e);
  drag=null;
  commitBox();
};
eraser.onlostpointercapture=eraser.onpointercancel=e=>{
  if(drag?.id===e.pointerId){drag=box=null;selection.hidden=true;}
};
eraser.onkeydown=e=>{
  if(e.key==='Escape'){eraseMode(false);return;}
  if(drag) return;
  if(e.key==='Enter'){commitBox();return;}
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!dir) return;
  e.preventDefault();
  const {x,y,w,h}=box||{x:.4,y:.45,w:.2,h:.1};
  const [dx,dy]=dir.map(n=>n*.01);
  if(e.shiftKey) showBox(x,y,Math.max(.01,Math.min(1-x,w+dx)),Math.max(.01,Math.min(1-y,h+dy)));
  else showBox(Math.max(0,Math.min(1-w,x+dx)),Math.max(0,Math.min(1-h,y+dy)),w,h);
};

const handles=['superior esquerdo','superior direito','inferior direito','inferior esquerdo'].map((name,i)=>{
  const el=document.createElement('button');
  el.className='handle';
  el.setAttribute('aria-label','Canto '+name);
  el.onpointerdown=e=>el.setPointerCapture(e.pointerId);
  el.onpointermove=e=>{
    if(!el.hasPointerCapture(e.pointerId)) return;
    const box=sheet.getBoundingClientRect();
    move(i,(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height);
  };
  el.onkeydown=e=>{
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!dir) return;
    e.preventDefault();
    move(i,corners[i][0]+dir[0]*.005,corners[i][1]+dir[1]*.005);
  };
  get('corners').append(el);
  return el;
});
function move(i,x,y){
  corners[i]=[x,y].map(n=>Math.max(0,Math.min(1,n)));
  const points=corners.map(([u,v],j)=>{
    handles[j].style.left=u*100+'%';
    handles[j].style.top=v*100+'%';
    return [u*100,v*100].join(',');
  });
  get('outline').firstElementChild.setAttribute('points',points.join(' '));
}
function crop(active){
  for(const id of ['controls','legend','after','compare','split']) get(id).hidden=active;
  for(const id of ['outline','corners','crop']) get(id).toggleAttribute('hidden',!active);
  if(active){
    corners=[[0,0],[1,0],[1,1],[0,1]];
    move(0,0,0);
    handles[0].focus({preventScroll:true});
  }
}
get('rectify').onclick=()=>crop(true);
get('cancel').onclick=()=>{crop(false);statusText('');};
get('apply').onclick=()=>{
  const valid=corners.every(([x,y],i)=>{
    const [u,v]=corners[(i+1)%4],[a,b]=corners[(i+2)%4];
    return (u-x)*(b-y)-(v-y)*(a-x)>.003;
  });
  if(!valid){statusText('Separe os quatro cantos sem cruzar as linhas.');return;}
  process(true,corners);
};
function resize(){
  sheet.style.width=Math.min(get('stage').clientWidth-44,
    Math.max(300,innerHeight*.61)*before.width/before.height)+'px';
}
addEventListener('resize',resize);
const bar=get('compare');
bar.oninput=()=>{
  sheet.style.setProperty('--pos',bar.value+'%');
  bar.setAttribute('aria-valuetext',bar.value+'% antes, '+(100-bar.value)+'% depois');
};
function busy(flag){
  for(const id of ['save','png','erase','apply','rotate','rectify','cancel']) get(id).disabled=flag;
}
function process(fresh=false,points=null){
  clearTimeout(timer);
  const id=++serial;
  busy(true);
  statusText('Limpando a folha…');
  if(fresh){
    worker?.terminate();
    worker=new Worker('processar.js?v=2');
    worker.onerror=()=>{
      get('cancel').disabled=false;
      statusText('Não foi possível processar. Tente recarregar a página.');
    };
    worker.onmessage=({data})=>{
      if(data.id!==serial) return;
      if(data.error){
        busy(false);
        get('save').disabled=get('png').disabled=true;
        statusText('Não foi possível ajustar. Tente outra área ou uma imagem menor.');
        return;
      }
      const {page,result}=data;
      if(page){
        masks=data.masks;
        before.width=page.width;before.height=page.height;
        ctx.putImageData(page,0,0);
        crop(false);
        resize();
      }
      after.width=result.width;after.height=result.height;
      cleanPage=result;
      renderPage();
      after.hidden=false;
      busy(false);
      statusText('Pronto para imprimir em A4.');
    };
    after.hidden=true;
    resize();
  }
  const options={eco:get('eco').checked};
  for(const input of document.querySelectorAll('form input[type=range]')){
    options[input.id]=+input.value;
    input.previousElementSibling.value=input.value+'%';
  }
  const send=()=>{
    const image=fresh?ctx.getImageData(0,0,before.width,before.height):null;
    worker.postMessage({id,image,points,options,masks:points?masks:null},image?[image.data.buffer]:[]);
  };
  if(fresh) send();
  else timer=setTimeout(send,100);
}
get('settings').oninput=()=>process();
get('defaults').onclick=()=>{get('settings').reset();process();};
get('rotate').onclick=()=>{
  const rotate=list=>list.map(poly=>poly.map(([x,y])=>[1-y,x]));
  masks={done:rotate(masks.done),redo:rotate(masks.redo)};
  const copy=document.createElement('canvas');
  copy.width=before.width;copy.height=before.height;
  copy.getContext('2d').drawImage(before,0,0);
  before.width=copy.height;before.height=copy.width;
  ctx.save();ctx.translate(before.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(copy,0,0);ctx.restore();
  process(true);
};
function restore(){
  masks={done:[],redo:[]};
  cleanPage=null;
  eraseMode(false);
  crop(false);
  before.width=original.width;before.height=original.height;
  ctx.drawImage(original,0,0);
  get('settings').reset();
  bar.value=50;bar.oninput();
  get('reset').textContent=demo?'Restaurar exemplo':'Restaurar original';
  process(true);
}
get('reset').onclick=restore;
get('choose').onclick=()=>get('file').click();
get('file').onchange=e=>{openFile(e.target.files[0]);e.target.value='';};
document.ondragover=e=>e.preventDefault();
document.ondrop=e=>{e.preventDefault();openFile(e.dataTransfer.files[0]);};
document.onpaste=e=>openFile(e.clipboardData.files[0]);
async function openFile(file){
  if(!file||loading) return;
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>30*1024*1024){
    statusText('Escolha JPG, PNG ou WebP de até 30 MB.');return;
  }
  loading=true;
  get('choose').disabled=true;
  statusText('Abrindo a foto…');
  try{
    const photo=await loadPhoto(file);
    if(Math.min(photo.width,photo.height)<12) throw Error();
    paint(photo,original,3000);
    demo=false;
    get('source').textContent='Sua atividade';
    restore();
    get('stage').scrollIntoView({block:'nearest'});
  }catch{window.iaEvent?.('image_error');statusText('Não consegui ler a foto. Tente outro JPG, PNG ou WebP.');}
  finally{loading=false;get('choose').disabled=false;}
}
async function save(pdf){
  const {width,height}=after;
  try{
    const blob=await encode(after,pdf?'image/jpeg':'image/png');
    download(pdf?makePDF([{width,height,blob}]):blob,'limpa-xerox.'+(pdf?'pdf':'png'));
    statusText('Arquivo pronto. Confira seus downloads.');
  }catch{if(pdf)window.iaEvent?.('pdf_error');statusText('Falha ao gerar o arquivo. Tente uma imagem menor.');}
}
get('save').onclick=()=>save(true);
get('png').onclick=()=>save(false);

// A amostra passa pelo mesmo filtro das fotos.
function example(){
  original.width=1260;original.height=1080;
  const c=original.getContext('2d');
  const bg=c.createLinearGradient(0,200,1180,900);
  ['#79766e','#bab6ad','#e1dcd1','#aaa49a','#dedbd1'].forEach((color,i)=>bg.addColorStop(i/4,color));
  c.fillStyle=bg;c.fillRect(0,0,1260,1080);
  c.fillStyle=c.strokeStyle='#292925';c.lineWidth=5;
  c.font='bold 36px Arial';c.fillText('MATEMÁTICA     /     1º ANO',86,104);
  c.font='bold 82px Arial';c.fillText('Vamos contar?',82,215);
  c.font='40px Arial';c.fillText('Nome: ______________________    Data: ___/___',86,312);
  c.fillText('Conte as figuras e escreva o total no quadrado.',86,418);
  [5,3,4].forEach((n,j)=>{
    const y=550+j*184;
    c.strokeRect(1020,y-57,114,114);
    for(let i=0;i<n;i++){
      const x=162+i*158;
      c.beginPath();
      if(j===0) c.arc(x,y,50,0,2*Math.PI);
      if(j===1) c.rect(x-47,y-47,94,94);
      if(j===2){c.moveTo(x,y-54);c.lineTo(x+55,y+46);c.lineTo(x-55,y+46);c.closePath();}
      c.stroke();
    }
  });
  let seed=17;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  c.fillStyle='#42362433';
  for(let i=0;i<5000;i++) c.fillRect(rand()*1260,rand()*1080,2,2);
  restore();
}
example();
})();
