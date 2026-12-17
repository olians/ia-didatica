'use strict';
const byId = id => document.getElementById(id);
const select = selector => document.querySelector(selector);
const storage = 'ia-reel-v1';
const keys = ['fala','tela','visual','edicao','local','objetos','grafico','som'];
function example() {
  const rows = [
    [3,'Pera, esse moletom pode ir na secadora?','Você colocaria isso na secadora?','POV de dentro da secadora, meia em primeiro plano.','Corte seco após “Pera”.','Lavanderia','Moletom azul, meia listrada','Logo','Pop'],
    [3,'Olha o que o ChatGPT viu na etiqueta.','O que o ChatGPT viu na etiqueta?','Close de dúvida na etiqueta.','Inserir os símbolos da etiqueta na pós.','Lavanderia','Moletom','Etiqueta com símbolos'],
    [2,'É só mandar uma foto e perguntar:','Mande uma foto da etiqueta.','Sobre o ombro, celular enquadrando a etiqueta.','Repetir a etiqueta no visor.','Lavanderia','Celular, moletom','Composição do visor'],
    [5,'Essa peça pode ir na secadora?','Não use a secadora. Veja o símbolo na etiqueta.','Conversa ilustrada com pergunta e resposta.','Mostrar digitação por 1 s e reservar 2 s para leitura.','','','Conversa ilustrada','Envio e recebimento'],
    [6,'Olha esse símbolo: um círculo dentro de um quadrado com um X por cima. Nada de secadora!','Círculo + quadrado + X → Não use a secadora.','Mostrar uma etiqueta com o símbolo de secagem em tambor proibida.','Zoom até 15 s, anel aos 16 s, trocar texto aos 17 s. Creditar a imagem usada.','','','Detalhe da etiqueta com anel'],
    [3,'Ufa... moletom salvo.','Moletom salvo.','Plano médio, abraço no moletom.','Preservar o suspiro.','Lavanderia','Moletom, cesta','','Suspiro'],
    [3,'Salva pra próxima lavagem.','Salva pra próxima lavagem.','Encerramento azul-marinho com marca central.','Segurar a chamada por 2,5 s.','','','Cartela final','Clique e fade-out']
  ];
  return {title:'Você colocaria isso na secadora?',pace:150,style:'Personagem 3D em massinha, cabelo escuro, camiseta verde-sálvia, moletom azul-marinho. Lavanderia de azulejos verde-petróleo, luz dourada lateral.',scenes:rows.map(([tempo,...data],i)=>({
    ...fromValues(data),tempo,image:[2,3,6].includes(i+1)?(i+1)+'.webp':''
  }))};
}
function fromValues(values) {
  return Object.fromEntries(keys.map((k,i)=>[k,values[i]||'']));
}
let project;
try { project = JSON.parse(localStorage.getItem(storage)); } catch {}
if (!project) project = example();
function save(){
  try {
    localStorage.setItem(storage,JSON.stringify(project));
    byId('saved').textContent='Salvo neste navegador';
    return true;
  } catch {
    byId('saved').textContent='Sem espaço para salvar. Exporte o CSV.';
    return false;
  }
}
function node(tag,text){
  const item=document.createElement(tag);
  item.textContent=text;
  return item;
}
function time(n){
  return [Math.floor(n/60),n%60].map(value=>String(value).padStart(2,'0')).join(':');
}
function timeline(){
  let end=0;
  return project.scenes.map(scene=>{
    const start=end;
    const words=scene.fala.trim().match(/\S+/g)?.length||0;
    const estimate=Math.max(1,Math.ceil(words*60/project.pace));
    end+=scene.tempo||estimate;
    return {start,end,estimate,label:time(start)+' – '+time(end)};
  });
}
function update(){
  const times=timeline();
  byId('total').textContent=time(times[times.length-1].end);
  byId('count').textContent=times.length===1?'1 cena':times.length+' cenas';
  [...byId('scenes').children].forEach((card,i)=>{
    const scene=project.scenes[i], timing=times[i];
    card.querySelector('.time').textContent=timing.label;
    card.setOpen(scene===expanded);
    const notes=['Estimativa de fala · '+timing.estimate+' s'];
    if(scene.tempo && scene.tempo<timing.estimate) notes.push('Fala pode ultrapassar a cena');
    if(scene.tela.length>50) notes.push('Texto longo para leitura');
    if(scene.tela.trim() && scene.tela.trim().toLowerCase()===scene.fala.trim().toLowerCase()) notes.push('Texto repete a fala');
    card.querySelector('small').textContent=notes.join(' · ');
  });
  save();
}
async function readImage(file){
  const image=new Image();
  const url=URL.createObjectURL(file);
  try { image.src=url; await image.decode(); return image; }
  finally { URL.revokeObjectURL(url); }
}
let expanded;
function render(){
  if(!project.scenes.includes(expanded))expanded=project.scenes[0];
  byId('title').value=project.title;
  byId('pace').value=project.pace;
  byId('scenes').textContent='';
  project.scenes.forEach((scene,i)=>{
    const card=select('template').content.firstElementChild.cloneNode(true);
    card.querySelector('b').textContent='Cena '+(i+1);
    const [up,down,remove]=card.querySelectorAll('button');
    function move(to){
      project.scenes.splice(i,1);
      project.scenes.splice(to,0,scene);
      render();
      byId('scenes').children[to].scrollIntoView({block:'center'});
    }
    up.disabled=i===0;
    down.disabled=i===project.scenes.length-1;
    up.onclick=()=>move(i-1);
    down.onclick=()=>move(i+1);
    remove.disabled=project.scenes.length===1;
    remove.onclick=()=>{
      if(confirm('Excluir esta cena?')){ project.scenes.splice(i,1); render(); }
    };
    const img=card.querySelector('img');
    img.loading='lazy';
    img.decoding='async';
    function preview(){
      img.hidden=!scene.image;
      if(scene.image) img.src=scene.image;
      card.querySelector('.thumb span').textContent=scene.image?'':scene.grafico||'Referência';
      card.querySelector('.thumb label').firstChild.textContent=scene.image?'Trocar imagem':'Adicionar foto';
    }
    preview();
    card.querySelector('[type=file]').onchange=async event=>{
      const file=event.target.files[0];
      if(!file)return;
      try{
        const photo=await readImage(file);
        const canvas=node('canvas','');
        const scale=Math.min(1,800/Math.max(photo.width,photo.height));
        canvas.width=Math.max(1,Math.round(photo.width*scale));
        canvas.height=Math.max(1,Math.round(photo.height*scale));
        canvas.getContext('2d').drawImage(photo,0,0,canvas.width,canvas.height);
        const previous=scene.image;
        scene.image=canvas.toDataURL('image/jpeg',0.82);
        if(!save()){scene.image=previous;alert('Espaço insuficiente para guardar a foto.');}
        preview();
      }catch{alert('Não foi possível abrir a imagem.');}
    };
    card.querySelectorAll('[data-key]').forEach(field=>{
      const key=field.dataset.key;
      field.value=scene[key]||'';
      field.oninput=()=>{
        scene[key]=key==='tempo'?(field.validity.valid?Number(field.value):0):field.value;
        if(key==='grafico')preview();
        scene.done={};
        update();
      };
      if(key==='tempo')field.onchange=()=>field.value=scene.tempo||'';
    });
    const toggle=document.createElement('button');
    toggle.className='sceneToggle';
    function setOpen(open){
      card.classList.toggle('folded',!open);
      toggle.setAttribute('aria-expanded',String(open));
      toggle.textContent='Cena '+(i+1)+' · '+card.querySelector('.time').textContent+(open?'  −':'  +');
    }
    toggle.onclick=()=>{
      expanded=expanded===scene?null:scene;
      [...byId('scenes').children].forEach((item,j)=>item.setOpen(project.scenes[j]===expanded));
      card.scrollIntoView({block:'start'});
    };
    card.setOpen=setOpen;
    const steps=document.createElement('div');
    steps.className='sceneSteps';
    for(const [label,j] of [['← Anterior',i-1],['Próxima →',i+1]]){
      if(!project.scenes[j])continue;
      const jump=document.createElement('button');jump.textContent=label;
      jump.onclick=()=>{const target=byId('scenes').children[j].firstElementChild;target.click();target.focus({preventScroll:true})};
      steps.append(jump);
    }
    card.prepend(toggle);card.append(steps);
    byId('scenes').append(card);
  });
  update();
}
const tabs=[...document.querySelectorAll('nav button')];
function show(index){
  ['work','board','art','tasks'].forEach((id,i)=>{
    byId(id).hidden=i!==index;
    tabs[i].classList.toggle('active',i===index);
    tabs[i].setAttribute('aria-pressed',i===index);
  });
  if(index===1)storyboard();
  if(index===3)checklist();
}
tabs.forEach((button,i)=>button.onclick=()=>show(i));
byId('title').oninput=e=>{project.title=e.target.value;save();};
byId('pace').onchange=e=>{project.pace=Number(e.target.value);update();if(!byId('board').hidden)storyboard();if(!byId('tasks').hidden)checklist();};
byId('add').onclick=()=>{
  expanded=fromValues([]);project.scenes.push(expanded);
  render();
  byId('scenes').lastChild.querySelector('textarea').focus();
};
function replaceProject(data){
  project=data;
  show(0);
  render();
  window.scrollTo(0,0);
}
byId('sample').onclick=()=>{if(confirm('Substituir o rascunho pelo exemplo?'))replaceProject(example());};
byId('new').onclick=()=>byId('new-project').showModal();
byId('cancel').onclick=()=>byId('new-project').close();
byId('form').onsubmit=event=>{
  event.preventDefault();
  const form=new FormData(event.target);
  const raw = form.get('raw').trim();
  if (raw.length > 30000 || raw.split(/\n+/).length > 100) { byId('import-status').textContent = 'Limite de 100 cenas e 30 mil caracteres.'; return; }
  const scenes=raw.split(/\n+/).map(line=>{
    const [fala,...rest]=line.split('|');
    return fromValues([fala.trim(),rest.join('|').trim()]);
  });
  if(!confirm('Substituir o rascunho atual por '+scenes.length+' cenas? Exporte o CSV antes, se quiser preservá-lo.')) return;
  byId('import-status').textContent = '';
  replaceProject({title:form.get('name')||'Meu Reel',pace:150,scenes});
  event.target.reset();
  byId('new-project').close();
};

function storyboard(){
  const board=byId('board'),times=timeline();
  board.textContent='';
  project.scenes.forEach((scene,i)=>{
    const figure=node('figure','');
    const frame=node('div',scene.tela||scene.visual||'Sem referência');
    if(scene.image){
      const img=node('img','');
      img.loading='lazy';
      img.decoding='async';
      img.src=scene.image;
      img.alt=scene.visual;
      frame.textContent='';frame.append(img);
    }
    const edit=node('button','Editar cena '+(i+1));
    edit.onclick=()=>{show(0);expanded=null;byId('scenes').children[i].firstElementChild.click();};
    figure.append(frame,node('b',times[i].label),node('p',scene.visual),node('p',scene.tela),edit);
    board.append(figure);
  });
}
function checklist(){
  const tasks=byId('tasks'),times=timeline();
  tasks.textContent='';
  for(const [key,title] of [['visual','Cenas por locação'],['objetos','Objetos de cena'],['grafico','Imagens e cartelas'],['som','Som e trilha']]){
    const group=node('div','');
    group.append(node('h2',title));
    const entries=project.scenes.map((scene,i)=>({scene,i}));
    if(key==='visual')entries.sort((a,b)=>a.scene.local.localeCompare(b.scene.local));
    let last;
    for(const {scene,i} of entries){
      const value=key==='visual'?scene.visual||scene.fala||'Definir plano':scene[key]||(key==='grafico'?scene.tela:'');
      if(!value)continue;
      if(key==='visual'&&scene.local!==last){
        last=scene.local;
        group.append(node('b',last||'Sem locação'));
      }
      const label=node('label',''),box=node('input','');
      box.type='checkbox';
      if (!scene.done) scene.done = {};
      box.checked=!!scene.done[key];
      box.onchange=()=>{scene.done[key]=box.checked;save();};
      label.append(box,' Cena '+(i+1)+' · '+time(times[i].start)+' — '+value);
      group.append(label);
    }
    if(group.children.length===1)group.append(node('p','Preencha os detalhes de produção no roteiro.'));
    tasks.append(group);
  }
  const style=node('textarea',''),copy=node('button','Copiar continuidade');
  style.placeholder='Personagem, paleta, figurino, iluminação…';
  style.value=project.style||'';
  style.oninput=()=>{project.style=style.value;save();};
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(style.value);copy.textContent='Copiado!';}
    catch{style.select();alert('Copie o texto selecionado.');}
  };
  tasks.append(node('h2','Continuidade visual'),style,copy);
}
function download(blob,extension){
  const link=node('a','');
  link.href=URL.createObjectURL(blob);
  link.download=(project.title||'reel')+'.'+extension;
  link.click();
  document.dispatchEvent(new Event('ia-export'));
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
const columns=['cena','inicio','fim','origem_tempo','narracao_ou_fala','texto_na_tela','cena_ou_imagem','orientacao_de_edicao','local','objetos','grafico','som'];
function quote(value){
  const safe=String(value).replace(/^(?=\s*[=+@'-])/,"'");
  return '"'+safe.replace(/"/g,'""')+'"';
}
byId('csv').onclick=()=>{
  const times=timeline();
  const rows=project.scenes.map((scene,i)=>[i+1,time(times[i].start),time(times[i].end),scene.tempo?'manual':'estimado',...keys.map(key=>scene[key])]);
  download(new Blob(['\ufeff',columns.join(','),'\r\n',rows.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),'csv');
};
function parseCSV(text){
  const delimiter=text.split(/\r?\n/)[0].includes(';')?';':',';
  const rows=[];
  let row=[],field='',quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='"'){
      if(quoted&&text[i+1]==='"'){field+='"';i++;}
      else quoted=!quoted;
    }else if(!quoted&&(c===delimiter||c==='\n')){
      row.push(field);
      field='';
      if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[];}
    }else if(c!=='\r')field+=c;
  }
  if(quoted)throw Error();
  if(row.length||field)rows.push([...row,field]);
  const header=rows.shift().map(x=>x.trim().toLowerCase());
  if(!rows.length||columns.slice(0,8).some(k=>!header.includes(k)))throw Error();
  function seconds(value){
    if(!/^\d+:[0-5]\d$/.test(value))throw Error();
    const [m,s]=value.split(':').map(Number);
    return m*60+s;
  }
  let cursor=0;
  return rows.map(values=>{
    if(values.length!==header.length)throw Error();
    const get=k=>values[header.indexOf(k)]||'';
    const start=seconds(get('inicio')),end=seconds(get('fim'));
    if(start!==cursor||end<=start||end-start>86400)throw Error();
    cursor=end;
    return {...fromValues(columns.slice(4).map(k=>get(k).replace(/^'(?=\s*[=+@'-])/,""))),tempo:end-start};
  });
}
byId('import').onclick=()=>byId('file').click();
byId('file').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  e.target.value='';
  try{
    const scenes=parseCSV(await file.text());
    if(confirm('Substituir o rascunho por '+scenes.length+' cenas com tempos fixos?'))replaceProject({title:file.name.replace(/\.csv$/i,''),pace:150,scenes});
  }catch{alert('Use o cabeçalho do CSV do Estúdio e tempos seguidos em mm:ss a partir de 00:00.');}
};
byId('pdf').onclick=async ()=>{
  const button=byId('pdf');
  button.disabled=true;
  show(0);
  const images=[...document.querySelectorAll('#scenes .thumb img:not([hidden])')];
  const elements=[...document.querySelectorAll('article textarea, article input[data-key], #title, .thumb label, article button')];
  const closed=[...document.querySelectorAll('details:not([open])')];
  const hiddenBefore=elements.map(item=>item.hidden);
  try {
    // Lazy previews save data on mobile, but printing must request all references.
    const pending=images.map(img=>new Promise(resolve=>{
      if(img.complete&&img.naturalWidth){resolve(true);return;}
      img.addEventListener('load',()=>resolve(img.naturalWidth>0),{once:true});
      img.addEventListener('error',()=>resolve(false),{once:true});
      img.loading='eager';
      if(img.complete&&img.naturalWidth)resolve(true);
    }));
    let deadline;
    const loaded=await Promise.race([
      Promise.all(pending).then(results=>results.every(Boolean)),
      new Promise(resolve=>{deadline=setTimeout(()=>resolve(false),12000)})
    ]);
    clearTimeout(deadline);
    if(!loaded&&!confirm('Algumas referências não carregaram. Imprimir mesmo assim?'))return;
    closed.forEach(item=>item.open=true);
    elements.forEach(item=>{
      item.hidden=true;
      if(item.matches('textarea,input')){
        const text=node('div',item.value||'—');
        text.className='printtext';
        item.after(text);
      }
    });
    window.print();
  } finally {
    closed.forEach(item=>item.open=false);
    elements.forEach((item,i)=>item.hidden=hiddenBefore[i]);
    document.querySelectorAll('.printtext').forEach(item=>item.remove());
    for(const img of images)img.loading='lazy';
    button.disabled=false;
  }
};

const canvas=select('canvas');
const ctx=canvas.getContext('2d');
let photo;
function draw(){
  const kind=byId('kind').selectedIndex;
  byId('ring').hidden=kind!==1;
  select('.frame').classList.toggle('guides',byId('guide').checked);
  ctx.clearRect(0,0,1080,1920);
  const navy='#102143',mint='#65e6bd';
  function box(x,y,w,h,color){
    ctx.fillStyle=color;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x,y,w,h,36);
    else ctx.rect(x,y,w,h);
    ctx.fill();
  }
  function paragraph(text,y,height,size,color){
    let lines;
    do{
      ctx.font='bold '+size+'px sans-serif';
      lines=[''];
      for(const word of text.split(/\s+/)){
        if(ctx.measureText(lines[lines.length-1]+' '+word).width>750&&lines[lines.length-1])lines.push('');
        for(const char of word){
          if(ctx.measureText(lines[lines.length-1]+char).width>750)lines.push('');
          lines[lines.length-1]+=char;
        }
        lines[lines.length-1]+=' ';
      }
      if(lines.length*size*1.2<=height)break;
      size-=2;
    }while(size>12);
    ctx.fillStyle=color;
    ctx.textBaseline='middle';
    lines.forEach((line,i)=>ctx.fillText(line,130,y+height/2+(i-(lines.length-1)/2)*size*1.2,750));
  }
  if(!byId('transparent').checked)box(-50,-50,1180,2020,navy);
  box(85,245,820,95,mint);
  paragraph(['Conversa ilustrada','Olhe o detalhe','IA Didática'][kind],245,95,44,navy);
  box(85,365,820,225,'white');
  paragraph(byId('question').value,365,225,59,navy);
  if(photo){
    const scale=Math.min(820/photo.width,520/photo.height);
    const w=photo.width*scale,h=photo.height*scale;
    const left=495-w/2,top=875-h/2;
    ctx.drawImage(photo,left,top,w,h);
    if(kind===1){
      ctx.strokeStyle=mint;
      ctx.lineWidth=13;
      ctx.beginPath();
      ctx.arc(left+w*byId('x').value/100,top+h*byId('y').value/100,Number(byId('radius').value),0,2*Math.PI);
      ctx.stroke();
    }
  }
  const y=photo?1150:630;
  box(85,y,820,1440-y,navy);
  paragraph(byId('answer').value,y,1440-y,65,mint);
  paragraph(byId('credit').value,1445,70,30,'white');
}
byId('art').oninput=draw;
byId('photo').onchange=async e=>{
  try{photo=e.target.files.length?await readImage(e.target.files[0]):null;draw();}
  catch{alert('Não foi possível abrir a foto.');}
};
byId('png').onclick=()=>canvas.toBlob(blob=>download(blob,'png'));
render();
show(0);
draw();

if (location.hash === '#novo') {
  byId('new-project').showModal();
  select('textarea[name=raw]').focus();
  history.replaceState(null, '', location.pathname);
}
